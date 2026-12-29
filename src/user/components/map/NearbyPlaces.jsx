// src/user/components/map/NearbyPlaces.jsx
import { useMemo } from "react";
import { MdClose } from "react-icons/md";
import PlaceListItem from "./PlaceListItem";
import SwipeSheet from "../../../shared/components/SwipeSheet";
import { distanceInMeters } from "./utils/geo";
import { estimateRouteInfo } from "./utils/estimateRouteInfo";

const MAXIMO_LUGARES = 10;

// Ordena los lugares del más cercano al más lejano, sin consultar a Mapbox
const getNearestPlaces = (places, userLocation) =>
  places
    .map((place) => {
      const coords = [place.longitud, place.latitud];

      return {
        place,
        distancia: distanceInMeters(userLocation, coords),
        ...estimateRouteInfo(userLocation, coords),
      };
    })
    .sort((a, b) => a.distancia - b.distancia)
    .slice(0, MAXIMO_LUGARES);

// Lista "Cerca de ti" con el tiempo y la distancia aproximados en bici
function NearbyPlaces({ places, userLocation, onSelectPlace, onClose }) {
  const nearestPlaces = useMemo(
    () => (userLocation ? getNearestPlaces(places, userLocation) : []),
    [places, userLocation],
  );

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0 bg-black/10" />

      <div className="absolute inset-x-0 bottom-0 flex justify-center px-3 pb-28 pt-4 animate-slide-up">
        <div
          className="w-full max-w-[650px]"
          onClick={(e) => e.stopPropagation()}
        >
          <SwipeSheet
            onClose={onClose}
            className="max-h-[60dvh] overflow-hidden bg-white shadow-xl border border-white/70"
          >
            <div className="flex items-start justify-between px-5 pt-1 pb-3">
              <div>
                <p className="text-texto font-semibold text-xl">Cerca de ti</p>
                <p className="text-gray-400 text-xs mt-1 tracking-wide">
                  Tiempos aproximados en bici
                </p>
              </div>

              <button
                onClick={onClose}
                className="flex items-center justify-center w-8 h-8 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="Cerrar"
              >
                <MdClose size={16} />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain pb-2">
              {nearestPlaces.map(({ place, minutes, km }) => (
                <PlaceListItem
                  key={place.id}
                  place={place}
                  detail={`${minutes} min | ${km} km`}
                  onClick={() => onSelectPlace(place)}
                />
              ))}

              {nearestPlaces.length === 0 && (
                <p className="px-5 pb-4 text-sm text-gray-500">
                  {userLocation
                    ? "No hay lugares de este tipo."
                    : "Activa la ubicación de tu teléfono para ver qué tienes cerca."}
                </p>
              )}
            </div>
          </SwipeSheet>
        </div>
      </div>
    </div>
  );
}

export default NearbyPlaces;
