// src/user/components/map/NearbyPlaces.jsx
import { useMemo } from "react";
import TravelModeSelector from "../TravelModeSelector";
import PlacesSheet from "./PlacesSheet";
import { sortByDistance } from "./utils/sortByDistance";

const MAXIMO_LUGARES = 10;

// Lista "Cerca de ti" con el tiempo y la distancia aproximados, en bici o a pie
function NearbyPlaces({
  places,
  userLocation,
  travelMode,
  onTravelModeChange,
  onSelectPlace,
  onClose,
}) {
  const nearestPlaces = useMemo(
    () =>
      userLocation
        ? sortByDistance(places, userLocation, travelMode).slice(
            0,
            MAXIMO_LUGARES,
          )
        : [],
    [places, userLocation, travelMode],
  );

  return (
    <PlacesSheet
      title="Cerca de ti"
      subtitle="Tiempos aproximados"
      items={nearestPlaces}
      emptyMessage={
        userLocation
          ? "No hay lugares de este tipo."
          : "Activa la ubicación de tu teléfono para ver qué tienes cerca."
      }
      onSelectPlace={onSelectPlace}
      onClose={onClose}
    >
      {userLocation && (
        <div className="px-5 pb-2">
          <TravelModeSelector
            value={travelMode}
            onChange={onTravelModeChange}
          />
        </div>
      )}
    </PlacesSheet>
  );
}

export default NearbyPlaces;
