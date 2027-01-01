// src/user/components/map/hooks/useDestinationMarker.jsx
import { useEffect } from "react";
import mapboxgl from "mapbox-gl";
import { createRoot } from "react-dom/client";
import { MdOutlineElectricBike } from "react-icons/md";
import { BICITAS_COLOR } from "../utils/mapRoutes";

// Marca con una bici el lugar al que se dirige la persona, en lugar del ícono
// del lugar. place: { id, nombre, longitud, latitud }, o null sin ruta
// icon: otro ícono en vez de la bici, para cuando va a pie
export const useDestinationMarker = ({
  mapRef,
  mapReady,
  place,
  icon: Icon = MdOutlineElectricBike,
  onSelect,
}) => {
  const { id, nombre, longitud, latitud } = place ?? {};

  useEffect(() => {
    if (!mapRef.current || !mapReady || !id) return;

    const el = document.createElement("div");
    const root = createRoot(el);

    // Queda sobre los demás lugares si se elige un filtro
    el.style.zIndex = 2;

    root.render(
      <button
        type="button"
        onClick={() => onSelect(id)}
        aria-label={`Tu destino: ${nombre}`}
        className="relative flex items-center justify-center w-9 h-9 rounded-full text-white text-xl shadow-lg"
        style={{ backgroundColor: BICITAS_COLOR }}
      >
        <Icon />
        <span
          className="absolute top-full mt-1 px-2 py-0.5 rounded-full bg-white shadow-sm text-[11px] font-playfair whitespace-nowrap"
          style={{ color: BICITAS_COLOR }}
        >
          {nombre}
        </span>
      </button>,
    );

    const marker = new mapboxgl.Marker(el)
      .setLngLat([longitud, latitud])
      .addTo(mapRef.current);

    return () => {
      marker.remove();
      // No se puede desmontar en medio de un render de la app
      setTimeout(() => root.unmount(), 0);
    };
  }, [mapRef, mapReady, id, nombre, longitud, latitud, Icon, onSelect]);
};
