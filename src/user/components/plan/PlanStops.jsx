// src/user/components/plan/PlanStops.jsx
import { LuCheck } from "react-icons/lu";
import { travelModes } from "../../../config/travelModes";
import { formatMinutes } from "../../../lib/tiempo";

// Paradas de un plan en orden. Al tocar una se abre su tarjeta.
// stops: [{ place, travelMinutes }], current: parada actual al seguir el plan.
// travelMode: cómo se mueve la persona, ver travelModes
function PlanStops({ stops, travelMode, current = -1, onSelectPlace }) {
  const { icon: TravelIcon } = travelModes[travelMode];

  return (
    <ol>
      {stops.map(({ place, travelMinutes }, index) => {
        const isDone = index < current;
        const isCurrent = index === current;

        return (
          <li key={place.id} className="relative flex gap-3 pb-3 last:pb-0">
            {/* Línea que une las paradas */}
            {index < stops.length - 1 && (
              <span className="absolute left-[15px] top-[38px] -bottom-1.5 w-0.5 bg-[#F6B4B7]/50" />
            )}

            <span
              className={`flex items-center justify-center w-8 h-8 mt-1.5 rounded-full shrink-0 text-sm font-medium ${
                isCurrent ? "bg-primary text-white" : "bg-secundary text-texto"
              }`}
            >
              {isDone ? <LuCheck aria-label="Listo" /> : index + 1}
            </span>

            <button
              type="button"
              onClick={() => onSelectPlace(place)}
              className={`flex items-center gap-3 flex-1 min-w-0 min-h-11 text-left ${
                isDone ? "opacity-60" : ""
              }`}
            >
              <span className="flex-1 min-w-0">
                <span className="block text-base font-medium text-texto leading-snug">
                  {place.nombre}
                </span>
                {place.slogan && (
                  <span className="block text-sm text-texto/80 truncate">
                    {place.slogan}
                  </span>
                )}
                <span className="flex flex-wrap items-center gap-x-1.5 mt-0.5 text-xs text-gray-500">
                  {travelMinutes && (
                    <>
                      <TravelIcon className="shrink-0" />
                      <span>{formatMinutes(travelMinutes)}</span>
                      <span>·</span>
                    </>
                  )}
                  <span>Visita de {formatMinutes(place.minutos_visita)}</span>
                </span>
              </span>

              {place.imagen_url && (
                <img
                  src={place.imagen_url}
                  alt=""
                  className="w-14 h-14 rounded-xl object-cover shrink-0"
                />
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default PlanStops;
