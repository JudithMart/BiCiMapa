// src/user/utils/profileData.js
import { parseDbDate, toLocalDay } from "../../lib/fechas";
import { getVisitasDelReto } from "../../services/reto.service";

const FORMATO_FECHA = { day: "numeric", month: "long", year: "numeric" };

// "2026-12-31" o una fecha de la base, como "31 de diciembre de 2026"
export const formatDate = (fecha) => {
  const soloDia = /^\d{4}-\d{2}-\d{2}$/.test(fecha);

  return (
    soloDia ? new Date(`${fecha}T00:00:00`) : parseDbDate(fecha)
  ).toLocaleDateString("es-MX", FORMATO_FECHA);
};

// Une las visitas de un mismo lugar: total y fecha de la última
export const groupVisitsByPlace = (visitas) => {
  const lugares = new Map();

  visitas.forEach(({ lugar, fecha_visita }) => {
    if (!lugar) return;

    const guardado = lugares.get(lugar.id);

    lugares.set(lugar.id, {
      ...lugar,
      total: (guardado?.total || 0) + 1,
      ultimaVisita:
        guardado?.ultimaVisita > fecha_visita
          ? guardado.ultimaVisita
          : fecha_visita,
    });
  });

  return [...lugares.values()].sort((a, b) =>
    b.ultimaVisita.localeCompare(a.ultimaVisita),
  );
};

// Agrega a un reto el avance del usuario en cada uno de sus lugares
const addProgress = (reto, visitas) => {
  const visitasReto = getVisitasDelReto(visitas, reto);

  const lugares = reto.reto_lugares
    .filter(({ lugar }) => lugar)
    .map(({ lugar }) => ({
      ...lugar,
      fecha_visita: visitasReto.find(({ id_lugar }) => id_lugar === lugar.id)
        ?.fecha_visita,
    }));

  const visitados = lugares.filter(({ fecha_visita }) => fecha_visita).length;

  return {
    ...reto,
    lugares,
    requeridas: reto.visitas_requeridas,
    completadas: Math.min(visitados, reto.visitas_requeridas),
    completado: visitados >= reto.visitas_requeridas,
  };
};

// Separa los retos del usuario:
// - pendientes: siguen abiertos y le faltan lugares
// - cumplidos: reunió los lugares, aunque el reto ya haya terminado
// - terminados: participó, pero cerraron antes de completarlos
export const groupChallenges = (retos, visitas, unidosIds) => {
  const hoy = toLocalDay();
  const grupos = { pendientes: [], cumplidos: [], terminados: [] };

  retos
    .map((reto) => addProgress(reto, visitas))
    .forEach((reto) => {
      if (reto.completado) {
        grupos.cumplidos.push(reto);
      } else if (reto.activo && reto.fecha_fin >= hoy) {
        grupos.pendientes.push(reto);
      } else if (reto.completadas > 0 || unidosIds.includes(reto.id)) {
        grupos.terminados.push(reto);
      }
    });

  return grupos;
};
