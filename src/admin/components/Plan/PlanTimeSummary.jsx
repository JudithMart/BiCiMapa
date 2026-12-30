// src/admin/components/Plan/PlanTimeSummary.jsx
import { allende } from "../../../config/bicitasLocation";
import { formatMinutes } from "../../../lib/tiempo";
import { MAXIMO_PARADAS, buildPlan } from "../../../user/utils/buildPlan";

const START = [allende.lng, allende.lat];

// Cuántos de los lugares elegidos caben en cada tiempo del plan. Usa el mismo
// cálculo que la app, saliendo de BiCitas y sin consultar a Mapbox
function PlanTimeSummary({ tipo, tiempos, lugares }) {
  // La app solo recomienda lugares activos y visibles en el mapa
  const available = lugares.filter(
    ({ activo, visible_mapa }) => activo && visible_mapa,
  );
  const hiddenCount = lugares.length - available.length;

  if (lugares.length === 0) {
    return (
      <p className="text-sm text-gray-600">
        Elige lugares para ver cuántos se pueden recorrer.
      </p>
    );
  }

  const full = buildPlan({
    places: available,
    interests: [],
    minutes: Infinity,
    start: START,
    maxStops: available.length,
  });

  return (
    <div className="p-4 rounded-xl bg-white text-sm text-texto">
      {tipo === "sorpresa" ? (
        <p>Recomienda un solo lugar al azar, sin pedir tiempo.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {[...tiempos]
            .sort((a, b) => a - b)
            .map((minutos) => {
              const { stops, totalMinutes } = buildPlan({
                places: available,
                interests: [],
                minutes: minutos,
                start: START,
              });

              return (
                <li key={minutos}>
                  <span className="font-semibold">
                    En {formatMinutes(minutos)}:
                  </span>{" "}
                  {stops.length === 0
                    ? "no alcanza para ninguno"
                    : `${stops.length} ${stops.length === 1 ? "lugar" : "lugares"}, unos ${formatMinutes(totalMinutes)}`}
                  {stops.length > 0 && (
                    <span className="block text-xs text-gray-600">
                      {stops.map(({ place }) => place.nombre).join(" → ")}
                    </span>
                  )}
                </li>
              );
            })}
        </ul>
      )}

      {tipo !== "sorpresa" && full.stops.length > 0 && (
        <p className="mt-3 pt-3 border-t border-gray-200">
          Recorrer todos ({full.stops.length}) tomaría unos{" "}
          {formatMinutes(full.totalMinutes)}.
        </p>
      )}

      {hiddenCount > 0 && (
        <p className="mt-2 text-primary">
          {hiddenCount === 1
            ? "1 lugar elegido no cuenta porque está inactivo o no es visible en el mapa."
            : `${hiddenCount} lugares elegidos no cuentan porque están inactivos o no son visibles en el mapa.`}
        </p>
      )}

      <p className="mt-2 text-xs text-gray-600">
        Suma el traslado en bici y el tiempo de visita, saliendo de BiCitas. Es
        aproximado y cambia según dónde esté la persona y qué le interese. Cada
        plan lleva máximo {MAXIMO_PARADAS} lugares.
      </p>
    </div>
  );
}

export default PlanTimeSummary;
