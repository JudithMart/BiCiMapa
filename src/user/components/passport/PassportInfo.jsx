// src/user/components/passport/PassportInfo.jsx
import { ChevronRight } from "lucide-react";
import { LuStamp } from "react-icons/lu";

// Sello del lugar dentro de su tarjeta y cómo ganarlo.
// stamps: pasaportes vigentes donde participa, ver getPlaceStamps
// countsForChallenge: si la próxima visita es para el reto, y no para el sello
function PassportInfo({ stamps, accionSello, countsForChallenge, onOpen }) {
  const pendientes = stamps.filter(({ obtenido }) => !obtenido);
  const nombres = (pendientes.length > 0 ? pendientes : stamps)
    .map(({ nombre }) => nombre)
    .join(" y ");

  return (
    <section className="mt-5">
      <h3 className="text-texto font-semibold text-base">Pasaporte</h3>

      <div className="mt-2 px-4 pt-3 pb-1 rounded-xl bg-white/80 border border-texto/20">
        <p className="flex items-start gap-2 text-texto font-semibold text-base leading-snug">
          <LuStamp className="shrink-0 mt-0.5 text-primary" />
          {nombres}
        </p>

        <p className="mt-1 text-gray-600 text-sm leading-snug">
          {pendientes.length === 0
            ? "Ya tienes el sello de este lugar."
            : accionSello || "Registra tu visita aquí para ganar su sello."}
        </p>

        {pendientes.length > 0 && countsForChallenge && (
          <p className="mt-1 text-gray-600 text-sm leading-snug">
            Tu próxima visita es para el reto. Con la siguiente ganas el sello.
          </p>
        )}

        <button
          type="button"
          onClick={onOpen}
          className="flex items-center gap-1 min-h-11 text-sm font-medium text-primary"
        >
          Ver mi pasaporte
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </section>
  );
}

export default PassportInfo;
