-- Datos inventados para desarrollo. Ningún usuario ni lugar es real.
-- Se cargan con "npm run bd:reiniciar".

-- ---------------------------------------------------------------- Usuarios
-- Los tres usan la contraseña de prueba: Prueba123!

do $$
declare
  cuenta record;
begin
  for cuenta in
    select * from (values
      ('00000000-0000-4000-8000-000000000001'::uuid, 'admin@bicitas.test', 'Admin de Prueba'),
      ('00000000-0000-4000-8000-000000000002'::uuid, 'premium@bicitas.test', 'Ciclista Premium'),
      ('00000000-0000-4000-8000-000000000003'::uuid, 'normal@bicitas.test', 'Ciclista Normal')
    ) as t (id, email, nombre)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new
    )
    values (
      '00000000-0000-0000-0000-000000000000', cuenta.id, 'authenticated', 'authenticated',
      cuenta.email, extensions.crypt('Prueba123!', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('nombre', cuenta.nombre, 'telefono', '4430000000'),
      now(), now(), '', '', '', ''
    );

    insert into auth.identities (
      id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
    )
    values (
      gen_random_uuid(), cuenta.id, cuenta.id::text,
      jsonb_build_object('sub', cuenta.id::text, 'email', cuenta.email, 'email_verified', true),
      'email', now(), now(), now()
    );
  end loop;
end;
$$;

update public.usuario set rol = 'admin'
where email = 'admin@bicitas.test';

update public.usuario
set es_premium = true,
    fecha_inicio_membresia = now() - interval '5 days',
    fecha_expiracion = now() + interval '25 days'
where email = 'premium@bicitas.test';

insert into public.historial_premium (id_usuario, fecha_inicio)
select id, fecha_inicio_membresia from public.usuario
where email = 'premium@bicitas.test';

-- ---------------------------------------------------------------- Lugares

insert into public.tipo (id, nombre, color_hex) values
  (1, 'Café', '#A47551'),
  (2, 'Baño', '#5BC0DE'),
  (3, 'Comida', '#F28C28'),
  (4, 'Ciclopuerto', '#5AC8A8'),
  (5, 'Bar', '#8E44AD'),
  (6, 'Hotel', '#E8B923'),
  (7, 'Turístico', '#E57373'),
  (8, 'Sin tipo', '#B57A86');

select setval('public.tipo_id_seq', 8);

update public.tipo set minutos_visita = 5 where nombre in ('Baño', 'Ciclopuerto');
update public.tipo set minutos_visita = 15 where nombre = 'Hotel';
update public.tipo set minutos_visita = 60 where nombre in ('Comida', 'Bar', 'Turístico');

insert into public.lugar
  (id, nombre, slug, slogan, descripcion, latitud, longitud, id_tipo, es_convenio)
values
  ('10000000-0000-4000-8000-000000000001', 'Café de Prueba', 'cafe-de-prueba', 'Un café para probar', 'Lugar inventado para desarrollo con una descripción larga. Aquí iría la historia del café: quién lo abrió, qué se puede probar, cómo es el patio y por qué vale la pena llegar en bici. También cabría una recomendación de la casa y un dato curioso de la calle en la que está.', 19.7036, -101.1945, 1, true),
  ('10000000-0000-4000-8000-000000000002', 'Comida de Prueba', 'comida-de-prueba', 'Sabor de prueba', 'Lugar inventado para desarrollo.', 19.7012, -101.1921, 3, true),
  ('10000000-0000-4000-8000-000000000003', 'Bar de Prueba', 'bar-de-prueba', 'Salud de prueba', 'Lugar inventado para desarrollo.', 19.7024, -101.1893, 5, true),
  ('10000000-0000-4000-8000-000000000004', 'Mirador de Prueba', 'mirador-de-prueba', 'Una vista inventada', 'Lugar inventado para desarrollo.', 19.7048, -101.1872, 7, false),
  ('10000000-0000-4000-8000-000000000005', 'Ciclopuerto de Prueba', 'ciclopuerto-de-prueba', null, 'Lugar inventado para desarrollo.', 19.7029, -101.1958, 4, false),
  ('10000000-0000-4000-8000-000000000006', 'Baño de Prueba', 'bano-de-prueba', null, 'Lugar inventado para desarrollo.', 19.7019, -101.1936, 2, false),
  ('10000000-0000-4000-8000-000000000007', 'Hotel de Prueba', 'hotel-de-prueba', 'Descanso de prueba', 'Lugar inventado para desarrollo.', 19.7007, -101.1902, 6, false);

-- Lugares juntos del mismo tipo, para ver los grupos del mapa
insert into public.lugar
  (id, nombre, slug, slogan, descripcion, latitud, longitud, id_tipo, es_convenio)
values
  ('10000000-0000-4000-8000-000000000008', 'Café Segundo', 'cafe-segundo', 'Otro café para probar', 'Lugar inventado para desarrollo.', 19.7038, -101.1942, 1, false),
  ('10000000-0000-4000-8000-000000000009', 'Café Tercero', 'cafe-tercero', 'Un café más para probar', null, 19.7034, -101.1943, 1, false),
  ('10000000-0000-4000-8000-000000000010', 'Baño Segundo', 'bano-segundo', null, 'Lugar inventado para desarrollo.', 19.7021, -101.1934, 2, false);

-- ---------------------------------------------------------------- Promociones y QR

insert into public.promocion (id, id_lugar, descripcion, descuento) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'Café americano gratis si llegas en bici', '100%'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'Postre de regalo', '100%'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', 'Descuento en tu cuenta', '10%');

insert into public.token_lugar (id_lugar, id_promocion, token, metodo) values
  ('10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'PRUEBACAFE01', 'qr'),
  ('10000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 'PRUEBACOMIDA', 'qr'),
  ('10000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000003', 'PRUEBABAR001', 'qr');

-- ---------------------------------------------------------------- Rutas, reto y novedades

insert into public.ruta (id, nombre, descripcion, tiempo_estimado, distancia_km, color_hex) values
  ('30000000-0000-4000-8000-000000000001', 'Ruta corta de prueba', 'Tres paradas en el centro', '20 min', 2.1, '#B57A86'),
  ('30000000-0000-4000-8000-000000000002', 'Ruta larga de prueba', 'Cinco paradas en el centro', '40 min', 4.3, '#B57A86');

insert into public.ruta_lugar (id_ruta, id_lugar, orden) values
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 1),
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 2),
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 3),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000005', 1),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 2),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 3),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', 4),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', 5);

