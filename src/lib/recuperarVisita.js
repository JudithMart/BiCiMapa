// src/lib/recuperarVisita.js
import { recuperarVisita } from "../services/visita.service";
import { showMessage } from "./dialogs";
import {
  getPendingVisitCode,
  isVisitCodeReviewed,
  markVisitCodeReviewed,
} from "./visitaPendiente";

const getResultMessage = ({
  success,
  message,
  lugar,
  sellos,
  recompensas,
  id_reto,
}) => {
  if (!success) return message;
  if (id_reto) return `¡Listo! Tu visita a ${lugar} cuenta para tu reto.`;
  if (sellos.length === 0) return `¡Listo! Guardamos tu visita a ${lugar}.`;

  const recompensa = recompensas.length
    ? ` También ganaste: ${recompensas.join(" y ")}.`
    : "";

  return `¡Listo! Tu sello de ${lugar} ya está en tu pasaporte.${recompensa}`;
};

const recoverVisit = async (user) => {
  // El código también viaja en el registro, por si la persona confirmó su
  // correo en otro navegador
  const codigo = getPendingVisitCode() ?? user.user_metadata?.visita_pendiente;

  if (!codigo || isVisitCodeReviewed(codigo)) return;

  const { data, error } = await recuperarVisita(codigo);

  // P0001: la base la rechazó con un mensaje para la persona. Con cualquier
  // otro error se intenta de nuevo la próxima vez
  if (error && error.code !== "P0001") {
    console.error(error);
    return;
  }

  markVisitCodeReviewed(codigo);

  if (error) showMessage(error.message);
  else if (data.encontrada) showMessage(getResultMessage(data));
};

let currentRecovery = null;

// Pasa a la cuenta la visita que se registró antes de iniciar sesión. La sesión
// puede actualizarse dos veces seguidas, pero la visita se pide una sola vez
export const recoverPendingVisit = (user) => {
  currentRecovery ??= recoverVisit(user).finally(() => {
    currentRecovery = null;
  });

  return currentRecovery;
};
