import React from "react";
import ScreenHeader from "./ScreenHeader";
import BoxCuopon from "./BoxCuopon";

function CouponsC({ promociones }) {
  return (
    <div
      className="flex flex-col h-dvh bg-cover bg-center"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
      <ScreenHeader
        title="Promociones de"
        highlight={promociones[0]?.lugar?.nombre || "Lugar"}
      />
      <p className="text-xs mt-2 text-center text-red-600 italic">
       *Las promociones pueden modificarse dependiendo del lugar
      </p>
      {/* LISTA */}
      <div className="flex-1 overflow-y-auto px-3 py-5 mt-2 pb-24">
        <div className="flex flex-col gap-y-2">
          {promociones && promociones.length > 0 ? (
            promociones.map((promocion) => (
              <BoxCuopon
                key={promocion.id}
                id={promocion.id}
                nombre={promocion.lugar?.nombre || "Promoción sin nombre"}
                imagen_lugar={promocion.lugar?.imagen_url || "/Tipos/sinTipo/lugarMorelia.jpg"}
                descripcion={promocion.descripcion || "Sin descripción"}
                descuento={promocion.descuento || 0}
                codigo_qr={promocion.codigo_qr || ""}
              />
            ))
          ) : (
            <p className="text-gray-500">No hay lugares con promociones.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default CouponsC;
