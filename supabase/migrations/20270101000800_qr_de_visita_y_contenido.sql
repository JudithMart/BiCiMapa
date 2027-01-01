-- QR para registrar la visita a un lugar sin promoción ni Premium, y su horario
-- y red social para la tarjeta. El audio y el video no se usan: se quitan
begin;

-- ------------------------------------------------------- Contenido del lugar

alter table public.lugar
  drop column audio_url,
  drop column video_url,
  add column horario text,
  add column red_social text,
  add constraint lugar_red_social_segura check (red_social ~ '^https://');

-- ------------------------------------------------------------- QR de visita

-- Su código se guarda en token_lugar con el método 'visita'. Un lugar solo
-- tiene uno activo
create unique index token_lugar_visita_activo
on public.token_lugar (id_lugar)
where activo and metodo = 'visita';

-- Cómo se registró la visita de alguien sin cuenta
alter table public.visita_pendiente
  add column metodo public.visit_method not null default 'pregunta';

-- Cómo se puede registrar la visita a un lugar. Sin la respuesta ni el código.
-- No devuelve nada si el lugar no tiene pregunta ni QR
drop function public.obtener_pregunta_lugar(uuid);

create function public.formas_de_visita(p_id_lugar uuid)
returns table (pregunta text, opciones text[], tiene_qr boolean)
language sql
stable
security definer
set search_path to ''
as $$
  select p.pregunta, p.opciones, t.id is not null
  from public.lugar l
  left join public.pregunta_lugar p on p.id_lugar = l.id
  left join public.token_lugar t
    on t.id_lugar = l.id and t.activo and t.metodo = 'visita'
  where l.id = p_id_lugar
    and l.activo = true
    and l.id not in (select public.lugares_bloqueados())
    and (p.id_lugar is not null or t.id is not null);
$$;

-- Lugares donde se puede registrar la visita, para avisarle a quien está cerca
drop function public.lugares_con_pregunta();

create function public.lugares_con_registro()
returns setof uuid
language sql
stable
security definer
set search_path to ''
as $$
  select l.id
  from public.lugar l
  where l.activo = true
    and l.id not in (select public.lugares_bloqueados())
    and (
      exists (select 1 from public.pregunta_lugar p where p.id_lugar = l.id)
      or exists (
        select 1
        from public.token_lugar t
        where t.id_lugar = l.id and t.activo and t.metodo = 'visita'
      )
    );
$$;

-- Revisa el código del QR de visita. Si es correcto devuelve su id
create function public.revisar_qr_visita(p_id_lugar uuid, p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $$
declare
  codigo record;
begin
  select id, id_lugar, metodo into codigo
  from public.token_lugar
  where token = btrim(p_token) and activo = true;

  if not found then
    return jsonb_build_object('success', false, 'message', 'Código inválido. Revisa que sea el QR de visita del lugar.');
  end if;

  if codigo.metodo <> 'visita' then
    return jsonb_build_object('success', false, 'message', 'Ese QR es de una promoción, solo para Premium. Busca el QR de visita del lugar.');
  end if;

  if codigo.id_lugar <> p_id_lugar then
    return jsonb_build_object('success', false, 'message', 'Ese código es de otro lugar.');
  end if;

  return jsonb_build_object('success', true, 'id_token', codigo.id);
end;
$$;

-- Registra la visita con el QR del lugar
create function public.registrar_visita_qr(
  p_id_lugar uuid,
  p_token text,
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
  revision jsonb;
begin
  if not exists (
    select 1 from public.usuario where id = auth.uid() and activo = true
  ) then
    return jsonb_build_object('success', false, 'message', 'Inicia sesión para registrar tu visita');
  end if;

  revision := public.revisar_qr_visita(p_id_lugar, p_token);

  if not (revision ->> 'success')::boolean then
    return revision;
  end if;

  return public.guardar_visita(
    p_id_lugar, 'codigo', p_latitud, p_longitud, p_precision,
    p_id_token => (revision ->> 'id_token')::uuid
  );
end;
$$;

-- Sin cuenta: con la respuesta de la pregunta o con el código del QR
drop function public.registrar_visita_sin_cuenta(
  uuid, text, double precision, double precision, double precision
);

create function public.registrar_visita_sin_cuenta(
  p_id_lugar uuid,
  p_latitud double precision,
  p_longitud double precision,
  p_precision double precision,
  p_respuesta text default null,
  p_token text default null
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $$
declare
  respuesta_correcta text;
  revision jsonb;
  ubicacion jsonb;
  nuevo_codigo uuid;
  hoy date := (now() at time zone 'America/Mexico_City')::date;
begin
  if p_token is not null then
    revision := public.revisar_qr_visita(p_id_lugar, p_token);

    if not (revision ->> 'success')::boolean then
      return revision;
    end if;
  else
    select respuesta into respuesta_correcta
    from public.pregunta_lugar
    where id_lugar = p_id_lugar;

    if respuesta_correcta is null then
      return jsonb_build_object('success', false, 'message', 'Este lugar no tiene una pregunta');
    end if;

    if p_respuesta is distinct from respuesta_correcta then
      return jsonb_build_object('success', false, 'message', 'Esa no es la respuesta. Mira bien e intenta de nuevo.');
    end if;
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

  insert into public.visita_pendiente (id_lugar, distancia_metros, metodo)
  values (
    p_id_lugar,
    (ubicacion ->> 'distancia')::integer,
    case when p_token is null then 'pregunta' else 'codigo' end::public.visit_method
  )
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

-- La visita recuperada conserva la forma en que se registró
create or replace function public.recuperar_visita(p_codigo uuid default null)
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
  returning v.id_lugar, v.metodo, v.distancia_metros, v.created_at, l.nombre into pendiente;

  if not found then
    return jsonb_build_object('success', false, 'encontrada', false);
  end if;

  return public.crear_visita(
    pendiente.id_lugar, pendiente.metodo::text, pendiente.distancia_metros,
    p_fecha => pendiente.created_at at time zone 'utc'
  ) || jsonb_build_object('encontrada', true, 'lugar', pendiente.nombre);
end;
$$;

-- ------------------------------------------------------------------ Permisos

revoke execute on function public.revisar_qr_visita(uuid, text)
from public, anon, authenticated;

revoke execute on function public.registrar_visita_qr(
  uuid, text, double precision, double precision, double precision
) from public, anon;

grant execute on function public.registrar_visita_qr(
  uuid, text, double precision, double precision, double precision
) to authenticated;

grant execute on function public.formas_de_visita(uuid) to anon, authenticated;
grant execute on function public.lugares_con_registro() to anon, authenticated;
grant execute on function public.registrar_visita_sin_cuenta(
  uuid, double precision, double precision, double precision, text, text
) to anon, authenticated;

commit;
