import { supabase } from "../lib/supabase";
import { getCurrentLocation } from "../lib/ubicacion";

// Lugares visitados por el usuario
export const getVisitedLugares = async (userId) => {
  return await supabase
    .from("visita")
    .select(
      `
      id_lugar,
      id_reto,
      fecha_visita,
      id_promocion,
      fecha_promocion,
      lugar (
        id,
        nombre,
        imagen_url
      )
    `,
    )
    .eq("id_usuario", userId)
    .eq("verificado", true);
};

// Cómo se puede registrar la visita a un lugar: { pregunta, opciones, tiene_qr },
// sin la respuesta. Es null si no tiene pregunta ni QR
export const getFormasDeVisita = async (idLugar) => {
  const { data, error } = await supabase
    .rpc("formas_de_visita", { p_id_lugar: idLugar })
    .maybeSingle();

  return { formas: data, error };
};

// Ids de los lugares donde se puede registrar la visita con una pregunta o su QR
export const getLugaresConRegistro = async () => {
  const { data, error } = await supabase.rpc("lugares_con_registro");

  return { ids: data || [], error };
};

// Agrega la ubicación y registra la visita con una función de la base, que es
// la que revisa la respuesta o el código y la distancia al lugar
const registrarVisita = async (funcion, datos) => {
  let ubicacion;

  try {
    ubicacion = await getCurrentLocation();
  } catch (error) {
    return { success: false, message: error.message };
  }

  const { data, error } = await supabase.rpc(funcion, {
    ...datos,
    p_latitud: ubicacion.latitud,
    p_longitud: ubicacion.longitud,
    p_precision: ubicacion.precision,
  });

  if (error) {
    console.error(error);
    return {
      success: false,
      // P0001: la base rechazó la visita con un mensaje para la persona
      message:
        error.code === "P0001"
          ? error.message
          : "No se pudo registrar la visita. Intenta de nuevo.",
    };
  }

  return data;
};

// Visita respondiendo la pregunta del lugar
export const registrarVisitaPregunta = ({ idLugar, respuesta }) =>
  registrarVisita("registrar_visita_pregunta", {
    p_id_lugar: idLugar,
    p_respuesta: respuesta,
  });

// Visita con el código del QR del lugar
export const registrarVisitaQR = ({ idLugar, token }) =>
  registrarVisita("registrar_visita_qr", {
    p_id_lugar: idLugar,
    p_token: token,
  });

// Visita de alguien sin cuenta, con la respuesta o con el código del QR.
// Devuelve el código para recuperarla después
export const registrarVisitaSinCuenta = ({ idLugar, respuesta, token }) =>
  registrarVisita("registrar_visita_sin_cuenta", {
    p_id_lugar: idLugar,
    p_respuesta: respuesta,
    p_token: token,
  });

// Pasa a la cuenta que inició sesión una visita registrada sin cuenta
export const recuperarVisita = async (codigo) => {
  return await supabase.rpc("recuperar_visita", { p_codigo: codigo });
};

// Visita canjeando una promoción con el código del lugar
export const registrarVisitaPromocion = ({ token, idPromocion }) =>
  registrarVisita("registrar_visita_promocion", {
    p_token: token,
    p_id_promocion: idPromocion,
  });
