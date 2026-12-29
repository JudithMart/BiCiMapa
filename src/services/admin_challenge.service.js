//admin_challenge.service.js
import { supabase } from "../lib/supabase";

// CRUD RETOS
export const getAllChallenges = async () => {
  const { data, error } = await supabase
    .from("reto_mensual")
    .select(
      `
      *,
      reto_lugares(
        id_lugar,
        lugar(
          id,
          nombre
        )
      )
    `,
    )
    .order("created_at", { ascending: false });

  return { data, error };
};

// Deja en el reto solo los lugares elegidos. Primero agrega y después quita,
// para que un error a la mitad no deje el reto sin lugares
const saveChallengePlaces = async (idReto, lugares) => {
  if (lugares.length) {
    const rows = lugares.map((id_lugar) => ({
      id_reto: idReto,
      id_lugar,
    }));

    const { error } = await supabase.from("reto_lugares").upsert(rows, {
      onConflict: "id_reto,id_lugar",
      ignoreDuplicates: true,
    });

    if (error) return { error };
  }

  let quitar = supabase.from("reto_lugares").delete().eq("id_reto", idReto);

  if (lugares.length) {
    quitar = quitar.not("id_lugar", "in", `(${lugares.join(",")})`);
  }

  const { error } = await quitar;

  return { error };
};

// Si no se envía "lugares", los lugares del reto no cambian
export const updateChallenge = async (id, values, lugares) => {
  const { data, error } = await supabase
    .from("reto_mensual")
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error) return { data, error };

  if (!lugares) return { data, error };

  const { error: lugaresError } = await saveChallengePlaces(id, lugares);

  return { data, error: lugaresError };
};

export const deleteChallenge = async (id) => {
  const { data, error } = await supabase
    .from("reto_mensual")
    .delete()
    .eq("id", id)
    .select()
    .single();

  return { data, error };
};

export const createChallenge = async (values, lugares = []) => {
  const { data, error } = await supabase
    .from("reto_mensual")
    .insert(values)
    .select()
    .single();

  if (error) return { data, error };

  const { error: lugaresError } = await saveChallengePlaces(data.id, lugares);

  return { data, error: lugaresError };
};
