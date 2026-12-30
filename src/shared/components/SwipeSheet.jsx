// src/shared/components/SwipeSheet.jsx
import React from "react";
import { useSheetSwipe } from "../hooks/useSheetSwipe";

// Tarjeta con la rayita de arriba, que se cierra al deslizarla hacia abajo.
// Con onToggleExpanded también se despliega al deslizarla hacia arriba
function SwipeSheet({
  onClose,
  isExpanded = false,
  onToggleExpanded,
  className = "",
  style,
  children,
}) {
  const sheetRef = useSheetSwipe({ onClose, isExpanded, onToggleExpanded });

  const getHandleLabel = () => {
    if (!onToggleExpanded) return "Ocultar tarjeta";

    return isExpanded ? "Mostrar menos información" : "Mostrar más información";
  };

  return (
    <div
      ref={sheetRef}
      className={`flex flex-col rounded-3xl ${className}`}
      style={style}
    >
      <button
        type="button"
        onClick={onToggleExpanded || onClose}
        className="flex justify-center w-full py-2.5 shrink-0"
        aria-label={getHandleLabel()}
      >
        <span className="w-10 h-1 rounded-full bg-gray-400/70" />
      </button>

      {children}
    </div>
  );
}

export default SwipeSheet;
