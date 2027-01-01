// src/user/components/passport/PassportCollection.jsx
import ExperienceTag from "../ExperienceTag";
import PassportStamp from "./PassportStamp";
import ProgressBar from "./ProgressBar";
import RewardLabel from "./RewardLabel";

// Colección del pasaporte: sus sellos, el avance y lo que se gana
function PassportCollection({ coleccion, onOpenPlace }) {
  const { nombre, experiencia, lugares, obtenidos, completa, recompensa } =
    coleccion;

  return (
    <article className="p-4 rounded-xl bg-white/95 shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-bold text-texto leading-snug">
          {nombre}
        </h3>
        <span className="shrink-0 text-sm text-gray-500">
          {obtenidos} de {lugares.length}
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
          total={lugares.length}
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

      {recompensa && (
        <RewardLabel recompensa={recompensa} isEarned={completa} />
      )}
    </article>
  );
}

export default PassportCollection;
