// src/user/components/Route/ExperienceRouteBar.jsx
import { ChevronRight } from "lucide-react";
import { MdOutlineDirections } from "react-icons/md";
import { getRouteSummary, getSortedStops } from "./routeDetails";

// Ruta de la experiencia elegida en los filtros, con sus paradas en orden.
// onOpen: abre su detalle; onStart: empieza a seguirla
function ExperienceRouteBar({ ruta, onOpen, onStart }) {
  return (
    <div className="fixed bottom-28 left-4 right-4 z-40 mx-auto max-w-[500px]">
      <div className="py-3 bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-white/70">
        <button
          type="button"
          onClick={onOpen}
          className="flex items-center gap-2 w-full px-4 text-left"
        >
          <span className="flex-1 min-w-0">
            <span className="block text-base text-texto font-semibold truncate">
              {ruta.nombre}
            </span>
            <span className="block text-xs text-gray-500 truncate">
              {getRouteSummary(ruta)}
            </span>
          </span>
          <ChevronRight className="w-5 h-5 shrink-0 text-gray-400" />
        </button>

        <ol className="flex gap-2 mt-2 px-4 overflow-x-auto scrollbar-hide">
          {getSortedStops(ruta).map(({ lugar }, index) => (
            <li
              key={lugar.id}
              className="flex items-center gap-1.5 shrink-0 pl-1 pr-3 py-1 rounded-full bg-secundary text-xs text-texto"
            >
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary text-white text-[11px] font-semibold">
                {index + 1}
              </span>
              {lugar.nombre}
            </li>
          ))}
        </ol>

        <div className="px-4 mt-3">
          <button
            type="button"
            onClick={onStart}
            className="flex items-center justify-center gap-2 w-full min-h-11 rounded-xl bg-primary text-white text-sm font-medium"
          >
            <MdOutlineDirections className="text-lg" />
            Iniciar ruta
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExperienceRouteBar;
