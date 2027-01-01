// src/user/components/plan/ActivePlanSheet.jsx
import { travelModes } from "../../../config/travelModes";
import SheetOverlay from "../map/SheetOverlay";
import PlanActions from "./PlanActions";
import PlanStops from "./PlanStops";

// Plan en curso: las paradas, cuál sigue y cómo llegar a ella
function ActivePlanSheet({
  plan,
  stops,
  travelMode,
  onSelectPlace,
  onGoToStop,
  onSkip,
  onEnd,
  onClose,
}) {
  const currentPlace = stops[plan.current].place;
  const { icon: TravelIcon } = travelModes[travelMode];
  const isLast = plan.current === stops.length - 1;

  return (
    <SheetOverlay
      title={plan.nombre}
      subtitle={`Parada ${plan.current + 1} de ${stops.length}`}
      onClose={onClose}
    >
      <div className="px-5">
        <PlanStops
          stops={stops}
          travelMode={travelMode}
          current={plan.current}
          onSelectPlace={onSelectPlace}
        />

        <PlanActions
          icon={<TravelIcon />}
          label={`Llévame a ${currentPlace.nombre}`}
          onClick={() => onGoToStop(currentPlace)}
          secondary={[
            ...(isLast ? [] : [{ label: "Pasar a la siguiente", onClick: onSkip }]),
            { label: "Cerrar plan", onClick: onEnd },
          ]}
        />
      </div>
    </SheetOverlay>
  );
}

export default ActivePlanSheet;
