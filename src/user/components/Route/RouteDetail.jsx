// src/user/components/Route/RouteDetail.jsx
import { useEffect, useRef, useState } from "react";
import { MdOutlineDirections } from "react-icons/md";
import { sandButtonClass } from "../../../config/cardStyles";
import { getSortedStops } from "./routeDetails";

const BUTTON_CLASS =
  "flex items-center justify-center gap-2 w-full min-h-11 mt-3 px-4 py-1.5 rounded-xl text-sm font-medium";

// Descripción y paradas numeradas de una ruta, con el botón para recorrerla.
// Si tiene candado, en vez de iniciarla invita a ir a BiCitas
function RouteDetail({ ruta, isActive, isLoggedIn, onStart, onGoToBicitas }) {
  const [showLoginMsg, setShowLoginMsg] = useState(false);
  const stops = getSortedStops(ruta);
  const detailRef = useRef(null);

  // Al elegir la ruta su detalle queda a la vista
  useEffect(() => {
    detailRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, []);

  return (
    <div
      ref={detailRef}
      className="mt-3 p-4 rounded-2xl bg-white/90 border border-[#F6B4B7]/60"
    >
      <p className="text-base font-semibold text-texto">{ruta.nombre}</p>

      {ruta.descripcion && (
        <p className="mt-1 text-sm text-gray-600 leading-snug whitespace-pre-line">
          {ruta.descripcion}
        </p>
      )}

      {stops.length > 0 && (
        <ol className="mt-3">
          {stops.map(({ lugar }, index) => (
            <li key={lugar.id} className="relative flex gap-3 pb-3 last:pb-0">
              {index < stops.length - 1 && (
                <span className="absolute left-3 top-6 bottom-0 border-l-2 border-dotted border-primary/50" />
              )}
              <span className="relative flex items-center justify-center w-6 h-6 shrink-0 rounded-full bg-secundary text-primary text-xs font-semibold">
                {index + 1}
              </span>
              <span className="min-w-0 pt-0.5 text-sm text-texto break-words">
                {lugar.nombre}
              </span>
            </li>
          ))}
        </ol>
      )}

      {ruta.bloqueada ? (
        <>
          <p className="mt-3 text-sm text-texto">
            Ven a <span className="text-primary font-semibold">BiCitas</span>,
            activa tu Premium y recorre esta ruta.
          </p>
          <button
            type="button"
            onClick={onGoToBicitas}
            className={`${BUTTON_CLASS} ${sandButtonClass}`}
          >
            <MdOutlineDirections className="text-lg text-primary" />
            Ir a BiCitas
          </button>
        </>
      ) : (
        stops.length > 0 && (
          <button
            type="button"
            onClick={isLoggedIn ? onStart : () => setShowLoginMsg(true)}
            className={`${BUTTON_CLASS} bg-primary text-white`}
          >
            <MdOutlineDirections className="text-lg" />
            {isActive ? "Continuar ruta" : "Iniciar ruta"}
          </button>
        )
      )}

      {showLoginMsg && (
        <p role="status" className="mt-2 text-center text-xs text-red-500">
          Tienes que iniciar sesión
        </p>
      )}
    </div>
  );
}

export default RouteDetail;
