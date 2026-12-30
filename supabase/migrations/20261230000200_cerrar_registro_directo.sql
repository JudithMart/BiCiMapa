-- EJECUTAR EN PRODUCCIÓN SOLO CUANDO LA APP NUEVA YA ESTÉ PUBLICADA:
-- la versión anterior registra las visitas directamente y dejaría de hacerlo.
--
-- Desde aquí, una visita solo se puede guardar con las funciones que revisan
-- la respuesta o el código y la ubicación. Los códigos de los lugares dejan de
-- ser públicos.
begin;

drop policy "visita_insert_propia" on public.visita;

create policy "visita_insert_admin" on public.visita
for insert with check (public.is_admin());

drop policy "select-token" on public.token_lugar;

create policy "token_admin_select" on public.token_lugar
for select using (public.is_admin());

commit;