-- El reto siempre queda vigente en el mes en que se cargan los datos
insert into public.reto_mensual (id, nombre, descripcion, fecha_inicio, fecha_fin, visitas_requeridas)
values (
  '40000000-0000-4000-8000-000000000001', 'Reto de prueba', 'Visita dos lugares',
  date_trunc('month', current_date), date_trunc('month', current_date) + interval '1 month - 1 day', 2
);

insert into public.reto_lugares (id_reto, id_lugar) values
  ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001'),
  ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002'),
  ('40000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003');

insert into public.novedades_bicitas (titulo, descripcion, fecha_inicio, fecha_fin)
values ('Novedad de prueba', 'Estás usando la base de datos local.', current_date, current_date + 30);

-- ---------------------------------------------------------------- Experiencias y ficha

insert into public.lugar_experiencia (id_lugar, id_experiencia)
select lugar.id, experiencia.id
from (values
  ('cafe-de-prueba', 'morelia-a-mordidas'),
  ('cafe-de-prueba', 'photo-local'),
  ('cafe-segundo', 'morelia-a-mordidas'),
  ('comida-de-prueba', 'morelia-a-mordidas'),
  ('mirador-de-prueba', 'morelia-imperdible'),
  ('mirador-de-prueba', 'photo-local'),
  ('mirador-de-prueba', '11-barrios'),
  ('bar-de-prueba', 'leyendas')
) as datos (lugar, experiencia)
join public.lugar on lugar.slug = datos.lugar
join public.experiencia on experiencia.slug = datos.experiencia;

