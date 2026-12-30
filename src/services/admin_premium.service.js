// src/services/admin_premium.service.js
import { supabase } from "../lib/supabase";

// Visitas necesarias para avisar que alguien ya puede ser Premium
export const getVisitasRequeridas = async () => {
  const { data, error } = await supabase
    .from("configuracion")
    .select("visitas_para_premium")
    .single();

  return { requeridas: data?.visitas_para_premium, error };
};

export const updateVisitasRequeridas = async (requeridas) => {
  return await supabase
    .from("configuracion")
    .update({ visitas_para_premium: requeridas })
    .eq("id", true)
    .select()
    .single();
};

// Visitas de cada usuario desde su último Premium: { idUsuario: total }
export const getVisitasParaPremium = async () => {
  const { data, error } = await supabase.rpc("visitas_para_premium");

  return {
    visitas: Object.fromEntries(
      (data || []).map(({ id_usuario, visitas }) => [id_usuario, visitas]),
    ),
    error,
  };
};
