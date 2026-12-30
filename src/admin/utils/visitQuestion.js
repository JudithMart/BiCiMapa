// src/admin/utils/visitQuestion.js

const TOTAL_OPCIONES = 4;

// Convierte la pregunta guardada de un lugar a los campos del formulario
export const toVisitForm = (guardada) => {
  const opciones = guardada?.opciones || [];

  return {
    pregunta: guardada?.pregunta || "",
    opciones: Array.from(
      { length: TOTAL_OPCIONES },
      (_, index) => opciones[index] || "",
    ),
    correcta: guardada ? opciones.indexOf(guardada.respuesta) : 0,
  };
};

// Revisa los campos y prepara la pregunta para guardarla.
// Sin pregunta escrita devuelve null, y con datos incompletos lanza un error
export const toSavedQuestion = ({ pregunta, opciones, correcta }) => {
  if (!pregunta.trim()) return null;

  const respuesta = opciones[correcta]?.trim();
  const escritas = opciones.map((opcion) => opcion.trim()).filter(Boolean);

  if (escritas.length < 2) {
    throw new Error("Escribe al menos 2 respuestas para la pregunta.");
  }

  if (new Set(escritas).size !== escritas.length) {
    throw new Error("Hay respuestas repetidas en la pregunta.");
  }

  if (!respuesta) {
    throw new Error("Marca cuál es la respuesta correcta.");
  }

  return { pregunta: pregunta.trim(), opciones: escritas, respuesta };
};
