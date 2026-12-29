# Base de datos local

Copia de la estructura de producción con datos inventados. Sirve para desarrollar y probar sin tocar la base que está en uso.

## Uso diario

1. Abrir Docker Desktop y esperar a que termine de iniciar.
2. `npm run bd:iniciar` enciende la base local.
3. `npm run dev:local` abre la app conectada a la base local.
4. `npm run bd:detener` la apaga y conserva los datos.

`npm run bd:reiniciar` borra los datos locales y vuelve a cargar los de prueba.

**Importante:** `npm run dev` sigue usando la configuración de `.env`, es decir, producción.

## Direcciones

| Qué | Dirección |
|---|---|
| Panel de la base (tablas y SQL) | http://127.0.0.1:54323 |
| Correos de prueba (no se envían) | http://127.0.0.1:54324 |

## Cuentas de prueba

Solo existen en la base local. La contraseña está al inicio de `seed.sql`.

| Correo | Tipo |
|---|---|
| admin@bicitas.test | Administrador |
| premium@bicitas.test | Premium |
| normal@bicitas.test | Normal |

## Archivos

- `migrations/`: tablas, funciones, triggers y permisos.
- `seed.sql`: datos inventados.
- `comparar_con_produccion.sql`: consulta de solo lectura para comparar la estructura.

No ejecutar `supabase link` ni `supabase db push`: conectan o modifican una base remota.
