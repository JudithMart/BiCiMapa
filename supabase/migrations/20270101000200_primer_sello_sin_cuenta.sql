-- Primera visita sin cuenta: se valida igual que las demás y queda guardada con
-- un código. Al crear su cuenta o iniciar sesión, la persona la recupera.
-- No guarda ningún dato de la persona hasta que se registra.
begin;

create table public.visita_pendiente (
  codigo uuid primary key default gen_random_uuid(),
  id_lugar uuid not null references public.lugar (id) on delete cascade,
  distancia_metros integer not null,
  created_at timestamptz not null default now()
);

create index on public.visita_pendiente (id_lugar);
create index on public.visita_pendiente (created_at);

-- Sin permisos: solo la usan las funciones de abajo
alter table public.visita_pendiente enable row level security;

-- ------------------------------------------------- Partes de guardar_visita

-- Revisa que la persona esté en el lugar.
-- Devuelve { success, message } o { success, distancia }
create function public.revisar_ubicacion_visita(
  p_id_lugar uuid,
  p_latitud double precision,
  p_longitud double precision,
  p_precision double precision
)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $$
declare
  destino record;
  distancia double precision;
begin
  select latitud::double precision as latitud,
         longitud::double precision as longitud,
         radio_visita
  into destino
  from public.lugar
  where id = p_id_lugar
    and activo = true
    and id not in (select public.lugares_bloqueados());

  if not found then
    return jsonb_build_object('success', false, 'message', 'Este lugar ya no está disponible');
  end if;

  if p_latitud is null or p_longitud is null then
    return jsonb_build_object('success', false, 'message', 'Activa tu ubicación para registrar la visita');
  end if;

  -- Distancia en línea recta sobre la superficie de la Tierra
  distancia := 6371000 * 2 * asin(sqrt(least(1,
    power(sin(radians(destino.latitud - p_latitud) / 2), 2)
    + cos(radians(p_latitud)) * cos(radians(destino.latitud))
      * power(sin(radians(destino.longitud - p_longitud) / 2), 2)
  )));

  -- El GPS puede fallar algunos metros: se toleran hasta 50
  if distancia > destino.radio_visita + least(greatest(coalesce(p_precision, 0), 0), 50) then
    return jsonb_build_object(
      'success', false,
      'message', case
        when distancia < 1000 then
          format('Estás a %s m del lugar. Acércate e intenta de nuevo.', round(distancia))
        else
          format('Estás a %s km del lugar. Acércate e intenta de nuevo.', round((distancia / 1000)::numeric, 1))
      end
    );
  end if;

  return jsonb_build_object('success', true, 'distancia', round(distancia));
end;
$$;

-- Guarda una visita ya validada de quien inició sesión y devuelve lo que ganó.
-- p_fecha: cuándo estuvo en el lugar
create function public.crear_visita(
  p_id_lugar uuid,
  p_metodo text,
  p_distancia integer,
  p_id_promocion uuid default null,
  p_id_token uuid default null,
  p_fecha timestamp default (now() at time zone 'utc')
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  visita_id uuid;
begin
  -- Evita dos registros si se envía la visita dos veces al mismo tiempo
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text || p_id_lugar::text));

  if exists (
    select 1
    from public.visita
    where id_usuario = auth.uid()
      and id_lugar = p_id_lugar
      and verificado = true
      and fecha_visita between p_fecha - interval '24 hours' and p_fecha + interval '24 hours'
  ) then
    return jsonb_build_object(
      'success', false,
      'message', 'Ya registraste una visita a este lugar en las últimas 24 horas.'
    );
  end if;

  insert into public.visita
    (id_usuario, id_lugar, id_promocion, id_token, metodo, verificado, distancia_metros, fecha_visita)
  values
    (auth.uid(), p_id_lugar, p_id_promocion, p_id_token,
     p_metodo::public.visit_method, true, p_distancia, p_fecha)
  returning id into visita_id;

  return jsonb_build_object(
    'success', true,
    'message', '¡Visita registrada!',
    'sellos', (
      select coalesce(jsonb_agg(p.nombre order by p.orden), '[]')
      from public.usuario_sello s
      join public.pasaporte p on p.id = s.id_pasaporte
      where s.id_visita = visita_id
    ),
    'recompensas', (
      select coalesce(jsonb_agg(recompensa order by id), '[]')
      from public.usuario_recompensa
      where id_visita = visita_id
    )
  );
end;
$$;

