-- Lugares donde se puede registrar la visita con una pregunta, para avisarle
-- a la persona cuando está cerca de uno. No muestra preguntas ni respuestas.
begin;

create function public.lugares_con_pregunta()
returns setof uuid
language sql
stable
security definer
set search_path to ''
as $$
  select p.id_lugar
  from public.pregunta_lugar p
  join public.lugar l on l.id = p.id_lugar
  where l.activo = true;
$$;

commit;
