// src/services/experiencia.service.js
import { supabase } from "../lib/supabase";

// Una experiencia ligada a una ruta muestra sus paradas, en orden, y su acceso
// depende solo de la ruta. Las demás usan su propia lista de lugares
export const getExperiencePlaces = ({ ruta, lugar_experiencia }) =>
  ruta
    ? [...ruta.ruta_lugar].sort((a, b) => a.orden - b.orden)
    : lugar_experiencia;

// Experiencias activas, cada una con los lugares que incluye (lugarIds)
export const getExperiencias = async () => {
  const { data, error } = await supabase
    .from("experiencia")
    .select(
      "*, lugar_experiencia(id_lugar), ruta(id, ruta_lugar(id_lugar, orden))",
    )
    .eq("activa", true)
    .order("orden");

  if (error) return { experiencias: [], error };

  const experiencias = data.map(({ lugar_experiencia, ...experiencia }) => ({
    ...experiencia,
    es_premium: experiencia.es_premium && !experiencia.ruta,
    lugarIds: getExperiencePlaces({ ...experiencia, lugar_experiencia }).map(
      (item) => item.id_lugar,
    ),
  }));

  return { experiencias, error: null };
};

// Agrega y quita experiencias de un lugar. Las que no se mencionan no cambian
export const updateLugarExperiencias = async (
  idLugar,
  { agregarIds, quitarIds },
) => {
  if (agregarIds.length > 0) {
    const { error } = await supabase.from("lugar_experiencia").upsert(
      agregarIds.map((idExperiencia) => ({
        id_lugar: idLugar,
        id_experiencia: idExperiencia,
      })),
      { onConflict: "id_lugar,id_experiencia", ignoreDuplicates: true },
    );

    if (error) return { error };
  }

  if (quitarIds.length === 0) return { error: null };

  const { error } = await supabase
    .from("lugar_experiencia")
    .delete()
    .eq("id_lugar", idLugar)
    .in("id_experiencia", quitarIds);

  return { error };
};
