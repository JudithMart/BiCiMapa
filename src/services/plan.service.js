// src/services/plan.service.js
import { supabase } from "../lib/supabase";

// Planes activos, cada uno con los lugares que participan (lugarIds)
export const getPlanes = async () => {
  const { data, error } = await supabase
    .from("plan")
    .select("*, plan_lugar(id_lugar)")
    .eq("activo", true)
    .order("orden");

  if (error) return { planes: [], error };

  const planes = data.map(({ plan_lugar, ...plan }) => ({
    ...plan,
    lugarIds: plan_lugar.map((item) => item.id_lugar),
  }));

  return { planes, error: null };
};
