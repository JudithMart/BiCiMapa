// src/user/hooks/usePlaceQuestion.js
import { useEffect, useState } from "react";
import { getPreguntaLugar } from "../../services/visita.service";

// Pregunta para registrar la visita al lugar abierto. Es null si no tiene
export const usePlaceQuestion = (idLugar) => {
  const [question, setQuestion] = useState(null);

  useEffect(() => {
    if (!idLugar) return;

    let isCurrent = true;

    const fetchQuestion = async () => {
      const { pregunta, error } = await getPreguntaLugar(idLugar);

      if (error) console.error(error);
      // Se ignora si mientras tanto se abrió otro lugar
      if (isCurrent) setQuestion(pregunta ? { ...pregunta, idLugar } : null);
    };

    fetchQuestion();

    return () => {
      isCurrent = false;
    };
  }, [idLugar]);

  return question?.idLugar === idLugar ? question : null;
};
