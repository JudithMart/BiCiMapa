-- Canjear la promoción de un lugar después de haber respondido su pregunta.
-- La promoción se agrega a la visita que ya existe, así que cuenta una sola.

alter table public.visita add column fecha_promocion timestamp without time zone;

comment on column public.visita.fecha_promocion is
  'Cuándo se canjeó la promoción, si fue después de registrar la visita. En UTC';

-- Guarda la visita ya revisada. Se cambia para que:
--   - quien ya registró su visita todavía pueda canjear una promoción
--   - solo se canjee una promoción por lugar cada 24 horas
create or replace function public.crear_visita(
  p_id_lugar uuid,
  p_metodo text,
  p_distancia integer,
  p_id_promocion uuid default null,
  p_id_token uuid default null,
  p_fecha timestamp without time zone default (now() at time zone 'utc')
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  visita_id uuid;
begin
  -- Evita dos registros si se envía la visita dos veces al mismo tiempo
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text || p_id_lugar::text));

  if p_id_promocion is not null and exists (
    select 1
    from public.visita
    where id_usuario = auth.uid()
      and id_lugar = p_id_lugar
      and verificado = true
      and id_promocion is not null
      and coalesce(fecha_promocion, fecha_visita) > p_fecha - interval '24 hours'
  ) then
    return jsonb_build_object(
      'success', false,
      'message', 'Ya canjeaste una promoción en este lugar en las últimas 24 horas.'
    );
  end if;

  select id into visita_id
  from public.visita
  where id_usuario = auth.uid()
    and id_lugar = p_id_lugar
    and verificado = true
    and fecha_visita between p_fecha - interval '24 hours' and p_fecha + interval '24 hours'
  order by fecha_visita desc
  limit 1;

  if visita_id is not null and p_id_promocion is null then
    return jsonb_build_object(
      'success', false,
      'message', 'Ya registraste una visita a este lugar en las últimas 24 horas.'
    );
  end if;

  -- Ya tenía su visita: solo se le agrega la promoción
  if visita_id is not null then
    update public.visita
    set id_promocion = p_id_promocion,
        id_token = p_id_token,
        fecha_promocion = p_fecha
    where id = visita_id;

    return jsonb_build_object(
      'success', true,
      'message', '¡Promoción canjeada! Tu visita ya estaba registrada.',
      'sellos', '[]'::jsonb,
      'recompensas', '[]'::jsonb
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
