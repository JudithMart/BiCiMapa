// src/user/hooks/useVisitMethods.js
import { useEffect, useState } from "react";
import { getFormasDeVisita } from "../../services/visita.service";

// Cómo se registra la visita al lugar abierto, ver getFormasDeVisita. Es null si
// no tiene pregunta ni QR
export const useVisitMethods = (idLugar) => {
  const [methods, setMethods] = useState(null);

  useEffect(() => {
    if (!idLugar) return;

    let isCurrent = true;

    const fetchMethods = async () => {
      const { formas, error } = await getFormasDeVisita(idLugar);

      if (error) console.error(error);
      // Se ignora si mientras tanto se abrió otro lugar
      if (isCurrent) setMethods(formas ? { ...formas, idLugar } : null);
    };

    fetchMethods();

    return () => {
      isCurrent = false;
    };
  }, [idLugar]);

  return methods?.idLugar === idLugar ? methods : null;
};
