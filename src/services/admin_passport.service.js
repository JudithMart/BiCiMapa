// src/services/admin_passport.service.js
import { supabase } from "../lib/supabase";
import { getAllRows } from "../lib/getAllRows";
import { isPremiumActive } from "./user_premium.service";

// CRUD PASAPORTES
export const getAllPassports = async () => {
  return await supabase
    .from("pasaporte")
    .select(
      "*, coleccion(*, coleccion_lugar(id_lugar)), logro(*), usuario_sello(count)",
    )
    .order("orden")
    .order("orden", { referencedTable: "coleccion" })
    .order("orden", { referencedTable: "logro" });
};

// Crea o actualiza un pasaporte con sus colecciones y logros en un solo paso
export const savePassport = async (pasaporte) => {
  const { error } = await supabase.rpc("guardar_pasaporte", {
    p_datos: pasaporte,
  });

  return { error };
};

export const togglePassport = async (id, activo) => {
  const { error } = await supabase
    .from("pasaporte")
    .update({ activo })
    .eq("id", id)
    .select()
    .single();

  return { error };
};

// La base no permite eliminar un pasaporte donde alguien ya ganó sellos
export const deletePassport = async (id) => {
  const { error } = await supabase
    .from("pasaporte")
    .delete()
    .eq("id", id)
    .select()
    .single();

  return { error };
};

// Recompensas ganadas que se entregan en BiCitas. puedeRecibirla: la persona
// tiene Premium activo
export const getEarnedRewards = async () => {
  const { data, error } = await getAllRows(() =>
    supabase
      .from("usuario_recompensa")
      .select(
        "*, usuario(nombre, email, es_premium, fecha_expiracion), pasaporte(nombre)",
      )
      .eq("se_entrega", true),
  );

  return {
    data: data?.map((item) => ({
      ...item,
      puedeRecibirla: isPremiumActive(
        item.usuario?.es_premium,
        item.usuario?.fecha_expiracion,
      ),
    })),
    error,
  };
};

// Todos los sellos ganados, con la persona que los ganó
export const getAllStamps = () =>
  getAllRows(
    () =>
      supabase
        .from("usuario_sello")
        .select(
          "id_usuario, id_pasaporte, id_lugar, fecha, usuario(nombre, email)",
        ),
    ["id_usuario", "id_pasaporte", "id_lugar"],
  );

// Marca una recompensa como entregada. Falla si ya se había entregado o si la
// persona no tiene Premium activo
export const deliverReward = async (id) => {
  const { data, error } = await supabase
    .from("usuario_recompensa")
    .update({ fecha_entregada: new Date().toISOString() })
    .eq("id", id)
    .is("fecha_entregada", null)
    .select("fecha_entregada")
    .single();

  return { data, error };
};
