// src/shared/components/SwipeSheet.jsx
import React from "react";
import { useSwipeDown } from "../hooks/useSwipeDown";

// Tarjeta con la rayita de arriba: se cierra al deslizarla hacia abajo
// o al tocar la rayita
function SwipeSheet({ onClose, className = "", style, children }) {
  const sheetRef = useSwipeDown(onClose);

  return (
    <div
      ref={sheetRef}
      className={`flex flex-col rounded-3xl ${className}`}
      style={style}
    >
      <button
        type="button"
        onClick={onClose}
        className="flex justify-center w-full py-2.5 shrink-0"
        aria-label="Ocultar tarjeta"
      >
        <span className="w-10 h-1 rounded-full bg-gray-400/70" />
      </button>

      {children}
    </div>
  );
}

export default SwipeSheet;
