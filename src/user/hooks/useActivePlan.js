// src/user/hooks/useActivePlan.js
import { useCallback, useEffect, useState } from "react";
import { toLocalDay } from "../../lib/fechas";

const STORAGE_KEY = "plan_en_curso";

// Recupera el plan si se empezó hoy; los de otros días se olvidan
const getSavedPlan = () => {
  try {
    const plan = JSON.parse(localStorage.getItem(STORAGE_KEY));

    return plan?.dia === toLocalDay() ? plan : null;
  } catch {
    return null;
  }
};

// Plan que la persona está siguiendo. Se guarda en el teléfono, así que
// continúa aunque se cierre la página: { nombre, stopIds, current, dia }
export const useActivePlan = () => {
  const [activePlan, setActivePlan] = useState(getSavedPlan);

  const isFinished =
    !!activePlan && activePlan.current >= activePlan.stopIds.length;

  useEffect(() => {
    if (activePlan && !isFinished) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(activePlan));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [activePlan, isFinished]);

  const startPlan = (nombre, stopIds) =>
    setActivePlan({ nombre, stopIds, current: 0, dia: toLocalDay() });

  // Pasa a la siguiente parada. Con un lugar, solo si es la parada actual
  const completeStop = useCallback((idLugar) => {
    setActivePlan((plan) => {
      if (!plan || (idLugar && plan.stopIds[plan.current] !== idLugar)) {
        return plan;
      }

      return { ...plan, current: plan.current + 1 };
    });
  }, []);

  const endPlan = () => setActivePlan(null);

  return { activePlan, isFinished, startPlan, completeStop, endPlan };
};
