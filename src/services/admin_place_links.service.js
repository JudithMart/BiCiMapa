// src/services/admin_place_links.service.js
import { supabase } from "../lib/supabase";

// Deja en una experiencia o en un plan solo los lugares elegidos. Primero
// agrega y después quita, para que un error a la mitad no lo deje sin lugares.
// tabla: la que une ambos; columna: la que guarda el id de la experiencia o plan
export const savePlaceLinks = async (tabla, columna, id, lugares) => {
  if (lugares.length) {
    const { error } = await supabase.from(tabla).upsert(
      lugares.map((id_lugar) => ({ [columna]: id, id_lugar })),
      { onConflict: `id_lugar,${columna}`, ignoreDuplicates: true },
    );

    if (error) return { error };
  }

  let quitar = supabase.from(tabla).delete().eq(columna, id);

  if (lugares.length) {
    quitar = quitar.not("id_lugar", "in", `(${lugares.join(",")})`);
  }

  const { error } = await quitar;

  return { error };
};
