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

// Visitas que contaron para el reto. Las demás son del pasaporte: la base lo
// decide al registrarlas, con reto_de_visita
export const getVisitasDelReto = (visitas, reto) =>
  reto ? visitas.filter(({ id_reto }) => id_reto === reto.id) : [];

// Retos que ya comenzaron, con sus lugares, del más reciente al más antiguo
export const getRetosConLugares = async () => {
  return await supabase
    .from("reto_mensual")
    .select("*, reto_lugares(id_lugar, lugar(id, nombre, imagen_url))")
    .lte("fecha_inicio", toLocalDay())
    .order("fecha_inicio", { ascending: false });
};

// Ids de los retos a los que se unió el usuario
export const getRetosUnidos = async (idUsuario) => {
  const { data, error } = await supabase
    .from("usuario_reto")
    .select("id_reto")
    .eq("id_usuario", idUsuario)
    .not("fecha_union", "is", null);

  return { ids: (data || []).map(({ id_reto }) => id_reto), error };
};

// Indica si el usuario ya se unió al reto
export const getUnionReto = async (idUsuario, idReto) => {
  const { data, error } = await supabase
    .from("usuario_reto")
    .select("fecha_union")
    .eq("id_usuario", idUsuario)
    .eq("id_reto", idReto)
    .maybeSingle();

  return { unido: !!data?.fecha_union, error };
};

// Une al reto a la persona que inició sesión
export const unirseAReto = async (idReto) => {
  return await supabase.rpc("unirse_a_reto", { p_id_reto: idReto });
};
