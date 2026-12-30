// src/services/admin_experience.service.js
import { supabase } from "../lib/supabase";

// CRUD EXPERIENCIAS
export const getAllExperiences = async () => {
  const { data, error } = await supabase
    .from("experiencia")
    .select("*, lugar_experiencia(id_lugar, lugar(nombre))")
    .order("orden");

  return { data, error };
};

// Deja en la experiencia solo los lugares elegidos. Primero agrega y después
// quita, para que un error a la mitad no la deje sin lugares
const saveExperiencePlaces = async (idExperiencia, lugares) => {
  if (lugares.length) {
    const { error } = await supabase.from("lugar_experiencia").upsert(
      lugares.map((id_lugar) => ({
        id_experiencia: idExperiencia,
        id_lugar,
      })),
      { onConflict: "id_lugar,id_experiencia", ignoreDuplicates: true },
    );

    if (error) return { error };
  }

  let quitar = supabase
    .from("lugar_experiencia")
    .delete()
    .eq("id_experiencia", idExperiencia);

  if (lugares.length) {
    quitar = quitar.not("id_lugar", "in", `(${lugares.join(",")})`);
  }

  const { error } = await quitar;

  return { error };
};

export const createExperience = async (values, lugares) => {
  const { data, error } = await supabase
    .from("experiencia")
    .insert(values)
    .select()
    .single();

  if (error) return { error };

  return saveExperiencePlaces(data.id, lugares);
};

// Si no se envía "lugares", los lugares de la experiencia no cambian
export const updateExperience = async (id, values, lugares) => {
  const { error } = await supabase
    .from("experiencia")
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error || !lugares) return { error };

  return saveExperiencePlaces(id, lugares);
};

export const deleteExperience = async (id) => {
  const { error } = await supabase
    .from("experiencia")
    .delete()
    .eq("id", id)
    .select()
    .single();

  return { error };
};
