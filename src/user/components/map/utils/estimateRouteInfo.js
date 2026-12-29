// estimateRouteInfo.js
import { distanceInMeters } from "./geo";

// Las calles alargan el camino respecto a la línea recta
const FACTOR_CALLES = 1.3;
const VELOCIDAD_BICI_KMH = 14;

// Tiempo y distancia aproximados en bici, sin consultar a Mapbox
export const estimateRouteInfo = (start, end) => {
  if (!start || !end) return { minutes: null, km: null };

  const km = (distanceInMeters(start, end) * FACTOR_CALLES) / 1000;

  return {
    minutes: Math.max(1, Math.ceil((km / VELOCIDAD_BICI_KMH) * 60)),
    km: km.toFixed(1),
  };
};