-- Revisa la ubicación y guarda la visita
create or replace function public.guardar_visita(
  p_id_lugar uuid,
  p_metodo text,
  p_latitud double precision,
  p_longitud double precision,
  p_precision double precision,
  p_id_promocion uuid default null,
  p_id_token uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  ubicacion jsonb := public.revisar_ubicacion_visita(
    p_id_lugar, p_latitud, p_longitud, p_precision
  );
begin
  if not (ubicacion ->> 'success')::boolean then
    return ubicacion;
  end if;

  return public.crear_visita(
    p_id_lugar, p_metodo, (ubicacion ->> 'distancia')::integer,
    p_id_promocion, p_id_token
  );
end;
$$;

-- La vigencia del pasaporte se compara con el día de la visita, que puede ser
-- anterior al registro de la cuenta
create or replace function public.otorgar_sellos()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
declare
  dia date := (new.fecha_visita at time zone 'utc' at time zone 'America/Mexico_City')::date;
  pasaporte_sellado integer;
begin
  if new.verificado is not true or new.id_usuario is null then
    return new;
  end if;

  -- Dos visitas al mismo tiempo no deben perder una recompensa
  perform pg_advisory_xact_lock(hashtext('sellos' || new.id_usuario::text));

  for pasaporte_sellado in
    insert into public.usuario_sello (id_usuario, id_pasaporte, id_lugar, id_visita)
    select distinct new.id_usuario, p.id, new.id_lugar, new.id
    from public.pasaporte p
    join public.coleccion c on c.id_pasaporte = p.id
    join public.coleccion_lugar cl on cl.id_coleccion = c.id
    where cl.id_lugar = new.id_lugar
      and p.activo = true
      and dia >= p.fecha_inicio
      and (p.fecha_fin is null or dia <= p.fecha_fin)
    on conflict do nothing
    returning id_pasaporte
  loop
    perform public.otorgar_recompensas(pasaporte_sellado, new.id_usuario, new.id);
  end loop;

  return new;
end;
$$;

-- ----------------------------------------------------------- Visita sin cuenta

-- Valida la visita de alguien sin sesión. Devuelve el código para recuperarla y
-- los pasaportes donde ganará un sello
create function public.registrar_visita_sin_cuenta(
  p_id_lugar uuid,
  p_respuesta text,
  p_latitud double precision,
  p_longitud double precision,
  p_precision double precision
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  respuesta_correcta text;
  ubicacion jsonb;
  nuevo_codigo uuid;
  hoy date := (now() at time zone 'America/Mexico_City')::date;
begin
  select respuesta into respuesta_correcta
  from public.pregunta_lugar
  where id_lugar = p_id_lugar;

  if respuesta_correcta is null then
    return jsonb_build_object('success', false, 'message', 'Este lugar no tiene una pregunta');
  end if;

  if p_respuesta is distinct from respuesta_correcta then
    return jsonb_build_object('success', false, 'message', 'Esa no es la respuesta. Mira bien e intenta de nuevo.');
  end if;

  ubicacion := public.revisar_ubicacion_visita(
    p_id_lugar, p_latitud, p_longitud, p_precision
  );

  if not (ubicacion ->> 'success')::boolean then
    return ubicacion;
  end if;

  -- Las que nadie recuperó en 7 días ya no sirven
  delete from public.visita_pendiente
  where created_at < now() - interval '7 days';

  insert into public.visita_pendiente (id_lugar, distancia_metros)
  values (p_id_lugar, (ubicacion ->> 'distancia')::integer)
  returning codigo into nuevo_codigo;

  return jsonb_build_object(
    'success', true,
    'codigo', nuevo_codigo,
    'sellos', (
      select coalesce(jsonb_agg(p.nombre order by p.orden), '[]')
      from public.pasaporte p
      where p.activo = true
        and hoy >= p.fecha_inicio
        and (p.fecha_fin is null or hoy <= p.fecha_fin)
        and exists (
          select 1
          from public.coleccion c
          join public.coleccion_lugar cl on cl.id_coleccion = c.id
          where c.id_pasaporte = p.id and cl.id_lugar = p_id_lugar
        )
    )
  );
end;
$$;

-- Pasa a la cuenta la visita guardada sin sesión. Sin código usa el que se
-- envió al registrarse, por si el correo se confirmó en otro navegador.
-- encontrada: false si ya se usó o pasaron más de 7 días
create function public.recuperar_visita(p_codigo uuid default null)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  codigo_buscado uuid := p_codigo;
  codigo_registro text;
  pendiente record;
begin
  if not exists (
    select 1 from public.usuario where id = auth.uid() and activo = true
  ) then
    return jsonb_build_object('success', false, 'message', 'Inicia sesión para recuperar tu visita');
  end if;

  if codigo_buscado is null then
    select raw_user_meta_data ->> 'visita_pendiente' into codigo_registro
    from auth.users
    where id = auth.uid();

    if codigo_registro ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then
      codigo_buscado := codigo_registro::uuid;
    end if;
  end if;

  delete from public.visita_pendiente v
  using public.lugar l
  where v.codigo = codigo_buscado
    and l.id = v.id_lugar
    and v.created_at >= now() - interval '7 days'
  returning v.id_lugar, v.distancia_metros, v.created_at, l.nombre into pendiente;

  if not found then
    return jsonb_build_object('success', false, 'encontrada', false);
  end if;

  return public.crear_visita(
    pendiente.id_lugar, 'pregunta', pendiente.distancia_metros,
    p_fecha => pendiente.created_at at time zone 'utc'
  ) || jsonb_build_object('encontrada', true, 'lugar', pendiente.nombre);
end;
$$;

revoke execute on function
  public.revisar_ubicacion_visita(uuid, double precision, double precision, double precision),
  public.crear_visita(uuid, text, integer, uuid, uuid, timestamp)
  from public, anon, authenticated;

revoke execute on function public.recuperar_visita(uuid) from public, anon;
grant execute on function public.recuperar_visita(uuid) to authenticated;

commit;
