-- Copia local de las tablas de producción.
-- Solo para desarrollo: no ejecutar en la base que está en uso.

create type public.user_role as enum ('user', 'admin');
create type public.visit_method as enum ('qr', 'codigo', 'token');

-- ---------------------------------------------------------------- Tablas

create table public.tipo (
  id serial primary key,
  nombre varchar not null,
  nombre_en varchar,
  color_hex varchar
);

create table public.usuario (
  id uuid primary key references auth.users (id),
  nombre varchar not null,
  telefono varchar,
  email varchar unique,
  fecha_expiracion timestamp,
  rol public.user_role default 'user',
  created_at timestamp default current_timestamp,
  es_premium boolean default false,
  fecha_activacion timestamp,
  nombreusuario varchar not null,
  fecha_inicio_membresia timestamp,
  activo boolean default true
);

create table public.lugar (
  id uuid primary key default gen_random_uuid(),
  nombre varchar not null,
  descripcion text,
  descripcion_en text,
  slogan varchar,
  imagen_url text,
  latitud numeric not null check (latitud between -90 and 90),
  longitud numeric not null check (longitud between -180 and 180),
  id_tipo integer references public.tipo (id),
  es_convenio boolean default false,
  codigo_visita varchar,
  codigo_expira_en timestamp,
  activo boolean default true,
  created_at timestamp default current_timestamp,
  slug varchar unique,
  visible_mapa boolean default true
);

create table public.promocion (
  id uuid primary key default gen_random_uuid(),
  id_lugar uuid references public.lugar (id) on delete cascade,
  descripcion text not null,
  descripcion_en text,
  descuento varchar,
  activa boolean default true,
  created_at timestamp default current_timestamp,
  codigo_qr text
);

create table public.token_lugar (
  id uuid primary key default gen_random_uuid(),
  id_lugar uuid not null references public.lugar (id) on delete cascade,
  token varchar not null unique,
  creado_en timestamp default now(),
  expira_en timestamp,
  activo boolean default true,
  usado boolean default false,
  usado_por uuid references public.usuario (id),
  usado_en timestamp,
  metodo varchar not null default 'token',
  id_promocion uuid references public.promocion (id),
  check (expira_en > creado_en)
);

create table public.usuario_promocion (
  id uuid primary key default gen_random_uuid(),
  id_usuario uuid references public.usuario (id) on delete cascade,
  id_promocion uuid references public.promocion (id) on delete cascade,
  usada boolean default false,
  fecha_uso timestamp,
  mes_ciclo integer,
  created_at timestamp default current_timestamp,
  id_token uuid references public.token_lugar (id),
  unique (id_usuario, id_promocion, mes_ciclo)
);

create table public.visita (
  id uuid primary key default gen_random_uuid(),
  id_usuario uuid references public.usuario (id) on delete cascade,
  id_lugar uuid references public.lugar (id) on delete cascade,
  id_promocion uuid references public.promocion (id),
  fecha_visita timestamp default current_timestamp,
  metodo public.visit_method not null,
  created_at timestamp default current_timestamp,
  verificado boolean default true,
  id_usuario_promocion uuid references public.usuario_promocion (id),
  id_token uuid references public.token_lugar (id)
);

create table public.usuario_favorito (
  id uuid primary key default gen_random_uuid(),
  id_usuario uuid references public.usuario (id) on delete cascade,
  id_lugar uuid references public.lugar (id) on delete cascade,
  created_at timestamp default current_timestamp,
  unique (id_usuario, id_lugar)
);

create table public.ruta (
  id uuid primary key default gen_random_uuid(),
  nombre varchar,
  descripcion text,
  imagen_url text,
  activa boolean default true,
  created_at timestamp default current_timestamp,
  tiempo_estimado varchar,
  distancia_km numeric,
  color_hex varchar
);

create table public.ruta_lugar (
  id uuid primary key default gen_random_uuid(),
  id_ruta uuid references public.ruta (id) on delete cascade,
  id_lugar uuid references public.lugar (id) on delete cascade,
  orden integer
);

create table public.reto_mensual (
  id uuid primary key default gen_random_uuid(),
  nombre text,
  fecha_inicio date not null,
  fecha_fin date not null,
  visitas_requeridas integer not null check (visitas_requeridas > 0),
  activo boolean default true,
  created_at timestamp default now(),
  descripcion text
);

create table public.reto_lugares (
  id uuid primary key default gen_random_uuid(),
  id_reto uuid not null constraint fk_reto references public.reto_mensual (id) on delete cascade,
  id_lugar uuid not null constraint fk_lugar references public.lugar (id) on delete cascade,
  created_at timestamp default now(),
  unique (id_reto, id_lugar)
);

create table public.usuario_reto (
  id uuid primary key default gen_random_uuid(),
  id_usuario uuid not null constraint fk_usuario references public.usuario (id) on delete cascade,
  id_reto uuid not null constraint fk_reto references public.reto_mensual (id) on delete cascade,
  visitas_completadas integer default 0,
  completado boolean default false,
  fecha_completado timestamp,
  updated_at timestamp default now(),
  constraint unique_usuario_reto unique (id_usuario, id_reto)
);

create table public.novedades_bicitas (
  id bigint generated always as identity primary key,
  titulo text not null,
  descripcion text,
  fecha_inicio date not null,
  fecha_fin date not null,
  activa boolean default true,
  created_at timestamptz default now(),
  url text
);

create table public.usuario_ruta_bicitas (
  id uuid primary key default gen_random_uuid(),
  id_usuario uuid not null,
  id_ruta uuid not null
    constraint usuario_ruta_id_ruta_fkey references public.ruta (id) on delete cascade,
  punto_actual integer default 1,
  completada boolean default false,
  fecha_inicio timestamp default now(),
  fecha_fin timestamp,
  activo boolean default true
);

create table public.usuario_ruta_bicitas_lugar (
  id uuid primary key default gen_random_uuid(),
  id_usuario_ruta_bicitas uuid
    constraint fk_usuario_ruta_bicitas references public.usuario_ruta_bicitas (id) on delete cascade,
  id_lugar uuid constraint fk_lugar references public.lugar (id) on delete cascade,
  visitado boolean default false,
  fecha_visita timestamp
);

create table public.historial_premium (
  id uuid primary key default gen_random_uuid(),
  id_usuario uuid not null references public.usuario (id),
  fecha_inicio timestamp not null,
  fecha_fin timestamp,
  created_at timestamp default now()
);

-- --------------------------------------------------------------- Índices

create index on public.historial_premium (id_usuario);
create index on public.lugar (es_convenio);
create index on public.lugar (id_tipo);
create index on public.reto_mensual (activo, fecha_inicio, fecha_fin);
create index on public.reto_lugares (id_lugar);
create index on public.reto_lugares (id_reto);
create index on public.token_lugar (id_lugar);
create index on public.token_lugar (token);
create index on public.usuario (fecha_expiracion);
create index on public.usuario (es_premium);
create index on public.usuario_reto (id_reto);
create index on public.usuario_reto (id_usuario);
create index on public.visita (id_lugar);
create index on public.visita (id_usuario);
