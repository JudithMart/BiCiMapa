// getNextPlace.js
import { distanceInMeters } from "./geo";

// Siguiente lugar sugerido: el que eligió el administrador o, si no hay,
// el más cercano que comparte una experiencia
export const getNextPlace = (place, places, experiencias) => {
  if (!place) return null;

  const elegido = places.find(({ id }) => id === place.id_siguiente_lugar);

  if (elegido) return elegido;

  const relacionadosIds = new Set(
    experiencias
      .filter(({ lugarIds }) => lugarIds.includes(place.id))
      .flatMap(({ lugarIds }) => lugarIds),
  );

  const getDistance = ({ longitud, latitud }) =>
    distanceInMeters([place.longitud, place.latitud], [longitud, latitud]);

  const [cercano] = places
    .filter(({ id }) => id !== place.id && relacionadosIds.has(id))
    .sort((a, b) => getDistance(a) - getDistance(b));

  return cercano || null;
};
