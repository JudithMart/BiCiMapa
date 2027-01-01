// estimateRouteInfo.js
import { travelModes } from "../../../../config/travelModes";
import { distanceInMeters } from "./geo";

// Las calles alargan el camino respecto a la línea recta
const FACTOR_CALLES = 1.3;

// Tiempo y distancia aproximados en bici o a pie, sin consultar a Mapbox
export const estimateRouteInfo = (start, end, travelMode) => {
  if (!start || !end) return { minutes: null, km: null };

  const km = (distanceInMeters(start, end) * FACTOR_CALLES) / 1000;

  return {
    minutes: Math.max(1, Math.ceil((km / travelModes[travelMode].velocidadKmh) * 60)),
    km: km.toFixed(1),
  };
};
