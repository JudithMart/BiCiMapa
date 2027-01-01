// src/user/components/passport/OtherPassport.jsx
import { ChevronRight } from "lucide-react";

const getDetail = ({ estado, obtenidos, total }) => {
  if (estado === "proximo") return "Próximamente";

  return `${estado === "terminado" ? "Terminado · " : ""}${obtenidos} de ${total} sellos`;
};

// Renglón para abrir otro pasaporte
function OtherPassport({ pasaporte, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex items-center gap-3 w-full p-3 rounded-xl bg-white/90 shadow-md text-left"
    >
      <img
        src={pasaporte.portada}
        alt=""
        className="w-14 h-14 object-cover rounded-lg shrink-0"
      />
      <span className="flex-1 min-w-0">
        <span className="block font-bold text-texto leading-snug">
          {pasaporte.nombre}
        </span>
        <span className="block text-xs text-gray-500">
          {getDetail(pasaporte)}
        </span>
      </span>
      <ChevronRight className="w-5 h-5 text-texto shrink-0" />
    </button>
  );
}

export default OtherPassport;
