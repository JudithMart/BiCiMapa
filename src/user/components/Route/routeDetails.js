// src/user/components/Route/routeDetails.js

const FOTO_SIN_IMAGEN = "/Tipos/sinTipo/lugarMorelia.jpg";

// Tiempo, distancia y paradas en un renglón: "2 h · 6.5 km · 11 paradas"
export const getRouteSummary = ({
  tiempo_estimado,
  distancia_km,
  ruta_lugar = [],
}) =>
  [
    tiempo_estimado,
    distancia_km && `${distancia_km} km`,
    ruta_lugar.length > 0 &&
      `${ruta_lugar.length} ${ruta_lugar.length === 1 ? "parada" : "paradas"}`,
  ]
    .filter(Boolean)
    .join(" · ");

// Foto de la ruta o, si no tiene, la de su primera parada con foto
export const getRouteImage = ({ imagen_url, ruta_lugar = [] }) =>
  imagen_url ||
  ruta_lugar.find(({ lugar }) => lugar?.imagen_url)?.lugar.imagen_url ||
  FOTO_SIN_IMAGEN;

// Paradas en el orden en que se recorren
export const getSortedStops = ({ ruta_lugar = [] }) =>
  [...ruta_lugar].sort((a, b) => a.orden - b.orden);
