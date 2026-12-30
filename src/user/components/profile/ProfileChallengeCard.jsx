// src/user/components/profile/ProfileChallengeCard.jsx
import { useState } from "react";
import { LuCheck, LuChevronDown, LuFlag } from "react-icons/lu";
import { toLocalDay } from "../../../lib/fechas";
import { formatDate } from "../../utils/profileData";
import BoxPlace from "../BoxPlace";
import ChallengeProgress from "../ChallengeProgress";

// Reto con su avance. Al tocarlo muestra sus lugares.
// isOpen: si empieza desplegado
function ProfileChallengeCard({ reto, isOpen = false, onOpenChallenge }) {
  const [showPlaces, setShowPlaces] = useState(isOpen);
  const yaTermino = reto.fecha_fin < toLocalDay();
  const Icon = reto.completado ? LuCheck : LuFlag;

  return (
    <article className="rounded-xl bg-[#FEF7F7] shadow-md">
      <button
        type="button"
        aria-expanded={showPlaces}
        onClick={() => setShowPlaces(!showPlaces)}
        className="flex items-start gap-3 w-full px-4 pt-4 text-left"
      >
        <span
          className={`flex items-center justify-center w-9 h-9 rounded-full shrink-0 ${
            reto.completado
              ? "bg-primary text-white"
              : "bg-secundary text-primary"
          }`}
        >
          <Icon />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-base font-bold text-texto leading-snug">
            {reto.nombre || "Reto del mes"}
          </span>
          <span className="block text-xs text-gray-500">
            {yaTermino ? "Terminó" : "Termina"} el {formatDate(reto.fecha_fin)}
          </span>
        </span>
        <LuChevronDown
          className={`mt-1 text-primary shrink-0 transition-transform ${
            showPlaces ? "rotate-180" : ""
          }`}
        />
      </button>

      <div className="px-4 pt-3 pb-4">
        <ChallengeProgress
          reto={reto}
          verbo={yaTermino ? "Visitaste" : "Llevas"}
        />

        {reto.completado && !yaTermino && (
          <p className="mt-2 text-sm text-texto">
            ¡Lo lograste! Reclama tu premio en{" "}
            <span className="text-primary font-semibold">BiCitas</span>.
          </p>
        )}

        {showPlaces && (
          <>
            {reto.descripcion && (
              <p className="mt-3 text-sm italic text-gray-600">
                {reto.descripcion}
              </p>
            )}
            <div className="flex flex-col gap-2 mt-3">
              {reto.lugares.map((lugar) => (
                <BoxPlace
                  key={lugar.id}
                  nombre_lugar={lugar.nombre}
                  imagen_lugar={lugar.imagen_url}
                  visitado={!!lugar.fecha_visita}
                  fecha_visita={lugar.fecha_visita}
                />
              ))}
            </div>
          </>
        )}

        {onOpenChallenge && (
          <button
            type="button"
            onClick={onOpenChallenge}
            className="block mx-auto min-h-11 mt-1 text-sm font-medium text-primary"
          >
            Ver el reto y cómo completarlo
          </button>
        )}
      </div>
    </article>
  );
}

export default ProfileChallengeCard;
