// src/services/admin_place_types.service.js
import { supabase } from "../lib/supabase";

export const getPlaceTypes = async () => {
  const { data, error } = await supabase.from("tipo").select("*").order("id");

  return { data, error };
};

export const updateTypeVisitMinutes = async (id, minutos_visita) => {
  const { error } = await supabase
    .from("tipo")
    .update({ minutos_visita })
    .eq("id", id)
    .select()
    .single();

  return { error };
};
