-- Aviso de privacidad y términos, editables desde el panel.
-- El texto es un borrador: lo marcado como [PENDIENTE: ...] lo completa el
-- responsable, que también debe revisarlo y aprobarlo antes de publicar.
-- Formato: "## " inicia un título y "- " un punto de lista.
begin;

create table public.documento_legal (
  slug varchar primary key check (slug in ('privacidad', 'terminos')),
  titulo varchar not null check (btrim(titulo) <> ''),
  contenido text not null check (btrim(contenido) <> ''),
  updated_at timestamptz not null default now()
);

alter table public.documento_legal enable row level security;

create policy "documento_legal_select" on public.documento_legal
for select using (true);

create policy "documento_legal_admin_update" on public.documento_legal
for update using (public.is_admin()) with check (public.is_admin());

insert into public.documento_legal (slug, titulo, contenido) values
('privacidad', 'Aviso de privacidad', $texto$## Quién cuida tus datos
[PENDIENTE: nombre completo o razón social del responsable], con domicilio en [PENDIENTE: confirmar el domicilio, Allende 527 B o 528, Centro, 58000, Morelia, Michoacán], es responsable de los datos personales que se usan en la app de BiCitas.

Para cualquier duda sobre tus datos escribe a [PENDIENTE: correo de contacto]. La persona o el área encargada de atenderte es [PENDIENTE: nombre o área].

## Qué datos usamos
- Datos de tu cuenta: nombre, correo electrónico y teléfono. Tu contraseña se guarda cifrada y nadie de BiCitas puede verla.
- Tu actividad en la app: lugares que visitas, con la fecha, la forma en que registraste la visita y a qué distancia estabas; lugares guardados, rutas, retos, sellos, recompensas y promociones canjeadas.
- Tu Premium: cuándo empezó, cuándo termina y cuántas veces lo has tenido.
- Tu ubicación, solo si das permiso en tu teléfono y mientras usas la app.
- La cámara, solo si das permiso, para leer los códigos QR. No guardamos fotos ni video.
- Datos técnicos, como la dirección IP y el tipo de navegador, que reciben los servicios que hacen funcionar la app.

No pedimos datos personales sensibles ni datos bancarios.

## Cómo usamos tu ubicación
- Para mostrarte en el mapa y calcular qué tienes cerca.
- Para trazar el camino a un lugar. En ese momento se envía tu punto de partida al servicio de mapas.
- Para confirmar que estás en el lugar cuando registras una visita. Guardamos a cuántos metros estabas, no tus coordenadas ni tu recorrido.

Puedes quitar el permiso de ubicación en tu teléfono cuando quieras. El mapa seguirá funcionando, pero no podrás registrar visitas ni trazar rutas.

## Para qué usamos tus datos
Los necesitamos para darte el servicio:
- Crear tu cuenta, iniciar sesión y recuperar tu contraseña.
- Registrar tus visitas y calcular tu avance en retos y pasaportes.
- Entregar promociones y recompensas, y evitar que se usen dos veces.
- Activar y controlar tu Premium.
- Cuidar la seguridad de la app y atender tus dudas.

También revisamos cuántas visitas recibe cada lugar para mejorar los recorridos y la relación con los establecimientos aliados. Si no quieres que tus datos se usen para esto, avísanos al correo de contacto; no afecta tu cuenta.

[PENDIENTE: confirmar si se enviarán promociones por correo, teléfono o WhatsApp. Si es así, se debe agregar aquí y pedir permiso.]

## Con quién se comparten
Usamos proveedores que tratan datos por encargo nuestro y solo para que la app funcione: Supabase (cuentas y base de datos), Mapbox (mapas y rutas) y Vercel (publicación de la app). Sus servidores pueden estar fuera de México.

No transferimos tus datos personales a otras personas o empresas, salvo cuando la ley lo permita o lo exija. [PENDIENTE: confirmar que a los establecimientos aliados no se les entregan datos que identifiquen a las personas.]

## Cuánto tiempo los guardamos
Mientras tengas tu cuenta. Si pides eliminarla, borramos tus datos, salvo los que la ley nos obligue a conservar por un tiempo. Una visita registrada sin cuenta no lleva tu nombre y deja de estar disponible a los 7 días si no la recuperas.

## Tus derechos
Puedes pedir en cualquier momento, y sin costo:
- Acceso: saber qué datos tuyos tenemos.
- Rectificación: corregirlos.
- Cancelación: que los eliminemos.
- Oposición: que dejemos de usarlos para algo en particular.

También puedes retirar tu consentimiento o limitar el uso de tus datos.

Escribe a [PENDIENTE: correo de contacto] con tu nombre, un medio para responderte, una identificación, qué derecho quieres ejercer y de qué datos se trata. Para corregir un dato, incluye un documento que lo compruebe.

Te responderemos en un máximo de 20 días hábiles. Si procede, lo haremos efectivo en los 15 días hábiles siguientes. La ley permite ampliar cada plazo una sola vez cuando hay una razón.

Si crees que no atendimos bien tu solicitud, puedes acudir a la Secretaría Anticorrupción y Buen Gobierno.

## Lo que se guarda en tu navegador
La app guarda en tu teléfono lo necesario para funcionar: tu sesión, el plan que estás siguiendo, tu forma de moverte y los avisos que ya viste. Puedes borrarlo desde tu navegador.

## Menores de edad
Si eres menor de edad, crea tu cuenta con la autorización de tu madre, padre o tutor. Ellos pueden pedirnos que eliminemos la cuenta.

## Cambios a este aviso
Si cambiamos este aviso, publicaremos la nueva versión en esta misma página con su fecha. Si usamos tus datos para algo distinto, te pediremos permiso antes.$texto$),
('terminos', 'Términos y condiciones', $texto$## Qué es esta app
La app de BiCitas te ayuda a descubrir lugares de Morelia, trazar rutas a pie o en bici, registrar tus visitas y participar en retos, pasaportes y promociones. La ofrece [PENDIENTE: nombre completo o razón social del responsable].

Al crear una cuenta aceptas estos términos. El uso de tus datos se explica en el Aviso de privacidad.

## Tu cuenta
- Usa datos verdaderos y cuida tu contraseña.
- La cuenta es personal. No la prestes ni la vendas.
- Si eres menor de edad, necesitas la autorización de tu madre, padre o tutor.
- Puedes pedir que eliminemos tu cuenta en [PENDIENTE: correo de contacto].

## Visitas, sellos y retos
- Una visita cuenta cuando estás en el lugar y respondes su pregunta o canjeas una promoción.
- La app usa tu ubicación para confirmarlo. Si no das permiso, no se puede registrar.
- Se registra una visita por lugar cada 24 horas, y cada lugar da un solo sello por pasaporte.
- Los retos y pasaportes tienen fechas. Lo que hagas fuera de ellas no cuenta.
- Podemos anular visitas falsas o hechas con una ubicación alterada.

## Premium
- BiCitas activa el Premium. Dura 30 días desde que se activa.
- Al terminar, puedes reactivarlo en BiCitas. Tu avance se conserva.
- Juntar visitas puede servir para recibirlo, según las condiciones vigentes en BiCitas.
- [PENDIENTE: confirmar cómo se obtiene el Premium y si tiene costo.]

## Promociones y recompensas
- Las promociones las ofrecen los establecimientos aliados y pueden cambiar o terminar.
- Cada código y cada recompensa se usa una sola vez. No se cambian por dinero.
- [PENDIENTE: confirmar hasta cuándo se puede reclamar una recompensa ganada.]
- Si un establecimiento no respeta una promoción, avísanos.

## Rutas y seguridad
- Los tiempos, las distancias y las rutas son aproximados. Puede haber obras, cierres o calles que no sean adecuadas.
- Tú decides por dónde ir. Respeta el reglamento de tránsito, a los peatones y las señales.
- No mires el teléfono mientras te mueves. Detente en un lugar seguro para usar la app.
- La renta de bicicletas tiene sus propias condiciones, que BiCitas te informa al rentar.

## Uso correcto
No está permitido alterar la app, copiar su contenido para venderlo, usar cuentas de otras personas ni intentar obtener sellos, promociones o recompensas con engaños. Si pasa, podemos desactivar la cuenta.

## Disponibilidad
Trabajamos para que la app funcione bien, pero puede fallar o pausarse por mantenimiento. Los horarios y servicios de los lugares dependen de cada uno.

Nada en estos términos limita los derechos que te da la ley como consumidor.

## Cambios
Si cambiamos estos términos, publicaremos la nueva versión en esta página con su fecha.

## Ley aplicable y contacto
Se aplican las leyes de México. [PENDIENTE: confirmar los tribunales competentes, por ejemplo los de Morelia, Michoacán.]

Contacto: [PENDIENTE: correo y teléfono].$texto$);

commit;
