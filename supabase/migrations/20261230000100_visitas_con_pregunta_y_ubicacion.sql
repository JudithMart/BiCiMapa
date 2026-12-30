-- Visitas que se registran al responder la pregunta de un lugar o al canjear
-- una promoción. En los dos casos se revisa que la persona esté en el lugar.
-- La respuesta y la distancia se revisan aquí, no en el teléfono.
begin;

alter type public.visit_method add value if not exists 'pregunta';

-- Distancia máxima, en metros, para registrar una visita
alter table public.lugar
  add column radio_visita integer not null default 80
  constraint lugar_radio_visita_check check (radio_visita between 20 and 1000);

-- Distancia a la que estaba la persona cuando registró su visita
alter table public.visita
  add column distancia_metros integer;

create table public.pregunta_lugar (
  id_lugar uuid primary key references public.lugar (id) on delete cascade,
  pregunta text not null check (btrim(pregunta) <> ''),
  opciones text[] not null check (cardinality(opciones) between 2 and 4),
  respuesta text not null,
  constraint pregunta_lugar_respuesta_check check (respuesta = any (opciones))
);

-- Solo el administrador ve la tabla, porque contiene la respuesta
alter table public.pregunta_lugar enable row level security;

create policy "pregunta_lugar_admin" on public.pregunta_lugar
for all using (public.is_admin()) with check (public.is_admin());

-- Pregunta de un lugar sin su respuesta, para mostrarla en la app
create function public.obtener_pregunta_lugar(p_id_lugar uuid)
returns table (pregunta text, opciones text[])
language sql
stable
security definer
set search_path to ''
as $$
  select p.pregunta, p.opciones
  from public.pregunta_lugar p
  join public.lugar l on l.id = p.id_lugar
  where p.id_lugar = p_id_lugar
    and l.activo = true;
$$;

-- Revisa la ubicación y guarda la visita. Es de uso interno: la llaman las
-- dos funciones de abajo cuando la respuesta o el código son correctos
create function public.guardar_visita(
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
  destino record;
  distancia double precision;
begin
  select latitud::double precision as latitud,
         longitud::double precision as longitud,
         radio_visita
  into destino
  from public.lugar
  where id = p_id_lugar and activo = true;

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

  -- Evita dos registros si se envía la visita dos veces al mismo tiempo
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text || p_id_lugar::text));

  if exists (
    select 1
    from public.visita
    where id_usuario = auth.uid()
      and id_lugar = p_id_lugar
      and verificado = true
      and fecha_visita >= (now() at time zone 'utc') - interval '24 hours'
  ) then
    return jsonb_build_object(
      'success', false,
      'message', 'Ya registraste una visita a este lugar en las últimas 24 horas.'
    );
  end if;

  insert into public.visita
    (id_usuario, id_lugar, id_promocion, id_token, metodo, verificado, distancia_metros)
  values
    (auth.uid(), p_id_lugar, p_id_promocion, p_id_token,
     p_metodo::public.visit_method, true, round(distancia));

  return jsonb_build_object('success', true, 'message', '¡Visita registrada!');
end;
$$;

-- Visita respondiendo la pregunta del lugar. No necesita Premium
create function public.registrar_visita_pregunta(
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
begin
  if not exists (
    select 1 from public.usuario where id = auth.uid() and activo = true
  ) then
    return jsonb_build_object('success', false, 'message', 'Inicia sesión para registrar tu visita');
  end if;

  select respuesta into respuesta_correcta
  from public.pregunta_lugar
  where id_lugar = p_id_lugar;

  if respuesta_correcta is null then
    return jsonb_build_object('success', false, 'message', 'Este lugar no tiene una pregunta');
  end if;

  if p_respuesta is distinct from respuesta_correcta then
    return jsonb_build_object('success', false, 'message', 'Esa no es la respuesta. Mira bien e intenta de nuevo.');
  end if;

  return public.guardar_visita(
    p_id_lugar, 'pregunta', p_latitud, p_longitud, p_precision
  );
end;
$$;

-- Visita canjeando una promoción con el código del lugar. Necesita Premium
create function public.registrar_visita_promocion(
  p_token text,
  p_id_promocion uuid,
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
  codigo record;
  resultado jsonb;
begin
  if not exists (
    select 1
    from public.usuario
    where id = auth.uid()
      and activo = true
      and es_premium = true
      and fecha_expiracion > (now() at time zone 'utc')
  ) then
    return jsonb_build_object('success', false, 'message', 'Necesitas una cuenta Premium activa para canjear promociones');
  end if;

  select id, id_lugar, id_promocion into codigo
  from public.token_lugar
  where token = p_token and activo = true;

  if not found then
    return jsonb_build_object('success', false, 'message', 'Código inválido');
  end if;

  if codigo.id_promocion is distinct from p_id_promocion then
    return jsonb_build_object('success', false, 'message', 'Este código no corresponde a esta promoción');
  end if;

  if not exists (
    select 1
    from public.promocion
    where id = p_id_promocion
      and id_lugar = codigo.id_lugar
      and activa = true
  ) then
    return jsonb_build_object('success', false, 'message', 'Esta promoción ya no está disponible');
  end if;

  resultado := public.guardar_visita(
    codigo.id_lugar, 'qr', p_latitud, p_longitud, p_precision,
    p_id_promocion, codigo.id
  );

  if (resultado ->> 'success')::boolean then
    update public.token_lugar
    set usado = true, usado_por = auth.uid(), usado_en = now() at time zone 'utc'
    where id = codigo.id;
  end if;

  return resultado;
end;
$$;

revoke execute on function
  public.guardar_visita(uuid, text, double precision, double precision, double precision, uuid, uuid)
  from public, anon, authenticated;

revoke execute on function
  public.registrar_visita_pregunta(uuid, text, double precision, double precision, double precision),
  public.registrar_visita_promocion(text, uuid, double precision, double precision, double precision)
  from public, anon;

grant execute on function
  public.registrar_visita_pregunta(uuid, text, double precision, double precision, double precision),
  public.registrar_visita_promocion(text, uuid, double precision, double precision, double precision)
  to authenticated;

commit;
