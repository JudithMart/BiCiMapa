// src/lib/tiempo.js

// Minutos en texto: 45 es "45 min", 120 es "2 h" y 90 es "1 h 30 min"
export const formatMinutes = (minutos) => {
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;

  if (!horas) return `${resto} min`;

  return resto ? `${horas} h ${resto} min` : `${horas} h`;
};
