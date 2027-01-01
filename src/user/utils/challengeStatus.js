// src/user/utils/challengeStatus.js

// Si la próxima visita a un lugar cuenta para el reto y no para el pasaporte.
// Es la misma regla que aplica la base en reto_de_visita
export const countsForChallenge = (reto, idLugar) =>
  !!reto &&
  reto.unido &&
  !reto.completado &&
  reto.lugarIds.includes(idLugar) &&
  !reto.visitadosIds.includes(idLugar);
