// src/lib/dialogs.js

// Avisos y confirmaciones con el diseño de la app. Se usan en lugar de alert()
// y confirm(), que muestran una ventana del navegador. Los dibuja DialogHost
let dialogs = [];
const listeners = new Set();

const updateDialogs = (newDialogs) => {
  dialogs = newDialogs;
  listeners.forEach((listener) => listener());
};

export const getDialogs = () => dialogs;

export const subscribeToDialogs = (listener) => {
  listeners.add(listener);

  return () => listeners.delete(listener);
};

// Agrega el aviso a la fila. La promesa se resuelve cuando la persona responde
const openDialog = (options) =>
  new Promise((resolve) => {
    const dialog = {
      ...options,
      id: crypto.randomUUID?.() ?? String(Math.random()),
      close: (answer) => {
        updateDialogs(dialogs.filter((item) => item !== dialog));
        resolve(answer);
      },
    };

    updateDialogs([...dialogs, dialog]);
  });

// Muestra un mensaje con un solo botón
export const showMessage = (message) =>
  openDialog({ message, confirmLabel: "Entendido" });

// Pregunta antes de una acción. Devuelve true solo si la persona la confirma
export const askConfirmation = (
  message,
  { confirmLabel, cancelLabel = "Cancelar" },
) => openDialog({ message, confirmLabel, cancelLabel });
