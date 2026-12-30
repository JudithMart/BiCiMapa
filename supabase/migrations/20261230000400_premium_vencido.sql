-- Quien ya fue Premium y se le terminó debe volver a BiCitas a reactivarlo.
-- Mientras tanto no registra visitas ni se une a retos, pero no se borra nada.
-- Quien nunca ha sido Premium no se bloquea.
begin;

-- Indica si el usuario ya tuvo Premium y ahora no lo tiene activo
create function public.tiene_premium_vencido(p_id_usuario uuid)
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select exists (
    select 1
    from public.usuario u
    where u.id = p_id_usuario
      and u.rol is distinct from 'admin'
      and not (
        coalesce(u.es_premium, false)
        and coalesce(u.fecha_expiracion > (now() at time zone 'utc'), false)
      )
      and (
        u.fecha_expiracion is not null
        or exists (
          select 1 from public.historial_premium h where h.id_usuario = u.id
        )
      )
  );
$$;

revoke execute on function public.tiene_premium_vencido(uuid)
  from public, anon, authenticated;

create function public.bloquear_premium_vencido()
returns trigger
language plpgsql
security definer
set search_path to ''
as $$
begin
  -- El administrador y los procesos internos no se bloquean
  if auth.uid() is not null
    and not public.is_admin()
    and public.tiene_premium_vencido(new.id_usuario) then
    raise exception 'Tu Premium terminó. Reactívalo en BiCitas para continuar.';
  end if;

  return new;
end;
$$;

create trigger trigger_bloquear_visita_premium_vencido
before insert on public.visita
for each row execute function public.bloquear_premium_vencido();

create trigger trigger_bloquear_reto_premium_vencido
before insert or update on public.usuario_reto
for each row execute function public.bloquear_premium_vencido();

-- Cada persona puede ver cuántas veces ha sido Premium
create policy "historial_premium_select_propio" on public.historial_premium
for select using (auth.uid() = id_usuario);

commit;
