// geo.js
const RADIO_TIERRA_METROS = 6371000;
const METROS_POR_GRADO = 111195;

const toRadians = (value) => (value * Math.PI) / 180;

// Distancia en metros entre dos coordenadas [longitud, latitud]
export const distanceInMeters = (origin, destination) => {
  const deltaLat = toRadians(destination[1] - origin[1]);
  const deltaLng = toRadians(destination[0] - origin[0]);
  const lat1 = toRadians(origin[1]);
  const lat2 = toRadians(destination[1]);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;

  return 2 * RADIO_TIERRA_METROS * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// Punto más cercano de un segmento a una coordenada.
// fraccion: posición dentro del segmento (0 = inicio, 1 = final)
// distancia: metros entre la coordenada y el segmento
export const projectOnSegment = (coords, inicio, fin) => {
  const escalaLng = METROS_POR_GRADO * Math.cos(toRadians(coords[1]));

  const inicioX = (inicio[0] - coords[0]) * escalaLng;
  const inicioY = (inicio[1] - coords[1]) * METROS_POR_GRADO;
  const deltaX = (fin[0] - inicio[0]) * escalaLng;
  const deltaY = (fin[1] - inicio[1]) * METROS_POR_GRADO;

  const largoCuadrado = deltaX ** 2 + deltaY ** 2;
  const fraccion = largoCuadrado
    ? Math.min(
        1,
        Math.max(0, -(inicioX * deltaX + inicioY * deltaY) / largoCuadrado),
      )
    : 0;

  return {
    fraccion,
    distancia: Math.hypot(
      inicioX + fraccion * deltaX,
      inicioY + fraccion * deltaY,
    ),
  };
};
