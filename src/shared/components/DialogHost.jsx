// src/shared/components/DialogHost.jsx
import { useEffect, useRef, useSyncExternalStore } from "react";
import { getDialogs, subscribeToDialogs } from "../../lib/dialogs";

const BUTTON_CLASS = "flex-1 min-h-11 px-3 py-2 rounded-xl text-sm font-medium";

// Un aviso o una confirmación. Cerrarlo sin elegir equivale a cancelar
function AppDialog({ message, confirmLabel, cancelLabel, close }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="mensaje-aviso"
      onCancel={(e) => {
        e.preventDefault();
        close(false);
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) close(false);
      }}
      className="w-[calc(100%-3rem)] max-w-sm p-0 rounded-3xl bg-white shadow-xl font-playfair text-texto backdrop:bg-black/40"
    >
      <div className="px-5 pt-6 pb-5">
        <p
          id="mensaje-aviso"
          className="text-base text-center leading-snug break-words"
        >
          {message}
        </p>

        <div className="flex gap-3 mt-5">
          {cancelLabel && (
            <button
              type="button"
              onClick={() => close(false)}
              className={`${BUTTON_CLASS} bg-white border border-texto/30 text-texto`}
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => close(true)}
            className={`${BUTTON_CLASS} bg-primary text-white shadow-md`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}

// Muestra los avisos pendientes de toda la app, uno a la vez
function DialogHost() {
  const [dialog] = useSyncExternalStore(subscribeToDialogs, getDialogs);

  if (!dialog) return null;

  return <AppDialog key={dialog.id} {...dialog} />;
}

export default DialogHost;
