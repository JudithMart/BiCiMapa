// src/user/components/map/ChallengeSheet.jsx
import { useState } from "react";
import { LuCheck, LuPartyPopper } from "react-icons/lu";
import ChallengeProgress from "../ChallengeProgress";
import PlaceListItem from "./PlaceListItem";
import SheetOverlay from "./SheetOverlay";

// "2026-12-31" a "31 de diciembre"
const formatDay = (fecha) =>
  new Date(`${fecha}T00:00:00`).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
  });

// Paso numerado de "Cómo completarlo". Muestra una palomita si ya está hecho
function ChallengeStep({ number, isDone, children }) {
  return (
    <li className="flex gap-3">
      <span
        className={`flex items-center justify-center w-6 h-6 rounded-full shrink-0 text-xs font-medium ${
          isDone ? "bg-primary text-white" : "bg-secundary text-primary"
        }`}
      >
        {isDone ? <LuCheck aria-label="Listo" /> : number}
      </span>
      <div className="text-sm leading-snug text-gray-600 pt-0.5">{children}</div>
    </li>
  );
}

// Reto del mes completo: unirse, avance, lugares que cuentan y pasos
function ChallengeSheet({
  reto,
  places,
  isLoggedIn,
  es_premium,
  onJoin,
  onLoginClick,
  onSelectPlace,
  onClose,
}) {
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState(false);
  const { requeridas, completado, unido, visitadosIds } = reto;

  const handleJoin = async () => {
    if (!isLoggedIn) {
      onLoginClick();
      return;
    }

    setIsJoining(true);
    setJoinError(!(await onJoin()));
    setIsJoining(false);
  };

  return (
    <SheetOverlay
      title={reto.nombre}
      subtitle={`Reto del mes · Termina el ${formatDay(reto.fecha_fin)}`}
      onClose={onClose}
    >
      <div className="px-5 pb-4">
        {reto.descripcion && (
          <p className="text-gray-600 text-base leading-snug">
            {reto.descripcion}
          </p>
        )}

        {/* AVANCE */}
        {isLoggedIn && (
          <div className="mt-3">
            <ChallengeProgress reto={reto} />
          </div>
        )}

        {/* UNIRSE */}
        {completado ? (
          <p className="flex items-center gap-3 mt-3 px-4 py-3 rounded-xl bg-secundary text-primary text-sm">
            <LuPartyPopper className="text-xl shrink-0" />
            ¡Completaste el reto! Ve a BiCitas y reclama tu premio.
          </p>
        ) : unido ? (
          <>
            <p className="flex items-center gap-2 mt-3 text-primary text-sm font-medium">
              <LuCheck className="shrink-0" />
              Ya estás en el reto
            </p>
            <p className="mt-1 text-sm text-gray-600 leading-snug">
              Tu primera visita a cada lugar cuenta aquí. Si vuelves otro día,
              cuenta para tu pasaporte.
            </p>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleJoin}
              disabled={isJoining}
              className="w-full min-h-11 mt-3 px-4 py-2 rounded-xl shadow-md bg-primary text-white text-sm font-medium disabled:opacity-60"
            >
              {isLoggedIn ? "Me uno al reto" : "Inicia sesión para unirte"}
            </button>
            <p className="mt-2 text-sm text-gray-600 leading-snug">
              Solo cuentan las visitas que registres después de unirte.
            </p>
          </>
        )}

        {joinError && (
          <p className="mt-2 text-xs text-red-500">
            No se pudo guardar. Revisa tu conexión e intenta de nuevo.
          </p>
        )}
      </div>

      {/* LUGARES */}
      <section className="pb-4">
        <h3 className="px-5 text-texto font-semibold text-base">
          Lugares que cuentan
        </h3>
        <p className="px-5 mt-1 text-sm text-gray-600">
          {requeridas < places.length
            ? `Visita ${requeridas} de estos ${places.length}, los que tú elijas.`
            : "Visítalos todos, en el orden que quieras."}
          {!es_premium &&
            reto.lugaresPremium > 0 &&
            ` Con Premium se suman ${reto.lugaresPremium} más.`}
        </p>

        {places.map((place) => (
          <PlaceListItem
            key={place.id}
            place={place}
            detail={
              visitadosIds.includes(place.id) ? (
                <span className="flex items-center gap-1 text-primary font-medium">
                  <LuCheck />
                  Visitado
                </span>
              ) : (
                "Por visitar"
              )
            }
            onClick={() => onSelectPlace(place)}
          />
        ))}
      </section>

      {/* PASOS */}
      <section className="px-5 pb-4">
        <h3 className="text-texto font-semibold text-base">Cómo completarlo</h3>

        <ol className="flex flex-col gap-3 mt-3">
          <ChallengeStep number={1}>
            Ve a un lugar de la lista y abre su tarjeta.
          </ChallengeStep>
          <ChallengeStep number={2}>
            Toca “Ya llegué, registrar mi visita” y responde la pregunta o
            escanea el QR del lugar.
            {es_premium
              ? " También cuenta si canjeas su promoción con el QR."
              : " Con Premium también cuenta canjear su promoción."}
          </ChallengeStep>
          <ChallengeStep number={3}>
            Ten encendida tu ubicación: así confirmamos que estás ahí.
          </ChallengeStep>
          <ChallengeStep number={4} isDone={completado}>
            Al juntar {requeridas} {requeridas === 1 ? "lugar" : "lugares"},
            reclama tu premio en BiCitas.
          </ChallengeStep>
        </ol>
      </section>
    </SheetOverlay>
  );
}

export default ChallengeSheet;
