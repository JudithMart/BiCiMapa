// sortByDistance.js
import { distanceInMeters } from "./geo";
import { estimateRouteInfo } from "./estimateRouteInfo";

// Ordena los lugares del más cercano al más lejano, sin consultar a Mapbox.
// Devuelve [{ place, minutes, km }]; sin ubicación conserva el orden
export const sortByDistance = (places, userLocation, travelMode) => {
  const items = places.map((place) => {
    const coords = [place.longitud, place.latitud];

    return {
      place,
      distancia: userLocation ? distanceInMeters(userLocation, coords) : 0,
      ...estimateRouteInfo(userLocation, coords, travelMode),
    };
  });

  return items.sort((a, b) => a.distancia - b.distancia);
};
