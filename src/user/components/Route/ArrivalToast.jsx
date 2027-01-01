// src/user/components/Route/ArrivalToast.jsx
import { useEffect } from "react";
import { IoClose } from "react-icons/io5";
import { MdCheckCircle } from "react-icons/md";

const DURACION_MS = 4000;

// Aviso de llegada a un lugar o a una parada de la ruta.
// isNearby: la persona abrió la app estando ahí, sin seguir una ruta
// isPlanFinished: era la última parada del plan que seguía
// onRegisterVisit: si el lugar tiene pregunta o QR, el aviso no se cierra solo y
// muestra el botón para registrar la visita
function ArrivalToast({
  arrivedPlace,
  isNearby,
  nextPlaceName,
  isPlanFinished,
  onRegisterVisit,
  onDone,
}) {
  const canRegister = !!onRegisterVisit;

  useEffect(() => {
    if (!arrivedPlace || canRegister) return;

    const timer = setTimeout(onDone, DURACION_MS);

    return () => clearTimeout(timer);
  }, [arrivedPlace, canRegister, onDone]);

  if (!arrivedPlace) return null;

  const message = isNearby ? (
    `Estás en ${arrivedPlace.nombre}. ¿Registras tu visita?`
  ) : (
    <>
      ¡Llegaste a {arrivedPlace.nombre}!
      {nextPlaceName && ` Siguiente: ${nextPlaceName}`}
      {isPlanFinished && " Completaste tu plan."}
    </>
  );

  if (canRegister) {
    return (
      <div className="fixed top-44 left-4 right-4 z-50 flex justify-center animate-slide-up">
        <div
          role="status"
          className="w-full max-w-[420px] bg-[#B57A86] text-white rounded-3xl pl-5 pr-2 pt-2 pb-4 shadow-xl"
        >
          <div className="flex items-center gap-2">
            <MdCheckCircle size={20} className="shrink-0" />
            <p className="flex-1 min-w-0 text-sm font-medium">{message}</p>
            <button
              type="button"
              onClick={onDone}
              aria-label="Cerrar aviso"
              className="flex items-center justify-center w-11 h-11 shrink-0"
            >
              <IoClose size={20} />
            </button>
          </div>
          <button
            type="button"
            onClick={onRegisterVisit}
            className="block w-[calc(100%-0.75rem)] min-h-11 mt-1 px-4 py-2 rounded-full bg-white text-primary text-sm font-medium"
          >
            Registrar mi visita
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-44 left-4 right-4 z-50 flex justify-center animate-slide-up">
      <div
        role="status"
        className="flex items-center gap-2 bg-[#B57A86] text-white rounded-full px-5 py-3 shadow-xl max-w-[420px]"
      >
        <MdCheckCircle size={20} className="shrink-0" />
        <p className="text-sm font-medium truncate">{message}</p>
      </div>
    </div>
  );
}

export default ArrivalToast;
