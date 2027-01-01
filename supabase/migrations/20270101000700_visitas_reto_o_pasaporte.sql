-- Cada visita cuenta para el reto o para el pasaporte, no para los dos.
-- Si la persona ya se unió al reto y el lugar aún no le cuenta ahí, es del reto.
-- Si no, es del pasaporte. Las visitas para ser Premium no cambian.

-- Reto para el que contó la visita. Vacío: contó para el pasaporte
alter table public.visita
  add column id_reto uuid references public.reto_mensual(id) on delete set null;

create index on public.visita (id_reto);

-- -------------------------------------------------------------- Lo ya ganado

-- Las visitas anteriores conservan su avance en el reto. Los sellos ya ganados
-- tampoco cambian
update public.visita v
set id_reto = previa.id_reto
from (
  select distinct on (v.id_usuario, v.id_lugar, r.id)
         v.id as id_visita, r.id as id_reto
  from public.visita v
  join public.reto_lugares rl on rl.id_lugar = v.id_lugar
  join public.reto_mensual r on r.id = rl.id_reto
  where v.verificado = true
    and (v.fecha_visita at time zone 'utc' at time zone 'America/Mexico_City')::date
      between r.fecha_inicio and r.fecha_fin
  order by v.id_usuario, v.id_lugar, r.id, v.fecha_visita
) previa
where v.id = previa.id_visita;

-- Quien ya llevaba avance en un reto vigente queda unido, para que siga sumando
update public.usuario_reto ur
set fecha_union = now()
from public.reto_mensual r
where r.id = ur.id_reto
  and ur.fecha_union is null
  and ur.visitas_completadas > 0
  and r.activo = true
  and (now() at time zone 'America/Mexico_City')::date
    between r.fecha_inicio and r.fecha_fin;

-- ------------------------------------------------------- Decidir a cuál cuenta

-- Lugares distintos que ya le contaron a una persona en un reto
create or replace function public.avance_reto(p_id_usuario uuid, p_id_reto uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(distinct v.id_lugar)::integer
  from public.visita v
  join public.reto_lugares rl
    on rl.id_lugar = v.id_lugar and rl.id_reto = v.id_reto
  where v.id_usuario = p_id_usuario
    and v.id_reto = p_id_reto
    and v.verificado = true;
$$;

-- Reto para el que cuenta una visita, o null si cuenta para el pasaporte.
-- La persona tuvo que unirse antes de la visita y no haberlo completado
create or replace function public.reto_de_visita(
  p_id_usuario uuid,
  p_id_lugar uuid,
  p_fecha timestamp
)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select r.id
  from public.usuario_reto ur
  join public.reto_mensual r on r.id = ur.id_reto
  join public.reto_lugares rl on rl.id_reto = r.id and rl.id_lugar = p_id_lugar
  where ur.id_usuario = p_id_usuario
    and ur.fecha_union <= p_fecha at time zone 'utc'
    and r.activo = true
    and (p_fecha at time zone 'utc' at time zone 'America/Mexico_City')::date
      between r.fecha_inicio and r.fecha_fin
    and public.avance_reto(p_id_usuario, r.id) < r.visitas_requeridas
    and not exists (
      select 1
      from public.visita v
      where v.id_usuario = p_id_usuario
        and v.id_lugar = p_id_lugar
        and v.id_reto = r.id
        and v.verificado = true
    )
  order by r.fecha_inicio desc
  limit 1;
$$;

revoke execute on function public.avance_reto(uuid, uuid)
  from public, anon, authenticated;
revoke execute on function public.reto_de_visita(uuid, uuid, timestamp)
  from public, anon, authenticated;

-- Registra la visita, o agrega la promoción a la que ya se registró hoy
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
  reto_id uuid;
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

  reto_id := public.reto_de_visita(auth.uid(), p_id_lugar, p_fecha);

  insert into public.visita
    (id_usuario, id_lugar, id_promocion, id_token, id_reto, metodo, verificado, distancia_metros, fecha_visita)
  values
    (auth.uid(), p_id_lugar, p_id_promocion, p_id_token, reto_id,
     p_metodo::public.visit_method, true, p_distancia, p_fecha)
  returning id into visita_id;

  return jsonb_build_object(
    'success', true,
    'message', case
      when reto_id is null then '¡Visita registrada!'
      else '¡Visita registrada! Cuenta para tu reto.'
    end,
    'id_reto', reto_id,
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

-- ---------------------------------------------------------- Avance de cada uno

-- Actualiza el avance guardado del reto. Solo con las visitas que son del reto
create or replace function public.actualizar_progreso_reto()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  total integer;
  requeridas integer;
begin
  if new.id_reto is null or new.verificado is not true then
    return new;
  end if;

  total := public.avance_reto(new.id_usuario, new.id_reto);

  select visitas_requeridas into requeridas
  from public.reto_mensual
  where id = new.id_reto;

  update public.usuario_reto
  set visitas_completadas = total,
      completado = total >= requeridas,
      fecha_completado = case
        when total >= requeridas then coalesce(fecha_completado, now())
      end,
      updated_at = now()
  where id_usuario = new.id_usuario and id_reto = new.id_reto;

  return new;
end;
$$;

-- Da los sellos de una visita que es del pasaporte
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
  if new.verificado is not true
    or new.id_usuario is null
    or new.id_reto is not null then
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
