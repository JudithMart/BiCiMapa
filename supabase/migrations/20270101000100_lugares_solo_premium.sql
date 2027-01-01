-- Los lugares que solo están en experiencias Premium (como 11 Barrios) los ve
-- únicamente quien tiene su Premium activo. Se revisa aquí y no en el teléfono.
-- Un lugar que también está en una experiencia gratuita lo ven todos.
begin;

-- Lugares que la persona no puede ver. Vacío para Premium y administradores
create function public.lugares_bloqueados()
returns setof uuid
language sql
stable
security definer
set search_path to ''
as $$
  select le.id_lugar
  from public.lugar_experiencia le
  join public.experiencia e on e.id = le.id_experiencia
  where not coalesce(public.is_admin(), false)
    and not exists (
      select 1
      from public.usuario u
      where u.id = auth.uid()
        and u.activo = true
        and u.es_premium = true
        and u.fecha_expiracion > (now() at time zone 'utc')
    )
  group by le.id_lugar
  having bool_or(e.es_premium)
    and not bool_or(e.activa and not e.es_premium);
$$;

drop policy "Public read lugares" on public.lugar;

create policy "lugar_select" on public.lugar
for select using (id not in (select public.lugares_bloqueados()));

-- Estas dos funciones no pasan por el permiso anterior, así que lo repiten
create or replace function public.obtener_pregunta_lugar(p_id_lugar uuid)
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
    and l.activo = true
    and l.id not in (select public.lugares_bloqueados());
$$;

create or replace function public.lugares_con_pregunta()
returns setof uuid
language sql
stable
security definer
set search_path to ''
as $$
  select p.id_lugar
  from public.pregunta_lugar p
  join public.lugar l on l.id = p.id_lugar
  where l.activo = true
    and l.id not in (select public.lugares_bloqueados());
$$;

commit;
