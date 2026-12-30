// src/services/experiencia.service.js
import { supabase } from "../lib/supabase";

// Experiencias activas, cada una con los lugares que incluye (lugarIds)
export const getExperiencias = async () => {
  const { data, error } = await supabase
    .from("experiencia")
    .select("*, lugar_experiencia(id_lugar)")
    .eq("activa", true)
    .order("orden");

  if (error) return { experiencias: [], error };

  const experiencias = data.map(({ lugar_experiencia, ...experiencia }) => ({
    ...experiencia,
    lugarIds: lugar_experiencia.map((item) => item.id_lugar),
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
