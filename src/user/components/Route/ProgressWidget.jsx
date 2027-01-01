// src/user/components/Route/ProgressWidget.jsx
import { MdChevronRight, MdClose } from "react-icons/md";
import ProgressBar from "../ProgressBar";

// Avance de una ruta, de un plan o del camino a un lugar, siempre visible sobre
// el menú. Sin total no hay paradas que contar y se muestra el detalle
function ProgressWidget({
  icon,
  completadas,
  total,
  siguienteNombre,
  detalle,
  onClick,
  onCancel,
  cancelLabel,
}) {
  return (
    <div className="fixed bottom-24 left-4 right-4 z-40 mx-auto max-w-[500px]">
      <div className="relative flex items-center gap-2 bg-white/95 backdrop-blur-md rounded-full pl-4 pr-2 py-3 shadow-xl border border-white/70">
        <button
          onClick={onClick}
          className="flex items-center gap-3 flex-1 min-w-0 text-left active:scale-[0.98] transition-transform"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#B57A86]/10 shrink-0 text-[#B57A86] text-xl">
            {icon}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#4A565B] font-medium truncate">
              {total
                ? `${completadas} de ${total} · Siguiente: ${siguienteNombre || "—"}`
                : `En camino a ${siguienteNombre}`}
            </p>
            {total ? (
              <ProgressBar value={completadas} total={total} />
            ) : (
              <p className="text-xs text-gray-500 truncate">{detalle}</p>
            )}
          </div>

          <MdChevronRight className="text-gray-400 shrink-0" size={20} />
        </button>

        <button
          onClick={onCancel}
          className="flex items-center justify-center w-8 h-8 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 shrink-0"
          aria-label={cancelLabel}
        >
          <MdClose size={16} />
        </button>
      </div>
    </div>
  );
}

export default ProgressWidget;
