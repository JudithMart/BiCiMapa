// src/services/bicitas_perfil.service.js
import { supabase } from "../lib/supabase";

// Contenido de la tarjeta de BiCitas. Lo vacío no se muestra
export const getBicitasPerfil = async () => {
  return await supabase.from("bicitas_perfil").select("*").single();
};
