-- Tiempo de visita por tipo de lugar. Un lugar sin tiempo propio usa el de su
-- tipo, así que los tiempos puestos a mano no cambian
begin;

alter table public.tipo
  add column minutos_visita integer not null default 30
    constraint tipo_minutos_visita_valido check (minutos_visita between 5 and 480);

-- Tiempos iniciales; el administrador los cambia en el panel
update public.tipo
set minutos_visita = inicial.minutos
from (values
  (1, 30),  -- Café
  (2, 5),   -- Baño
  (3, 60),  -- Comida
  (4, 5),   -- Ciclopuerto
  (5, 60),  -- Bar
  (6, 15),  -- Hotel
  (7, 60)   -- Turístico
) as inicial (id_tipo, minutos)
where tipo.id = inicial.id_tipo;

alter table public.lugar
  alter column minutos_visita drop default,
  alter column minutos_visita drop not null;

-- 30 era el valor inicial de todos: esos lugares pasan a usar el de su tipo
update public.lugar set minutos_visita = null where minutos_visita = 30;

create policy "tipo_admin_update" on public.tipo
for update using (is_admin()) with check (is_admin());

commit;
