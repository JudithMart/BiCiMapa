// src/services/pasaporte.service.js
import { supabase } from "../lib/supabase";

// Pasaportes con sus colecciones, lugares y logros. Incluye los inactivos,
// porque quien ya ganó sellos en uno lo sigue viendo
export const getPasaportes = async () => {
  return await supabase
    .from("pasaporte")
    .select(
      `
      *,
      coleccion (
        *,
        experiencia (slug, nombre),
        coleccion_lugar (
          id_lugar,
          lugar (id, nombre, slug, imagen_url, activo, visible_mapa)
        )
      ),
      logro (*)
    `,
    )
    .order("orden")
    .order("orden", { referencedTable: "coleccion" })
    .order("orden", { referencedTable: "logro" });
};

// Sellos y recompensas que ya ganó el usuario
export const getAvancePasaportes = async (idUsuario) => {
  const [sellos, recompensas] = await Promise.all([
    supabase
      .from("usuario_sello")
      .select("id_pasaporte, id_lugar, fecha")
      .eq("id_usuario", idUsuario),
    supabase
      .from("usuario_recompensa")
      .select("*")
      .eq("id_usuario", idUsuario)
      .order("fecha_ganada", { ascending: false }),
  ]);

  return {
    sellos: sellos.data || [],
    recompensas: recompensas.data || [],
    error: sellos.error || recompensas.error,
  };
};
