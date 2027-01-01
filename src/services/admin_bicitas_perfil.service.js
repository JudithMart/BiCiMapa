// src/services/admin_bicitas_perfil.service.js
import { supabase } from "../lib/supabase";

export const updateBicitasPerfil = async (values) => {
  return await supabase
    .from("bicitas_perfil")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", true)
    .select()
    .single();
};
