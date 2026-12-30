// src/user/utils/seenNotices.js
// Avisos que ya vio la persona en este navegador
import { toLocalDay } from "../../lib/fechas";

const NOVEDAD_KEY = "novedad_vista";
const CERCA_KEY = "avisos_cerca_cerrados";
const REACTIVAR_KEY = "aviso_reactivar_visto";

// La novedad se muestra una sola vez. Si se publica otra, vuelve a aparecer
export const isNovedadSeen = (id) =>
  localStorage.getItem(NOVEDAD_KEY) === String(id);

export const markNovedadSeen = (id) => localStorage.setItem(NOVEDAD_KEY, id);

// El aviso de Premium terminado sale una vez cada que se abre la app
export const isReactivationSeen = () =>
  sessionStorage.getItem(REACTIVAR_KEY) === "true";

export const markReactivationSeen = () =>
  sessionStorage.setItem(REACTIVAR_KEY, "true");

// Lugares cuyo aviso "Estás en..." ya se cerró hoy
export const getClosedNearbyIds = () => {
  try {
    const { dia, ids } = JSON.parse(localStorage.getItem(CERCA_KEY)) || {};
    return dia === toLocalDay() ? ids : [];
  } catch {
    return [];
  }
};

export const saveClosedNearbyIds = (ids) =>
  localStorage.setItem(CERCA_KEY, JSON.stringify({ dia: toLocalDay(), ids }));
