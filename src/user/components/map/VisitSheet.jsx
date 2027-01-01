// src/user/components/map/VisitSheet.jsx
import { useState } from "react";
import { LuCheck, LuFlag, LuMapPin, LuStamp, LuTicket } from "react-icons/lu";
import { savePendingVisitCode } from "../../../lib/visitaPendiente";
import {
  registrarVisitaPregunta,
  registrarVisitaQR,
  registrarVisitaSinCuenta,
} from "../../../services/visita.service";
import LegalLink from "../../../shared/components/LegalLink";
import { countsForChallenge } from "../../utils/challengeStatus";
import EarnedStamp from "../passport/EarnedStamp";
import ChallengeProgress from "../ChallengeProgress";
import SheetOverlay from "./SheetOverlay";
import VisitMethods from "./VisitMethods";
import VisitQr from "./VisitQr";
import VisitQuestion from "./VisitQuestion";

// Dice para qué cuenta la visita antes de registrarla
function VisitDestination({ reto, isForChallenge, hasPendingStamp, onOpenChallenge }) {
  const canJoin = !!reto && !reto.unido && !reto.completado;

  if (!isForChallenge && !hasPendingStamp && !canJoin) return null;

  const Icon = isForChallenge ? LuFlag : LuStamp;

  return (
    <div className="mx-5 mb-4 px-4 py-2.5 rounded-xl bg-[#F6B4B7]/20 text-sm text-texto leading-snug">
      <p className="flex items-start gap-2">
        <Icon className="shrink-0 mt-0.5 text-primary" />
        {isForChallenge
          ? `Esta visita cuenta para el reto “${reto.nombre}”.`
          : hasPendingStamp
            ? "Esta visita cuenta para tu pasaporte."
            : "Aún no te unes al reto, así que esta visita no contará en él."}
      </p>

      {canJoin && (
        <button
          type="button"
          onClick={onOpenChallenge}
          className="min-h-11 -mb-1.5 text-sm font-medium text-primary text-left"
        >
          ¿Mejor para el reto? Únete primero
        </button>
      )}
    </div>
  );
}

// Registro de una visita con la pregunta del lugar o con su QR.
// Sin cuenta, la visita queda apartada hasta que la persona cree la suya.
// methods: formas de registrarla, ver useVisitMethods. Si hay más de una, o si
// hasPromotions permite canjear una promoción, primero se elige cómo
// qrCode: código leído con la cámara del celular, fuera de la app
// reto: el reto del mes si el lugar participa, para mostrar el avance
// hasPendingStamp: si al lugar le falta su sello en el pasaporte
function VisitSheet({
  place,
  methods,
  qrCode,
  reto,
  hasPendingStamp,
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
  // "pregunta", "qr" o null mientras se elige
  const [method, setMethod] = useState(() => {
    if (qrCode) return "qr";
    if (hasPromotions || (methods.pregunta && methods.tiene_qr)) return null;

    return methods.pregunta ? "pregunta" : "qr";
  });
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // Lo que dio la visita: { sellos, recompensas, countedForChallenge }. Es null
  // hasta registrarla
  const [earned, setEarned] = useState(null);

  // datos: { respuesta } o { token }, según la forma elegida
  const handleSubmit = async (datos) => {
    setIsSending(true);
    setErrorMessage("");

    const registrarConCuenta =
      method === "qr" ? registrarVisitaQR : registrarVisitaPregunta;
    const registrar = isLoggedIn
      ? registrarConCuenta
      : registrarVisitaSinCuenta;
    const { success, message, codigo, sellos, recompensas, id_reto } =
      await registrar({ idLugar: place.id, ...datos });

    if (success) {
      if (isLoggedIn) await onRegistered();
      else savePendingVisitCode(codigo);

      setEarned({
        sellos: sellos || [],
        recompensas: recompensas || [],
        countedForChallenge: !!id_reto,
      });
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
          {earned.sellos.length > 0 && (
            <EarnedStamp
              sellos={earned.sellos}
              recompensas={earned.recompensas}
            />
          )}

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
            <EarnedStamp
              sellos={earned.sellos}
              recompensas={earned.recompensas}
              esPremium={esPremium}
              onOpenPassport={onOpenPassport}
            />
          )}

          {reto && earned.countedForChallenge && (
            <div className="mt-4">
              <p className="mb-2 text-base font-semibold text-texto">
                Contó para el reto “{reto.nombre}”
              </p>
              <ChallengeProgress reto={reto} />
              <button
                type="button"
                onClick={onOpenChallenge}
                className="min-h-11 text-sm font-medium text-primary"
              >
                Ver mi reto
              </button>
              {hasPendingStamp && (
                <p className="text-sm text-gray-600 leading-snug">
                  Vuelve otro día y gana también el sello de este lugar.
                </p>
              )}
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
      {isLoggedIn && (
        <VisitDestination
          reto={reto}
          isForChallenge={countsForChallenge(reto, place.id)}
          hasPendingStamp={hasPendingStamp}
          onOpenChallenge={onOpenChallenge}
        />
      )}

      {method ? (
        <div className="px-5 pb-4">
          {method === "qr" ? (
            <VisitQr
              initialCode={qrCode}
              isSending={isSending}
              onChange={() => setErrorMessage("")}
              onSubmit={(token) => handleSubmit({ token })}
            />
          ) : (
            <VisitQuestion
              pregunta={methods.pregunta}
              opciones={methods.opciones}
              isSending={isSending}
              onChange={() => setErrorMessage("")}
              onSubmit={(respuesta) => handleSubmit({ respuesta })}
            />
          )}

          {errorMessage && (
            <p role="alert" className="mt-3 text-sm text-red-500">
              {errorMessage}
            </p>
          )}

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
          hasPromotions={hasPromotions}
          hasQuestion={!!methods.pregunta}
          hasQr={methods.tiene_qr}
          esPremium={esPremium}
          onRedeem={onRedeem}
          onSelect={setMethod}
        />
      )}
    </SheetOverlay>
  );
}

export default VisitSheet;
