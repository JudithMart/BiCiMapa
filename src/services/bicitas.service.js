// services/bicitas.service.js
import { supabase } from "../lib/supabase";

// La base no entrega las paradas de una ruta con candado a quien no es Premium
const hasAllStops = ({ ruta_lugar }) =>
  ruta_lugar.length > 0 && ruta_lugar.every(({ lugar }) => lugar);

// Rutas BICITAS activas, con sus paradas en orden. Primero las que también son
// una experiencia. bloqueada: la persona necesita Premium para hacerla
export const getRutas = async () => {
  const [{ data, error }, bloqueadas] = await Promise.all([
    supabase
      .from("ruta")
      .select(
        `
        id,
        nombre,
        descripcion,
        tiempo_estimado,
        distancia_km,
        imagen_url,
        id_experiencia,

        ruta_lugar(
          orden,
          lugar(
            id,
            nombre,
            imagen_url,
            latitud,
            longitud
          )
        )
      `,
      )
      .eq("activa", true)
      .order("id_experiencia", { nullsFirst: false })
      .order("nombre")
      .order("orden", { referencedTable: "ruta_lugar" }),
    supabase.rpc("rutas_bloqueadas"),
  ]);

  return {
    rutas: data?.map((ruta) => ({
      ...ruta,
      bloqueada: !!bloqueadas.data?.includes(ruta.id),
    })),
    error: error || bloqueadas.error,
  };
};

//Verificar si existe ruta
export const getUserRuta = async (id_ruta) => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("usuario_ruta_bicitas")
    .select("*")
    .eq("id_usuario", user.id)
    .eq("id_ruta", id_ruta)
    .eq("completada", false)
    .eq("activo", true)
    .order("fecha_inicio", {
      ascending: false,
    })
    .limit(1);

  return {
    data: data?.[0] || null,
    error,
  };
};

//Crear Ruta
export const createRuta = async (id_ruta) => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("usuario_ruta_bicitas")
    .insert({
      id_usuario: user.id,
      id_ruta,
      punto_actual: 1,
    })
    .select()
    .maybeSingle();

  return { data, error };
};

//  Iniciar ruta
export const startRuta = async (id_ruta) => {
  const { data, error } = await supabase
    .from("usuario_ruta_bicitas")
    .select("*")

    .eq("id_ruta", id_ruta)
    .eq("punto_actual", 1)
    .eq("id_usuario", supabase.auth.user().id)
    .eq("completada", false)
    .maybeSingle();
  return {
    ruta: data,
    error,
  };
};

// Obtener ruta activa
export const getActiveRuta = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("usuario_ruta_bicitas")
    .select(
      `
      id,
      punto_actual,
      completada,
      fecha_inicio,

      ruta:id_ruta(
        id,
        nombre,
        descripcion,
        tiempo_estimado,
        distancia_km,

        ruta_lugar(
          orden,
          lugar(
            id,
            nombre,
            latitud,
            longitud
          )
        )
      )

    `,
    )
    .eq("id_usuario", user.id)
    .eq("completada", false)
    .eq("activo", true)
    .maybeSingle();

  return { ruta: data?.ruta && hasAllStops(data.ruta) ? data : null, error };
};


//avanzar ruta
export const advanceRoute = async (idUsuarioRuta, siguientePunto) => {
  const { data, error } = await supabase
    .from("usuario_ruta_bicitas")
    .update({
      punto_actual: siguientePunto,
    })
    .eq("id", idUsuarioRuta)
    .select()
    .single();

  return { data, error };
};


export const finishRuta = async (idUsuarioRuta) => {
  const { data, error } = await supabase
    .from("usuario_ruta_bicitas")
    .update({
      completada: true,
      activo: false,
      fecha_fin:new Date().toISOString(),
    })
    .eq("id", idUsuarioRuta)
    .select()
    .single();

  return { data, error };
};

// Cancelar ruta activa (sin marcarla como completada)
export const cancelRuta = async (idUsuarioRuta) => {
  const { data, error } = await supabase
    .from("usuario_ruta_bicitas")
    .update({
      activo: false,
      fecha_fin: new Date().toISOString(),
    })
    .eq("id", idUsuarioRuta)
    .select()
    .single();

  return { data, error };
};