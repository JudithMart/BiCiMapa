// src/shared/hooks/useExperiencias.js
import { useEffect, useState } from "react";
import { getExperiencias } from "../../services/experiencia.service";

// Experiencias activas con sus lugares, ver getExperiencias
export const useExperiencias = () => {
  const [experiencias, setExperiencias] = useState([]);

  useEffect(() => {
    const fetchExperiencias = async () => {
      const { experiencias, error } = await getExperiencias();

      if (error) console.error(error);

      setExperiencias(experiencias);
    };

    fetchExperiencias();
  }, []);

  return experiencias;
};
