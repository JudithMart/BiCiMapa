// src/user/utils/visitStatus.js
import { parseDbDate } from "../../lib/fechas";

const UN_DIA_MS = 24 * 60 * 60 * 1000;

const isRecent = (fecha) =>
  Date.now() - parseDbDate(fecha).getTime() < UN_DIA_MS;

export const isRecentVisit = ({ fecha_visita }) => isRecent(fecha_visita);

// Lo que la persona ya hizo en un lugar en las últimas 24 horas. Cada lugar
// acepta una visita y una promoción en ese tiempo.
// visitas: null mientras se cargan
export const getVisitStatus = (visitas, idLugar) => {
  const visitasLugar = (visitas || []).filter(
    ({ id_lugar }) => id_lugar === idLugar,
  );

  return {
    isVisited: visitasLugar.some(isRecentVisit),
    isRedeemed: visitasLugar.some(
      ({ id_promocion, fecha_promocion, fecha_visita }) =>
        id_promocion && isRecent(fecha_promocion ?? fecha_visita),
    ),
  };
};
