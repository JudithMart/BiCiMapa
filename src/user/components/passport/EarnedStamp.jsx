// src/user/components/passport/EarnedStamp.jsx
import { LuGift, LuStamp } from "react-icons/lu";

// Sellos y recompensas que dio la visita que se acaba de registrar.
// onOpenPassport: sin él no se muestra el botón, como cuando no hay cuenta
function EarnedStamp({ sellos, recompensas, esPremium, onOpenPassport }) {
  return (
    <div className="mt-4 px-4 pt-4 pb-1 rounded-xl bg-[#F6B4B7]/20 text-center">
      <span className="inline-flex items-center justify-center w-16 h-16 rounded-full border-4 border-[#F6B4B7] outline outline-1 outline-offset-2 outline-[#F6B4B7] bg-white -rotate-6 text-3xl text-primary">
        <LuStamp />
      </span>
      <p className="mt-3 text-base font-semibold text-texto">
        {sellos.length === 1
          ? "¡Ganaste un sello!"
          : `¡Ganaste ${sellos.length} sellos!`}
      </p>
      <p className="text-sm text-gray-600">{sellos.join(" y ")}</p>

      {recompensas.map((recompensa, index) => (
        <p
          key={index}
          className="flex items-start justify-center gap-2 mt-3 px-3 py-2 rounded-lg bg-white text-sm text-texto"
        >
          <LuGift className="shrink-0 mt-0.5" />
          <span>
            Recompensa: <span className="font-semibold">{recompensa}</span>
          </span>
        </p>
      ))}

      {recompensas.length > 0 && !esPremium && (
        <p className="mt-2 text-xs text-gray-600 leading-snug">
          Lo que se entrega en BiCitas se reclama con Premium. Te lo guardamos.
        </p>
      )}

      {onOpenPassport ? (
        <button
          type="button"
          onClick={onOpenPassport}
          className="min-h-11 mt-1 px-4 text-sm font-medium text-primary"
        >
          Ver mi pasaporte
        </button>
      ) : (
        <div className="h-3" />
      )}
    </div>
  );
}

export default EarnedStamp;
