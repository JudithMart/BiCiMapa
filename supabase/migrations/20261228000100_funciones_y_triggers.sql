-- Funciones y triggers, iguales a los de producción

-- Indica si quien hace la consulta es administrador
create or replace function public.is_admin()
returns boolean
language sql
stable security definer
as $$
  select exists (
    select 1
    from public.usuario
    where id = auth.uid()
      and rol = 'admin'
  );
$$;

-- Crea el perfil cuando alguien se registra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.usuario (id, email, nombre, telefono, nombreusuario)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'nombre', 'Usuario'),
    new.raw_user_meta_data->>'telefono',
    'user_' || substring(new.id::text, 1, 8)
  );

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Actualiza el avance del reto activo con cada visita
create or replace function public.actualizar_progreso_reto()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  reto_id uuid;
  total int;
  lugar_en_reto boolean;
  requeridas int;
begin
  select id into reto_id
  from reto_mensual
  where activo = true
    and current_date between fecha_inicio and fecha_fin
  limit 1;

  if reto_id is null then
    return new;
  end if;

  select exists (
    select 1 from reto_lugares
    where id_reto = reto_id
      and id_lugar = new.id_lugar
  ) into lugar_en_reto;

  if not lugar_en_reto then
    return new;
  end if;

  select count(distinct v.id_lugar)
  into total
  from visita v
  join reto_lugares rl on rl.id_lugar = v.id_lugar
  where v.id_usuario = new.id_usuario
    and rl.id_reto = reto_id
    and v.verificado = true;

  select visitas_requeridas into requeridas
  from reto_mensual where id = reto_id;

  insert into usuario_reto (id_usuario, id_reto, visitas_completadas, completado, fecha_completado)
  values (
    new.id_usuario,
    reto_id,
    total,
    total >= requeridas,
    case when total >= requeridas then now() else null end
  )
  on conflict (id_usuario, id_reto)
  do update set
    visitas_completadas = total,
    completado = (total >= requeridas),
    fecha_completado = case
      when total >= requeridas
        then coalesce(usuario_reto.fecha_completado, now())
      else null
    end,
    updated_at = now();

  return new;
end;
$$;

create trigger trigger_actualizar_progreso
after insert on public.visita
for each row execute function public.actualizar_progreso_reto();

-- Evita que un usuario cambie su propio rol, premium o estado
create or replace function public.proteger_campos_usuario()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  -- El administrador y los procesos internos sí pueden hacerlo
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.rol := 'user';
    new.es_premium := false;
    new.activo := true;
    new.fecha_expiracion := null;
    new.fecha_activacion := null;
    new.fecha_inicio_membresia := null;
    return new;
  end if;

  new.rol := old.rol;
  new.activo := old.activo;
  new.fecha_expiracion := old.fecha_expiracion;
  new.fecha_activacion := old.fecha_activacion;
  new.fecha_inicio_membresia := old.fecha_inicio_membresia;

  -- Solo permite quitar el premium, nunca activarlo
  if new.es_premium is distinct from false then
    new.es_premium := old.es_premium;
  end if;

  return new;
end;
$$;

create trigger trigger_proteger_campos_usuario
before insert or update on public.usuario
for each row execute function public.proteger_campos_usuario();
