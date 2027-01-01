-- Cualquier persona junta sellos y gana recompensas, pero solo se le entregan
-- con Premium activo. Mientras no lo tenga, su recompensa queda guardada.
create function public.revisar_entrega_recompensa()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.usuario
    where id = new.id_usuario
      and es_premium = true
      and fecha_expiracion > (now() at time zone 'utc')
  ) then
    raise exception 'Necesita Premium activo para recibir su recompensa.';
  end if;

  return new;
end;
$$;

revoke execute on function public.revisar_entrega_recompensa()
  from public, anon, authenticated;

create trigger revisar_entrega_recompensa
before update of fecha_entregada on public.usuario_recompensa
for each row
when (old.fecha_entregada is null and new.fecha_entregada is not null)
execute function public.revisar_entrega_recompensa();
