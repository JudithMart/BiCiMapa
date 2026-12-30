// src/user/components/map/SheetOverlay.jsx
import { MdClose } from "react-icons/md";
import SwipeSheet from "../../../shared/components/SwipeSheet";

// Tarjeta blanca con título que se abre desde abajo, sobre el mapa
function SheetOverlay({ title, subtitle, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0 bg-black/10" />

      <div className="absolute inset-x-0 bottom-0 flex justify-center px-3 pb-28 pt-4 animate-slide-up">
        <div
          className="w-full max-w-[650px]"
          onClick={(e) => e.stopPropagation()}
        >
          <SwipeSheet
            onClose={onClose}
            className="max-h-[60dvh] overflow-hidden bg-white shadow-xl border border-white/70"
          >
            <div className="flex items-start justify-between px-5 pt-1 pb-3">
              <div>
                <p className="text-texto font-semibold text-xl">{title}</p>
                {subtitle && (
                  <p className="text-gray-400 text-xs mt-1 tracking-wide">
                    {subtitle}
                  </p>
                )}
              </div>

              <button
                onClick={onClose}
                className="flex items-center justify-center w-8 h-8 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="Cerrar"
              >
                <MdClose size={16} />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain scrollbar-hide pb-2">
              {children}
            </div>
          </SwipeSheet>
        </div>
      </div>
    </div>
  );
}

export default SheetOverlay;
