// src/user/hooks/usePlanner.js
import { useEffect, useMemo, useState } from "react";
import { getPlanes } from "../../services/plan.service";
import { buildPlan, getPlanPlaces, pickSurprise } from "../utils/buildPlan";

const EMPTY_ANSWERS = { interestIds: [], minutes: null };

// Recomendaciones de "¿Qué te gustaría hacer?". Conserva las respuestas y el
// resultado aunque la persona cierre la hoja para ver un lugar.
// step: "opciones" | "preguntas" | "resultado"
export const usePlanner = ({
  places,
  experiencias,
  visitas,
  esPremium,
  start,
  travelMode,
}) => {
  const [planes, setPlanes] = useState([]);
  const [step, setStep] = useState("opciones");
  const [plan, setPlan] = useState(null);
  const [answers, setAnswers] = useState(EMPTY_ANSWERS);
  const [result, setResult] = useState(null);
  const [variant, setVariant] = useState(0);

  useEffect(() => {
    const fetchPlanes = async () => {
      const { planes, error } = await getPlanes();

      if (error) console.error(error);
      setPlanes(planes);
    };

    fetchPlanes();
  }, []);

  // Un plan aparece solo si tiene lugares que recomendar
  const availablePlans = useMemo(
    () =>
      planes
        .map((item) => ({
          ...item,
          places: getPlanPlaces(item, places, experiencias, esPremium),
        }))
        .filter((item) => item.places.length > 0),
    [planes, places, experiencias, esPremium],
  );

  // Experiencias que se pueden elegir como intereses en un plan
  const getInterests = (item) =>
    experiencias.filter(
      ({ lugarIds, es_premium }) =>
        (esPremium || !es_premium) &&
        item.places.some(({ id }) => lugarIds.includes(id)),
    );

  const recommend = (item, newAnswers, newVariant) => {
    const newResult =
      item.tipo === "sorpresa"
        ? pickSurprise({
            places: item.places,
            start,
            travelMode,
            visitedIds: (visitas || []).map(({ id_lugar }) => id_lugar),
            previousId: result?.stops[0]?.place.id,
          })
        : buildPlan({
            places: item.places,
            interests: getInterests(item).filter(({ id }) =>
              newAnswers.interestIds.includes(id),
            ),
            minutes: newAnswers.minutes,
            start,
            travelMode,
            variant: newVariant,
          });

    setVariant(newVariant);
    setResult(newResult);
    setStep("resultado");
  };

  const selectPlan = (item) => {
    setPlan(item);

    if (item.tipo === "sorpresa") {
      recommend(item, EMPTY_ANSWERS, 0);
      return;
    }

    // Al volver al mismo plan se conserva lo que ya respondió
    if (item.id !== plan?.id) setAnswers(EMPTY_ANSWERS);
    setStep("preguntas");
  };

  const goBack = () =>
    setStep(
      step === "resultado" && plan.tipo !== "sorpresa"
        ? "preguntas"
        : "opciones",
    );

  return {
    availablePlans,
    step,
    plan,
    interests: plan?.tipo === "guiado" ? getInterests(plan) : [],
    answers,
    setAnswers,
    result,
    selectPlan,
    submitAnswers: () => recommend(plan, answers, 0),
    showAnother: () => recommend(plan, answers, variant + 1),
    goBack,
    restart: () => setStep("opciones"),
  };
};
