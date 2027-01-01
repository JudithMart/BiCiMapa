// src/user/components/Route/RouteCard.jsx
import { TbLock } from "react-icons/tb";
import { getRouteImage, getRouteSummary } from "./routeDetails";

// Ruta dentro de la lista que se desliza de lado en la tarjeta de BiCitas
function RouteCard({ ruta, isSelected, isActive, onClick }) {
  const isFeatured = !!ruta.id_experiencia;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`snap-start shrink-0 flex flex-col w-44 overflow-hidden rounded-2xl bg-white text-left border-2 transition-colors duration-300 ${
        isSelected ? "border-primary" : "border-[#F6B4B7]/60"
      }`}
    >
      <span className="relative block w-full">
        <img
          src={getRouteImage(ruta)}
          alt=""
          className={`w-full h-20 object-cover ${ruta.bloqueada ? "opacity-60" : ""}`}
        />
        {(isActive || isFeatured) && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/95 text-primary text-[11px] font-medium">
            {isActive ? "En curso" : "Destacada"}
          </span>
        )}
        {ruta.bloqueada && (
          <span className="absolute top-2 right-2 flex items-center justify-center w-7 h-7 rounded-full bg-white/95 text-primary">
            <TbLock />
          </span>
        )}
      </span>

      <span className="block px-3 py-2">
        <span className="block text-sm font-medium text-texto leading-snug line-clamp-2">
          {ruta.nombre}
        </span>
        <span className="block mt-0.5 text-xs text-gray-500 leading-snug">
          {getRouteSummary(ruta)}
        </span>
        {ruta.bloqueada && (
          <span className="block mt-0.5 text-xs font-medium text-primary">
            Solo Premium
          </span>
        )}
      </span>
    </button>
  );
}

export default RouteCard;
