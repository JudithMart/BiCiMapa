// src/lib/visitaPendiente.js
// Visita que se registró sin cuenta, en espera de que la persona cree la suya

const PENDIENTE_KEY = "visita_pendiente";
const REVISADA_KEY = "visita_pendiente_revisada";
// La base la borra después de este tiempo
const DIAS_VIGENTE = 7;

// Código para recuperar la visita. Es null si no hay una o ya venció
export const getPendingVisitCode = () => {
  try {
    const { codigo, fecha } =
      JSON.parse(localStorage.getItem(PENDIENTE_KEY)) || {};
    const isCurrent = Date.now() - fecha < DIAS_VIGENTE * 24 * 60 * 60 * 1000;

    return isCurrent ? codigo : null;
  } catch {
    return null;
  }
};

export const savePendingVisitCode = (codigo) =>
  localStorage.setItem(
    PENDIENTE_KEY,
    JSON.stringify({ codigo, fecha: Date.now() }),
  );

// Un código ya revisado no se vuelve a consultar
export const isVisitCodeReviewed = (codigo) =>
  localStorage.getItem(REVISADA_KEY) === codigo;

export const markVisitCodeReviewed = (codigo) => {
  localStorage.removeItem(PENDIENTE_KEY);
  localStorage.setItem(REVISADA_KEY, codigo);
};
