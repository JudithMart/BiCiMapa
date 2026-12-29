-- Permisos (RLS) de cada tabla, iguales a los de producción

alter table public.tipo enable row level security;
alter table public.usuario enable row level security;
alter table public.lugar enable row level security;
alter table public.promocion enable row level security;
alter table public.token_lugar enable row level security;
alter table public.usuario_promocion enable row level security;
alter table public.visita enable row level security;
alter table public.usuario_favorito enable row level security;
alter table public.ruta enable row level security;
alter table public.ruta_lugar enable row level security;
alter table public.reto_mensual enable row level security;
alter table public.reto_lugares enable row level security;
alter table public.usuario_reto enable row level security;
alter table public.novedades_bicitas enable row level security;
alter table public.usuario_ruta_bicitas enable row level security;
alter table public.usuario_ruta_bicitas_lugar enable row level security;
alter table public.historial_premium enable row level security;

-- Todos pueden leer; solo el administrador modifica

create policy "Public read lugares" on public.lugar
for select using (true);

create policy "lugar_admin_insert" on public.lugar
for insert with check (is_admin());

create policy "lugar_admin_update" on public.lugar
for update using (is_admin()) with check (is_admin());

create policy "lugar_admin_delete" on public.lugar
for delete using (is_admin());

create policy "Leer promocion" on public.promocion
for select using (true);

create policy "promocion_admin_insert" on public.promocion
for insert with check (is_admin());

create policy "promocion_admin_update" on public.promocion
for update using (is_admin()) with check (is_admin());

create policy "promocion_admin_delete" on public.promocion
for delete using (is_admin());

create policy "Users view features" on public.novedades_bicitas
for select using (true);

create policy "novedades_admin_insert" on public.novedades_bicitas
for insert with check (is_admin());

create policy "novedades_admin_update" on public.novedades_bicitas
for update using (is_admin()) with check (is_admin());

create policy "novedades_admin_delete" on public.novedades_bicitas
for delete using (is_admin());

create policy "ruta_select" on public.ruta
for select using (true);

create policy "ruta_admin_insert" on public.ruta
for insert with check (is_admin());

create policy "ruta_admin_update" on public.ruta
for update using (is_admin()) with check (is_admin());

create policy "ruta_admin_delete" on public.ruta
for delete using (is_admin());

create policy "rutaLugar_select" on public.ruta_lugar
for select using (true);

create policy "ruta_lugar_admin_insert" on public.ruta_lugar
for insert with check (is_admin());

create policy "ruta_lugar_admin_update" on public.ruta_lugar
for update using (is_admin()) with check (is_admin());

create policy "ruta_lugar_admin_delete" on public.ruta_lugar
for delete using (is_admin());

create policy "select_retoMensual" on public.reto_mensual
for select using (true);

create policy "reto_admin_insert" on public.reto_mensual
for insert with check (is_admin());

create policy "reto_admin_update" on public.reto_mensual
for update using (is_admin()) with check (is_admin());

create policy "reto_admin_delete" on public.reto_mensual
for delete using (is_admin());

create policy "select_retoLugares" on public.reto_lugares
for select using (true);

create policy "reto_lugares_admin_insert" on public.reto_lugares
for insert with check (is_admin());

create policy "reto_lugares_admin_update" on public.reto_lugares
for update using (is_admin()) with check (is_admin());

create policy "reto_lugares_admin_delete" on public.reto_lugares
for delete using (is_admin());

create policy "select-token" on public.token_lugar
for select using (true);

create policy "token_admin_insert" on public.token_lugar
for insert with check (is_admin());

create policy "token_admin_update" on public.token_lugar
for update using (is_admin()) with check (is_admin());

create policy "token_admin_delete" on public.token_lugar
for delete using (is_admin());

create policy "Leer tipo" on public.tipo
for select using (true);

create policy "User view route bicitas" on public.usuario_ruta_bicitas_lugar
for select using (true);

-- Solo el administrador

create policy "historial_premium_admin_select" on public.historial_premium
for select using (is_admin());

create policy "historial_premium_admin_insert" on public.historial_premium
for insert with check (is_admin());

create policy "historial_premium_admin_update" on public.historial_premium
for update using (is_admin()) with check (is_admin());

create policy "historial_premium_admin_delete" on public.historial_premium
for delete using (is_admin());

-- Usuarios: cada quien su perfil; el administrador, todos

create policy "Usuarios ven su perfil" on public.usuario
for select using (auth.uid() = id);

create policy "Users can insert own profile" on public.usuario
for insert with check (auth.uid() = id);

create policy "Users can update own profile" on public.usuario
for update using (auth.uid() = id);

create policy "usuario_admin_select" on public.usuario
for select using (is_admin());

create policy "usuario_admin_update" on public.usuario
for update using (is_admin()) with check (is_admin());

create policy "usuario_admin_delete" on public.usuario
for delete using (is_admin());

-- Favoritos, visitas, recorridos y retos: cada quien los suyos

create policy "Users view own favorites" on public.usuario_favorito
for select using (auth.uid() = id_usuario);

create policy "Users insert own favorites" on public.usuario_favorito
for insert with check (auth.uid() = id_usuario);

create policy "Users delete own favorites" on public.usuario_favorito
for delete using (auth.uid() = id_usuario);

create policy "visita_select_propia" on public.visita
for select using (auth.uid() = id_usuario or is_admin());

create policy "visita_insert_propia" on public.visita
for insert with check (auth.uid() = id_usuario or is_admin());

create policy "usuario_ruta_select_propia" on public.usuario_ruta_bicitas
for select using (auth.uid() = id_usuario or is_admin());

create policy "usuario_ruta_insert_propia" on public.usuario_ruta_bicitas
for insert with check (auth.uid() = id_usuario);

create policy "User can update " on public.usuario_ruta_bicitas
for update using (auth.uid() = id_usuario) with check (auth.uid() = id_usuario);

create policy "usuario_reto_select_propio" on public.usuario_reto
for select using (auth.uid() = id_usuario);

create policy "usuario_reto_admin_select" on public.usuario_reto
for select using (is_admin());

-- Imágenes de los lugares
insert into storage.buckets (id, name, public)
values ('Lugares', 'Lugares', true);

-- La imagen se ve por su enlace público; solo el administrador la modifica
create policy "lugares_imagenes_admin" on storage.objects
for all using (bucket_id = 'Lugares' and public.is_admin())
with check (bucket_id = 'Lugares' and public.is_admin());