update public.lugar
set pista = 'Busca la bicicleta dibujada junto a la puerta.',
    accion_sello = 'Pide la bebida de la casa y escanea el código de la barra.',
    id_siguiente_lugar = (select id from public.lugar where slug = 'mirador-de-prueba')
where slug = 'cafe-de-prueba';

-- ---------------------------------------------------------------- Preguntas para registrar visitas

insert into public.pregunta_lugar (id_lugar, pregunta, opciones, respuesta)
select id, '¿De qué color es la bici pintada en la pared?', array['Roja', 'Azul', 'Amarilla'], 'Azul'
from public.lugar
where slug in ('cafe-segundo', 'cafe-de-prueba');

insert into public.pregunta_lugar (id_lugar, pregunta, opciones, respuesta)
select id, '¿Qué se ve desde el mirador?', array['El acueducto', 'La playa', 'Un volcán'], 'El acueducto'
from public.lugar
where slug = 'mirador-de-prueba';

-- ---------------------------------------------------------------- Planes

-- Participan todos menos baños, ciclopuertos y hoteles
insert into public.plan_lugar (id_plan, id_lugar)
select plan.id, lugar.id
from public.plan
cross join public.lugar
where lugar.id_tipo not in (2, 4, 6);

update public.lugar set minutos_visita = 45 where slug = 'comida-de-prueba';
update public.lugar set minutos_visita = 15 where slug = 'mirador-de-prueba';

-- ---------------------------------------------------------------- Pasaporte

with nuevo as (
  insert into public.pasaporte (nombre, descripcion, fecha_inicio, fecha_fin, orden)
  values ('Pasaporte de prueba', 'Visita los lugares, junta sus sellos y gana recompensas.',
          date '2026-12-01', date '2027-12-31', 1)
  returning id
), colecciones as (
  insert into public.coleccion
    (id_pasaporte, id_experiencia, nombre, orden, recompensa, recompensa_detalle, recompensa_se_entrega)
  select nuevo.id, experiencia.id, datos.nombre, datos.orden,
         datos.recompensa, datos.detalle, datos.se_entrega
  from nuevo
  cross join (values
    ('Ruta del café', 'morelia-a-mordidas', 1, 'Café de cortesía', 'Muestra esta pantalla en BiCitas.', true),
    ('Miradas de Morelia', 'photo-local', 2, 'Insignia Fotógrafo local', '¡Ya conoces las mejores vistas!', false)
  ) as datos (nombre, experiencia, orden, recompensa, detalle, se_entrega)
  join public.experiencia on experiencia.slug = datos.experiencia
  returning id, nombre
), logros as (
  insert into public.logro
    (id_pasaporte, nombre, descripcion, tipo, cantidad, orden, recompensa, recompensa_detalle, recompensa_se_entrega)
  select nuevo.id, datos.nombre, datos.descripcion, datos.tipo, datos.cantidad, datos.orden,
         datos.recompensa, datos.detalle, datos.se_entrega
  from nuevo
  cross join (values
    ('Primeros pedales', 'Consigue tus primeros 2 sellos.', 'sellos', 2, 1, null, null, false),
    ('Explorador completo', 'Termina todo el pasaporte.', 'completo', null::integer, 2,
     'Una hora de bici gratis', 'Muestra esta pantalla en BiCitas.', true)
  ) as datos (nombre, descripcion, tipo, cantidad, orden, recompensa, detalle, se_entrega)
)
insert into public.coleccion_lugar (id_coleccion, id_lugar)
select colecciones.id, lugar.id
from (values
  ('Ruta del café', 'cafe-de-prueba'),
  ('Ruta del café', 'cafe-segundo'),
  ('Miradas de Morelia', 'cafe-de-prueba'),
  ('Miradas de Morelia', 'mirador-de-prueba')
) as datos (coleccion, lugar)
join colecciones on colecciones.nombre = datos.coleccion
join public.lugar on lugar.slug = datos.lugar;
