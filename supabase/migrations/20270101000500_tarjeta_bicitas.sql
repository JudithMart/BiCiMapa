-- Contenido de la tarjeta de BiCitas Históricas, editable desde el panel.
-- Lo que queda vacío no se muestra en la app.
begin;

create table public.bicitas_perfil (
  -- Una sola fila
  id boolean primary key default true check (id),
  foto_url text,
  frase varchar(120),
  historia text,
  tipos_bici text,
  horario text,
  whatsapp varchar(20),
  instagram varchar(60),
  fotos text[] not null default '{}' check (cardinality(fotos) <= 8),
  updated_at timestamptz not null default now()
);

alter table public.bicitas_perfil enable row level security;

create policy "bicitas_perfil_select" on public.bicitas_perfil
for select using (true);

create policy "bicitas_perfil_admin_update" on public.bicitas_perfil
for update using (public.is_admin()) with check (public.is_admin());

-- La frase que ya tenía la tarjeta y el perfil público de Instagram
insert into public.bicitas_perfil (frase, instagram)
values ('No hay Morelia bonita, sin una BiCita', 'bicitashistoricas');

commit;
