-- Solo lectura: muestra detalles de la estructura, sin datos de usuarios.
-- Sirve para confirmar que la base local es igual a la de producción.

select 'enum' as tipo, t.typname::text as nombre,
       string_agg(e.enumlabel, ', ' order by e.enumsortorder) as detalle
from pg_type t
join pg_enum e on e.enumtypid = t.oid
join pg_namespace n on n.oid = t.typnamespace
where n.nspname = 'public'
group by t.typname

union all
select 'restriccion', conrelid::regclass::text || '.' || conname, pg_get_constraintdef(oid)
from pg_constraint
where connamespace = 'public'::regnamespace and contype in ('f', 'u', 'c')

union all
select 'indice', indexname::text, indexdef
from pg_indexes
where schemaname = 'public'

union all
select 'trigger', tgname::text, pg_get_triggerdef(oid)
from pg_trigger
where not tgisinternal and tgrelid in ('auth.users'::regclass, 'public.usuario'::regclass, 'public.visita'::regclass)

union all
select 'permiso imagenes', policyname::text,
       concat_ws(' | ', cmd, 'using: ' || qual, 'check: ' || with_check)
from pg_policies
where schemaname = 'storage'

order by 1, 2;
