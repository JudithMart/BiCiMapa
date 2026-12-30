-- Aviso en el panel de quién ya reunió las visitas para ser Premium.
-- Solo avisa: el Premium lo activa el administrador.
begin;

-- Ajustes de la app que el administrador cambia desde el panel. Una sola fila
create table public.configuracion (
  id boolean primary key default true check (id),
  visitas_para_premium integer not null default 5
    check (visitas_para_premium between 1 and 100)
);

insert into public.configuracion default values;

alter table public.configuracion enable row level security;

create policy "configuracion_admin" on public.configuracion
for all using (public.is_admin()) with check (public.is_admin());

-- Visitas de cada usuario que cuentan para su siguiente Premium: las que hizo
-- desde la última vez que se le activó, o todas si nunca lo ha tenido.
-- Respeta los permisos de quien la llama, así que solo el administrador ve a
-- todos los usuarios
create function public.visitas_para_premium()
returns table (id_usuario uuid, visitas bigint)
language sql
stable
security invoker
set search_path to ''
as $$
  select v.id_usuario, count(*)
  from public.visita v
  left join (
    select h.id_usuario, max(h.fecha_inicio) as fecha_inicio
    from public.historial_premium h
    group by h.id_usuario
  ) ultimo on ultimo.id_usuario = v.id_usuario
  where v.verificado = true
    and public.is_admin()
    and (ultimo.fecha_inicio is null or v.fecha_visita >= ultimo.fecha_inicio)
  group by v.id_usuario;
$$;

revoke execute on function public.visitas_para_premium() from public, anon;
grant execute on function public.visitas_para_premium() to authenticated;

commit;
