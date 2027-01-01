// src/services/admin_experience.service.js
import { supabase } from "../lib/supabase";
import { savePlaceLinks } from "./admin_place_links.service";
import { getExperiencePlaces } from "./experiencia.service";

// CRUD EXPERIENCIAS
// lugar_experiencia trae las paradas de la ruta si la experiencia está ligada
export const getAllExperiences = async () => {
  const { data, error } = await supabase
    .from("experiencia")
    .select(
      `
      *,
      lugar_experiencia(id_lugar, lugar(nombre)),
      ruta(id, nombre, solo_premium, ruta_lugar(id_lugar, orden, lugar(nombre)))
    `,
    )
    .order("orden");

  return {
    data: data?.map((experiencia) => ({
      ...experiencia,
      lugar_experiencia: getExperiencePlaces(experiencia),
    })),
    error,
  };
};

const saveExperiencePlaces = (idExperiencia, lugares) =>
  savePlaceLinks("lugar_experiencia", "id_experiencia", idExperiencia, lugares);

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
