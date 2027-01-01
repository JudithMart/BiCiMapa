// src/user/components/map/VisitSheet.jsx
import { useState } from "react";
import { LuCheck, LuMapPin, LuTicket } from "react-icons/lu";
import { savePendingVisitCode } from "../../../lib/visitaPendiente";
import {
  registrarVisitaPregunta,
  registrarVisitaSinCuenta,
} from "../../../services/visita.service";
import LegalLink from "../../../shared/components/LegalLink";
import EarnedStamp from "../passport/EarnedStamp";
import ChallengeProgress from "../ChallengeProgress";
import SheetOverlay from "./SheetOverlay";
import VisitMethods from "./VisitMethods";

// Registro de una visita respondiendo la pregunta del lugar.
// Sin cuenta, la visita queda apartada hasta que la persona cree la suya.
// hasPromotions: si también se puede registrar canjeando una promoción, y
// entonces primero se elige cómo
// reto: el reto del mes si el lugar participa, para mostrar el avance
function VisitSheet({
  place,
  question,
  reto,
  hasPromotions,
  esPremium,
  isLoggedIn,
  onLoginClick,
  onRegisterClick,
  onRegistered,
  onRedeem,
  onOpenChallenge,
  onOpenPassport,
  onClose,
}) {
  const [isAnswering, setIsAnswering] = useState(!hasPromotions);
  const [answer, setAnswer] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // Lo que dio la visita: { sellos, recompensas }. Es null hasta registrarla
  const [earned, setEarned] = useState(null);

  const handleSubmit = async () => {
    setIsSending(true);
    setErrorMessage("");

    const registrar = isLoggedIn
      ? registrarVisitaPregunta
      : registrarVisitaSinCuenta;
    const { success, message, codigo, sellos, recompensas } = await registrar({
      idLugar: place.id,
      respuesta: answer,
    });

    if (success) {
      if (isLoggedIn) await onRegistered();
      else savePendingVisitCode(codigo);

      setEarned({ sellos: sellos || [], recompensas: recompensas || [] });
    } else {
      setErrorMessage(message);
    }

    setIsSending(false);
  };

  if (earned && !isLoggedIn) {
    return (
      <SheetOverlay
        title={
          earned.sellos.length > 0
            ? "¡Ganaste tu primer sello!"
            : "¡Visita registrada!"
        }
        subtitle={place.nombre}
        onClose={onClose}
      >
        <div className="px-5 pb-4">
          {earned.sellos.length > 0 && <EarnedStamp {...earned} />}

          <p className="mt-4 text-base text-gray-600 leading-snug">
            Crea tu cuenta para conservar{" "}
            {earned.sellos.length > 0 ? "tu sello" : "tu visita"}. Te
            esperamos 7 días.
          </p>

          <button
            type="button"
            onClick={onRegisterClick}
            className="w-full min-h-11 mt-4 px-4 py-2 rounded-xl shadow-md bg-primary text-white text-sm font-medium"
          >
            Crear mi cuenta
          </button>
          <button
            type="button"
            onClick={onLoginClick}
            className="w-full min-h-11 mt-1 text-sm font-medium text-texto"
          >
            Ya tengo cuenta
          </button>
        </div>
      </SheetOverlay>
    );
  }

  if (earned) {
    return (
      <SheetOverlay title="¡Visita registrada!" onClose={onClose}>
        <div className="px-5 pb-4">
          <p className="flex items-center gap-3 px-4 py-3 rounded-xl bg-secundary text-primary text-sm">
            <LuCheck className="text-xl shrink-0" />
            Guardamos tu visita a {place.nombre}.
          </p>

          {hasPromotions && esPremium && (
            <button
              type="button"
              onClick={onRedeem}
              className="flex items-center justify-center gap-2 w-full min-h-11 mt-3 px-4 py-2 rounded-xl shadow-md bg-primary text-white text-sm font-medium"
            >
              <LuTicket className="text-lg shrink-0" />
              Canjear mi promoción
            </button>
          )}

          {earned.sellos.length > 0 && (
            <EarnedStamp {...earned} onOpenPassport={onOpenPassport} />
          )}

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
      {isAnswering ? (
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
            <span>
              Usamos tu ubicación solo para confirmar que estás en el lugar.{" "}
              <LegalLink slug="privacidad">Aviso de privacidad</LegalLink>
            </span>
          </p>
        </div>
      ) : (
        <VisitMethods
          esPremium={esPremium}
          onRedeem={onRedeem}
          onAnswer={() => setIsAnswering(true)}
        />
      )}
    </SheetOverlay>
  );
}

export default VisitSheet;
