// src/services/admin_plan.service.js
import { supabase } from "../lib/supabase";
import { savePlaceLinks } from "./admin_place_links.service";

// CRUD PLANES
export const getAllPlans = async () => {
  const { data, error } = await supabase
    .from("plan")
    .select("*, plan_lugar(id_lugar, lugar(nombre))")
    .order("orden");

  return { data, error };
};

const savePlanPlaces = (idPlan, lugares) =>
  savePlaceLinks("plan_lugar", "id_plan", idPlan, lugares);

export const createPlan = async (values, lugares) => {
  const { data, error } = await supabase
    .from("plan")
    .insert(values)
    .select()
    .single();

  if (error) return { error };

  return savePlanPlaces(data.id, lugares);
};

// Si no se envía "lugares", los lugares del plan no cambian
export const updatePlan = async (id, values, lugares) => {
  const { error } = await supabase
    .from("plan")
    .update(values)
    .eq("id", id)
    .select()
    .single();

  if (error || !lugares) return { error };

  return savePlanPlaces(id, lugares);
};

export const deletePlan = async (id) => {
  const { error } = await supabase
    .from("plan")
    .delete()
    .eq("id", id)
    .select()
    .single();

  return { error };
};
