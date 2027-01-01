import React from "react";
import { Ticket } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Promoción de un lugar. disabled: se muestra, pero no se puede canjear
function BoxCuopon({
  nombre,
  descripcion,
  descuento,
  id,
  imagen_lugar,
  disabled,
}) {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate(`/validacion/${id}`, {
      state: {
        nombreLugar: nombre,
        descripcion,
        descuento,
        imagenLugar: imagen_lugar,
      },
    });
  };

  return (
    <button
      className="flex items-center gap-3 w-full text-left rounded-xl shadow-md p-3 bg-white/90 
      transition-transform duration-150 active:scale-90  focus:outline-none
      disabled:opacity-60 disabled:active:scale-100"
      type="button"
      onClick={handleClick}
      disabled={disabled}
    >
      <div className="bg-primary/70 flex items-center justify-center rounded-full w-14 h-14 shrink-0">
        <Ticket className="w-9 h-9 text-white" />
      </div>

      <div className="flex-1 min-w-0 break-words">
        <p className="font-bold text-texto uppercase">{descuento}</p>
        <p className="font-light text-texto text-sm leading-snug">
          {descripcion}
        </p>
      </div>
      {!disabled && (
        <span className="shrink-0 py-1 text-xs text-[#16A34A] font-medium">
          Canjear
        </span>
      )}
    </button>
  );
}

export default BoxCuopon;
