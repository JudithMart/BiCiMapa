// src/config/planTypes.js
import { LuClock, LuGift, LuListChecks } from "react-icons/lu";

// Cómo funciona cada tipo de plan. El tipo se elige en el panel
export const planTypes = {
  guiado: {
    icon: LuListChecks,
    label: "Pregunta intereses y tiempo",
  },
  rato: {
    icon: LuClock,
    label: "Pregunta solo el tiempo",
  },
  sorpresa: {
    icon: LuGift,
    label: "Elige un lugar al azar",
  },
};

// Tiempos, en minutos, que el administrador puede ofrecer en un plan
export const PLAN_TIMES = [20, 30, 45, 60, 90, 120, 180, 240, 360, 480];
