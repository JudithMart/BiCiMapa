// src/user/components/ChallengeInfo.jsx
import { ChevronRight } from "lucide-react";
import { LuFlag } from "react-icons/lu";
import ChallengeProgress from "./ChallengeProgress";

// Texto del botón que abre el reto, según lo que le falta a la persona
const getActionLabel = ({ completado, unido }) => {
  if (completado) return "Ver mi reto completado";
  if (unido) return "Ver qué lugares me faltan";

  return "Ver lugares y unirme";
};

// Si el lugar ya contó, o qué falta para que cuente
const getVisitLabel = ({ visitadosIds, completado, unido }, idLugar) => {
  if (visitadosIds.includes(idLugar)) {
    return "Tu visita a este lugar ya contó para el reto.";
  }
  if (completado) return "Ya completaste este reto.";
  if (unido) return "Tu próxima visita aquí cuenta para el reto.";

  return "Únete antes de registrar tu visita para que cuente.";
};

// Resumen del reto del mes dentro de la tarjeta de un lugar que participa
function ChallengeInfo({ reto, idLugar, isLoggedIn, onOpen }) {
  return (
    <section className="mt-5">
      <h3 className="text-texto font-semibold text-base">Reto del mes</h3>

      <div className="mt-2 px-4 pt-3 pb-1 rounded-xl bg-white/80 border border-texto/20">
        <p className="flex items-center gap-2 text-texto font-semibold text-base">
          <LuFlag className="shrink-0 text-primary" />
          {reto.nombre}
        </p>

        <p className="mt-1 mb-3 text-gray-600 text-sm">
          {getVisitLabel(reto, idLugar)}
        </p>

        {isLoggedIn && <ChallengeProgress reto={reto} />}

        <button
          type="button"
          onClick={onOpen}
          className="flex items-center gap-1 min-h-11 text-sm font-medium text-primary"
        >
          {getActionLabel(reto)}
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </section>
  );
}

export default ChallengeInfo;
