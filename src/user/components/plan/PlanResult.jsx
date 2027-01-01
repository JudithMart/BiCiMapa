// src/user/components/plan/PlanResult.jsx
import { travelModes } from "../../../config/travelModes";
import { formatMinutes } from "../../../lib/tiempo";
import PlanActions from "./PlanActions";
import PlanStops from "./PlanStops";

// Recomendación: las paradas, el total aproximado y el botón para empezar
function PlanResult({
  result,
  isSurprise,
  startsAtBicitas,
  onSelectPlace,
  onStart,
  onShowAnother,
}) {
  const { stops, travelMode, totalMinutes, totalKm } = result;
  const { label: travelLabel, icon: TravelIcon } = travelModes[travelMode];

  if (stops.length === 0) {
    return (
      <p className="px-5 pb-4 text-sm text-gray-600">
        No encontramos lugares que alcancen en ese tiempo desde donde estás.
        Prueba con más tiempo o con otros intereses.
      </p>
    );
  }

  return (
    <div className="px-5">
      <p className="mb-3 px-4 py-2 rounded-xl bg-secundary text-sm text-texto">
        Unos {formatMinutes(totalMinutes)} en total · {totalKm} km{" "}
        {travelLabel.toLowerCase()}
        {startsAtBicitas && ", saliendo de BiCitas"}
      </p>

      <PlanStops
        stops={stops}
        travelMode={travelMode}
        onSelectPlace={onSelectPlace}
      />

      <PlanActions
        icon={<TravelIcon />}
        label={isSurprise ? "Llévame" : "Empezar plan"}
        onClick={onStart}
        secondary={[{ label: "Ver otra opción", onClick: onShowAnother }]}
      />
    </div>
  );
}

export default PlanResult;
