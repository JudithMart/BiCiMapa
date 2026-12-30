-- Permite que una persona se una al reto del mes desde la app.
-- fecha_union queda vacía cuando el registro lo creó una visita y la persona
-- todavía no se ha unido.
begin;

alter table public.usuario_reto
  add column fecha_union timestamptz;

-- Une al usuario de la sesión a un reto vigente. Se hace con una función para
-- que nadie pueda modificar su avance ni marcar el reto como completado
create function public.unirse_a_reto(p_id_reto uuid)
returns timestamptz
language plpgsql
security definer
set search_path to ''
as $$
declare
  hoy date := (now() at time zone 'America/Mexico_City')::date;
  union_guardada timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Inicia sesión para unirte al reto';
  end if;

  if not exists (
    select 1
    from public.reto_mensual
    where id = p_id_reto
      and activo = true
      and hoy between fecha_inicio and fecha_fin
  ) then
    raise exception 'Este reto ya no está disponible';
  end if;

  insert into public.usuario_reto (id_usuario, id_reto, fecha_union)
  values (auth.uid(), p_id_reto, now())
  on conflict (id_usuario, id_reto)
  do update set fecha_union = coalesce(public.usuario_reto.fecha_union, now())
  returning fecha_union into union_guardada;

  return union_guardada;
end;
$$;

revoke execute on function public.unirse_a_reto(uuid) from public, anon;
grant execute on function public.unirse_a_reto(uuid) to authenticated;

commit;
