// src/user/components/map/NearbyPlaces.jsx
import { useMemo } from "react";
import PlacesSheet from "./PlacesSheet";
import { sortByDistance } from "./utils/sortByDistance";

const MAXIMO_LUGARES = 10;

// Lista "Cerca de ti" con el tiempo y la distancia aproximados en bici
function NearbyPlaces({ places, userLocation, onSelectPlace, onClose }) {
  const nearestPlaces = useMemo(
    () =>
      userLocation
        ? sortByDistance(places, userLocation).slice(0, MAXIMO_LUGARES)
        : [],
    [places, userLocation],
  );

  return (
    <PlacesSheet
      title="Cerca de ti"
      subtitle="Tiempos aproximados en bici"
      items={nearestPlaces}
      emptyMessage={
        userLocation
          ? "No hay lugares de este tipo."
          : "Activa la ubicación de tu teléfono para ver qué tienes cerca."
      }
      onSelectPlace={onSelectPlace}
      onClose={onClose}
    />
  );
}

export default NearbyPlaces;
