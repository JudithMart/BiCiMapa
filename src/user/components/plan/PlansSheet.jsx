// src/user/components/plan/PlansSheet.jsx
import { ChevronLeft } from "lucide-react";
import SheetOverlay from "../map/SheetOverlay";
import PlanOptions from "./PlanOptions";
import PlanQuestions from "./PlanQuestions";
import PlanResult from "./PlanResult";

// Hoja "¿Qué te gustaría hacer?": elegir plan, responder y ver el resultado.
// planner: ver usePlanner
function PlansSheet({
  planner,
  startsAtBicitas,
  onSelectPlace,
  onStart,
  onClose,
}) {
  const { step, plan, result } = planner;

  if (step === "opciones") {
    return (
      <SheetOverlay title="¿Qué te gustaría hacer?" onClose={onClose}>
        <PlanOptions
          plans={planner.availablePlans}
          onSelect={planner.selectPlan}
          onExplore={onClose}
        />
      </SheetOverlay>
    );
  }

  return (
    <SheetOverlay key={step} title={plan.nombre} onClose={onClose}>
      <button
        type="button"
        onClick={planner.goBack}
        className="flex items-center gap-1 min-h-11 -mt-2 px-4 text-sm text-gray-500"
      >
        <ChevronLeft className="w-4 h-4" />
        Regresar
      </button>

      {step === "preguntas" ? (
        <PlanQuestions
          plan={plan}
          interests={planner.interests}
          answers={planner.answers}
          onChange={planner.setAnswers}
          onSubmit={planner.submitAnswers}
        />
      ) : (
        <PlanResult
          result={result}
          isSurprise={plan.tipo === "sorpresa"}
          startsAtBicitas={startsAtBicitas}
          onSelectPlace={onSelectPlace}
          onStart={() => onStart(plan, result.stops)}
          onShowAnother={planner.showAnother}
        />
      )}
    </SheetOverlay>
  );
}

export default PlansSheet;
