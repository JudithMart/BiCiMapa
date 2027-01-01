// src/user/components/passport/PassportCollection.jsx
import { TbLock } from "react-icons/tb";
import ExperienceTag from "../ExperienceTag";
import PassportStamp from "./PassportStamp";
import ProgressBar from "../ProgressBar";
import RewardLabel from "./RewardLabel";

// Colección del pasaporte: sus sellos, el avance y lo que se gana
function PassportCollection({ coleccion, esPremium, onOpenPlace }) {
  const {
    nombre,
    experiencia,
    lugares,
    bloqueadosIds,
    obtenidos,
    total,
    completa,
    recompensa,
    recompensa_se_entrega,
  } = coleccion;

  return (
    <article className="p-4 rounded-xl bg-white/95 shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-bold text-texto leading-snug">
          {nombre}
        </h3>
        <span className="shrink-0 text-sm text-gray-500">
          {obtenidos} de {total}
        </span>
      </div>

      {experiencia && experiencia.nombre !== nombre && (
        <div className="flex mt-2">
          <ExperienceTag experiencia={experiencia} />
        </div>
      )}

      <div className="mt-3">
        <ProgressBar
          value={obtenidos}
          total={total}
          label={`Avance de ${nombre}`}
        />
      </div>

      <div className="grid grid-cols-3 min-[480px]:grid-cols-4 gap-x-2 gap-y-4 mt-5">
        {lugares.map((lugar) => (
          <PassportStamp
            key={lugar.id}
            lugar={lugar}
            onOpen={() => onOpenPlace(lugar)}
          />
        ))}
      </div>

      {bloqueadosIds.length > 0 && (
        <p className="flex items-center gap-2 mt-4 text-sm text-gray-500">
          <TbLock className="shrink-0" />
          {bloqueadosIds.length === 1
            ? "1 lugar es solo para Premium"
            : `${bloqueadosIds.length} lugares son solo para Premium`}
        </p>
      )}

      {recompensa && (
        <RewardLabel
          recompensa={recompensa}
          isEarned={completa}
          needsPremium={recompensa_se_entrega && !esPremium}
        />
      )}
    </article>
  );
}

export default PassportCollection;
