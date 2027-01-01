// src/user/components/passport/PassportStamp.jsx
import { LuCheck, LuStamp } from "react-icons/lu";

const formatShortDate = (fecha) =>
  new Date(fecha).toLocaleDateString("es-MX", { day: "numeric", month: "short" });

// Sello de un lugar: con su foto y fecha si ya se ganó, o en gris si falta.
// Al tocarlo se abre el lugar en el mapa
function PassportStamp({ lugar, onOpen }) {
  const { nombre, imagen_url, fecha_sello, activo, visible_mapa } = lugar;

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!activo || !visible_mapa}
      aria-label={`${nombre}, ${fecha_sello ? "sello obtenido" : "sello pendiente"}`}
      className="flex flex-col items-center min-w-0 text-center transition-transform duration-150 active:scale-95"
    >
      <span className="relative">
        {fecha_sello ? (
          <>
            <img
              src={imagen_url || "/Tipos/sinTipo/lugarMorelia.jpg"}
              alt=""
              className="w-16 h-16 min-[360px]:w-[4.5rem] min-[360px]:h-[4.5rem] object-cover rounded-full border-4 border-[#F6B4B7] outline outline-1 outline-offset-2 outline-[#F6B4B7] -rotate-6"
            />
            <span className="absolute -bottom-1 -right-1 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-white text-xs border-2 border-white">
              <LuCheck />
            </span>
          </>
        ) : (
          <span className="flex items-center justify-center w-16 h-16 min-[360px]:w-[4.5rem] min-[360px]:h-[4.5rem] rounded-full border-2 border-dashed border-[#808284]/50 bg-gray-100 text-2xl text-[#808284]/70">
            <LuStamp />
          </span>
        )}
      </span>

      <span className="mt-2.5 w-full text-xs font-medium leading-tight text-texto line-clamp-2 break-words">
        {nombre}
      </span>
      <span className="mt-0.5 text-xs text-gray-500">
        {fecha_sello ? formatShortDate(fecha_sello) : "Pendiente"}
      </span>
    </button>
  );
}

export default PassportStamp;
