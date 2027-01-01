-- Rutas solo para Premium y rutas que también aparecen como experiencia, como
-- 11 Barrios. La ruta es la dueña de sus paradas, su orden y su acceso; la
-- experiencia ligada solo es otra forma de llegar a ella.
-- Las rutas que ya existen siguen abiertas para todos hasta que se cambien en
-- el panel.
begin;

alter table public.ruta
  add column solo_premium boolean not null default false,
  -- Cada experiencia puede mostrar una sola ruta
  add column id_experiencia integer unique
    references public.experiencia (id) on delete set null;

-- 11 Barrios se abre a todos, como cuando solo era una ruta. Para que sea
-- Premium se cambia el acceso de su ruta en el panel
update public.experiencia set es_premium = false where slug = '11-barrios';

-- Lugares que la persona no puede ver. Vacío para Premium y administradores.
-- Una experiencia ligada a una ruta no oculta lugares
create or replace function public.lugares_bloqueados()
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
    and not exists (
      select 1 from public.ruta r where r.id_experiencia = e.id
    )
  group by le.id_lugar
  having bool_or(e.es_premium)
    and not bool_or(e.activa and not e.es_premium);
$$;

-- Rutas que la persona ve con candado: las marcadas como solo Premium y las que
-- pasan por un lugar que no puede ver. Vacío para Premium y administradores
create function public.rutas_bloqueadas()
returns setof uuid
language sql
stable
security definer
set search_path to ''
as $$
  select r.id
  from public.ruta r
  where not coalesce(public.is_admin(), false)
    and not exists (
      select 1
      from public.usuario u
      where u.id = auth.uid()
        and u.activo = true
        and u.es_premium = true
        and u.fecha_expiracion > (now() at time zone 'utc')
    )
    and (
      r.solo_premium
      or exists (
        select 1
        from public.ruta_lugar rl
        where rl.id_ruta = r.id
          and rl.id_lugar in (select public.lugares_bloqueados())
      )
    );
$$;

-- Las paradas de una ruta con candado no se entregan
drop policy "rutaLugar_select" on public.ruta_lugar;

create policy "rutaLugar_select" on public.ruta_lugar
for select using (id_ruta not in (select public.rutas_bloqueadas()));

-- Impide empezar o avanzar una ruta con candado. Cancelarla sí se permite
create function public.bloquear_ruta_premium()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
begin
  if auth.uid() is not null
    and new.id_ruta in (select public.rutas_bloqueadas()) then
    raise exception 'Esta ruta es solo para Premium.';
  end if;

  return new;
end;
$$;

create trigger trigger_bloquear_ruta_premium
before insert or update of id_ruta, punto_actual, completada
on public.usuario_ruta_bicitas
for each row execute function public.bloquear_ruta_premium();

commit;
