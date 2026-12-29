import { supabase } from '../lib/supabase';
import { toLocalDay } from "../lib/fechas";

// Obtener el reto activo más reciente que ya comenzó
export const getRetoActivo = async () => {
  return await supabase
    .from("reto_mensual")
    .select("*")
    .eq("activo", true)
    .lte("fecha_inicio", toLocalDay())
    .order("fecha_inicio", { ascending: false })
    .limit(1)
    .maybeSingle();

};

// Lugares del reto
export const getRetoLugares = async (idReto) => {
  return await supabase
    .from("reto_lugares")
    .select(`
      id_lugar,
      lugar (
        id,
        nombre,
        imagen_url
      )
    `)
    .eq("id_reto", idReto);
};

