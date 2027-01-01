// src/user/components/passport/PassportAchievement.jsx
import { LuTrophy } from "react-icons/lu";
import ProgressBar from "../ProgressBar";
import RewardLabel from "./RewardLabel";

// Logro del pasaporte, con su avance mientras no se cumple
function PassportAchievement({ logro, esPremium }) {
  const {
    nombre,
    descripcion,
    avance,
    meta,
    completado,
    recompensa,
    recompensa_se_entrega,
  } = logro;

  return (
    <article className="flex gap-3 p-4 rounded-xl bg-white/95 shadow-md">
      <span
        className={`flex items-center justify-center w-10 h-10 rounded-full shrink-0 text-lg ${
          completado
            ? "bg-[#F3D9A7] text-texto"
            : "bg-gray-100 text-[#808284]/70"
        }`}
      >
        <LuTrophy />
      </span>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold text-texto leading-snug">
            {nombre}
          </h3>
          <span className="shrink-0 text-sm text-gray-500">
            {completado ? "Logrado" : `${avance} de ${meta}`}
          </span>
        </div>
        {descripcion && (
          <p className="mt-0.5 text-sm text-gray-600 leading-snug">
            {descripcion}
          </p>
        )}

        {!completado && (
          <div className="mt-2">
            <ProgressBar
              value={avance}
              total={meta}
              label={`Avance de ${nombre}`}
            />
          </div>
        )}

        {recompensa && (
          <RewardLabel
            recompensa={recompensa}
            isEarned={completado}
            needsPremium={recompensa_se_entrega && !esPremium}
          />
        )}
      </div>
    </article>
  );
}

export default PassportAchievement;
