// src/lib/visitTime.js

// Para lugares sin tipo
const MINUTOS_SIN_TIPO = 30;

// Minutos que dura la visita: los propios del lugar o, si no tiene, los de su tipo
export const getVisitMinutes = ({ minutos_visita, tipo }) =>
  minutos_visita ?? tipo?.minutos_visita ?? MINUTOS_SIN_TIPO;

// Convierte lo escrito en el panel. Vacío es null: usa el tiempo del tipo
export const parseVisitMinutes = (value) =>
  value === "" || value === null ? null : Number(value);

export const isValidVisitMinutes = (minutos) =>
  Number.isInteger(minutos) && minutos >= 5 && minutos <= 480;
