// src/user/components/plan/PlanResult.jsx
import { MdDirectionsBike } from "react-icons/md";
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
  const { stops, totalMinutes, totalKm } = result;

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
      <p className="mb-3 px-4 py-2 rounded-xl bg-[#F3D9A7]/40 text-sm text-texto">
        Unos {formatMinutes(totalMinutes)} en total · {totalKm} km en bici
        {startsAtBicitas && ", saliendo de BiCitas"}
      </p>

      <PlanStops stops={stops} onSelectPlace={onSelectPlace} />

      <PlanActions
        icon={<MdDirectionsBike />}
        label={isSurprise ? "Llévame" : "Empezar plan"}
        onClick={onStart}
        secondary={[{ label: "Ver otra opción", onClick: onShowAnother }]}
      />
    </div>
  );
}

export default PlanResult;
