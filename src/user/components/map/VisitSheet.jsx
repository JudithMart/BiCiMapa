// src/user/components/map/VisitSheet.jsx
import { useState } from "react";
import { LuCheck, LuMapPin } from "react-icons/lu";
import { registrarVisitaPregunta } from "../../../services/visita.service";
import ChallengeProgress from "../ChallengeProgress";
import SheetOverlay from "./SheetOverlay";

// Registro de una visita respondiendo la pregunta del lugar.
// reto: el reto del mes si el lugar participa, para mostrar el avance
function VisitSheet({
  place,
  question,
  reto,
  onRegistered,
  onOpenChallenge,
  onClose,
}) {
  const [answer, setAnswer] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);

  const handleSubmit = async () => {
    setIsSending(true);
    setErrorMessage("");

    const { success, message } = await registrarVisitaPregunta({
      idLugar: place.id,
      respuesta: answer,
    });

    if (success) {
      await onRegistered();
      setIsRegistered(true);
    } else {
      setErrorMessage(message);
    }

    setIsSending(false);
  };

  if (isRegistered) {
    return (
      <SheetOverlay title="¡Visita registrada!" onClose={onClose}>
        <div className="px-5 pb-4">
          <p className="flex items-center gap-3 px-4 py-3 rounded-xl bg-secundary text-primary text-sm">
            <LuCheck className="text-xl shrink-0" />
            Guardamos tu visita a {place.nombre}.
          </p>

          {reto && (
            <div className="mt-4">
              <p className="mb-2 text-base font-semibold text-texto">
                {reto.nombre}
              </p>
              <ChallengeProgress reto={reto} />
              <button
                type="button"
                onClick={onOpenChallenge}
                className="min-h-11 text-sm font-medium text-primary"
              >
                {reto.completado || reto.unido
                  ? "Ver mi reto"
                  : "Ver el reto y unirme"}
              </button>
            </div>
          )}
        </div>
      </SheetOverlay>
    );
  }

  return (
    <SheetOverlay
      title="Registrar mi visita"
      subtitle={place.nombre}
      onClose={onClose}
    >
      <div className="px-5 pb-4">
        <fieldset disabled={isSending}>
          <legend className="text-texto text-base leading-snug">
            {question.pregunta}
          </legend>

          <div className="flex flex-col gap-2 mt-3">
            {question.opciones.map((opcion) => (
              <label
                key={opcion}
                className={`flex items-center gap-3 min-h-11 px-4 py-2 rounded-xl border text-sm cursor-pointer ${
                  answer === opcion
                    ? "bg-secundary border-primary text-primary font-medium"
                    : "bg-white border-[#F6B4B7] text-gray-600"
                }`}
              >
                <input
                  type="radio"
                  name="respuesta"
                  value={opcion}
                  checked={answer === opcion}
                  onChange={() => {
                    setAnswer(opcion);
                    setErrorMessage("");
                  }}
                  className="accent-primary shrink-0"
                />
                {opcion}
              </label>
            ))}
          </div>
        </fieldset>

        {errorMessage && (
          <p role="alert" className="mt-3 text-sm text-red-500">
            {errorMessage}
          </p>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={!answer || isSending}
          className="w-full min-h-11 mt-4 px-4 py-2 rounded-xl shadow-md bg-primary text-white text-sm font-medium disabled:opacity-60"
        >
          {isSending ? "Revisando tu ubicación..." : "Registrar mi visita"}
        </button>

        <p className="flex items-start gap-2 mt-3 text-xs text-gray-500">
          <LuMapPin className="shrink-0 mt-0.5" />
          Usamos tu ubicación solo para confirmar que estás en el lugar.
        </p>
      </div>
    </SheetOverlay>
  );
}

export default VisitSheet;
