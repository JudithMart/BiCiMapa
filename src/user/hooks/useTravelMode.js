// src/user/hooks/useTravelMode.js
import { useCallback, useState } from "react";
import { DEFAULT_TRAVEL_MODE, travelModes } from "../../config/travelModes";

const STORAGE_KEY = "forma_de_moverse";

const getSavedMode = () => {
  const saved = localStorage.getItem(STORAGE_KEY);

  return travelModes[saved] ? saved : DEFAULT_TRAVEL_MODE;
};

// Cómo se mueve la persona: "bici" o "pie". Se recuerda en este navegador
export const useTravelMode = () => {
  const [travelMode, setTravelMode] = useState(getSavedMode);

  const changeTravelMode = useCallback((newMode) => {
    localStorage.setItem(STORAGE_KEY, newMode);
    setTravelMode(newMode);
  }, []);

  return [travelMode, changeTravelMode];
};
