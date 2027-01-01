// src/user/components/passport/PassportCover.jsx
import { formatDate } from "../../utils/profileData";
import ProgressBar from "./ProgressBar";

// Etiqueta de la portada y su fecha, según el estado del pasaporte
const getStatusTexts = ({ estado, completo, fecha_inicio, fecha_fin }) => {
  if (estado === "proximo") {
    return { label: "Próximamente", date: `Empieza el ${formatDate(fecha_inicio)}` };
  }
  if (estado === "terminado") {
    return {
      label: completo ? "Completado" : "Terminado",
      date: "Ya no da sellos nuevos",
    };
  }

  return {
    label: completo ? "Completado" : "En curso",
    date: fecha_fin && `Termina el ${formatDate(fecha_fin)}`,
  };
};

// Portada del pasaporte abierto: foto, vigencia y avance total
function PassportCover({ pasaporte }) {
  const { nombre, descripcion, portada, obtenidos, total } = pasaporte;
  const { label, date } = getStatusTexts(pasaporte);

  return (
    <article className="overflow-hidden rounded-2xl bg-white/95 shadow-lg">
      <div className="relative">
        <img
          src={portada}
          alt=""
          className="w-full h-[clamp(7rem,21dvh,11rem)] object-cover"
        />
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#F3D9A7] text-xs font-medium text-texto shadow-md">
          {label}
        </span>
      </div>

      <div className="p-4">
        <h2 className="text-xl font-semibold text-texto leading-snug">
          {nombre}
        </h2>
        {date && <p className="mt-0.5 text-xs text-gray-500">{date}</p>}
        {descripcion && (
          <p className="mt-2 text-sm text-gray-600 leading-snug">
            {descripcion}
          </p>
        )}

        <div className="flex items-baseline justify-between gap-3 mt-4 mb-1.5 text-sm text-texto">
          <span>
            <span className="text-xl font-bold text-primary">{obtenidos}</span>{" "}
            de {total} {total === 1 ? "sello" : "sellos"}
          </span>
          <span className="text-gray-500">
            {Math.round((obtenidos * 100) / total)}%
          </span>
        </div>
        <ProgressBar
          value={obtenidos}
          total={total}
          label={`Avance de ${nombre}`}
        />
      </div>
    </article>
  );
}

export default PassportCover;
