import React from "react";
import ScreenHeader from "./ScreenHeader";
import BoxCuopon from "./BoxCuopon";

// Promociones de un lugar. isRedeemed: ya canjeó una en las últimas 24 horas
function CouponsC({ promociones, isRedeemed }) {
  return (
    <div
      className="flex flex-col h-dvh bg-cover bg-center"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
      <ScreenHeader
        title="Promociones de"
        highlight={promociones[0]?.lugar?.nombre || "Lugar"}
      />
      <p className="text-xs mt-3 px-5 text-center text-red-600 italic">
       *Las promociones pueden modificarse dependiendo del lugar
      </p>
      {/* LISTA */}
      <div className="flex-1 overflow-y-auto px-3 py-5 mt-2 pb-24">
        {isRedeemed && (
          <p className="mb-3 px-4 py-2 rounded-xl bg-secundary text-primary text-sm text-center">
            Ya canjeaste una promoción aquí. Podrás canjear otra 24 horas
            después.
          </p>
        )}
        <div className="flex flex-col gap-y-2">
          {promociones && promociones.length > 0 ? (
            promociones.map((promocion) => (
              <BoxCuopon
                key={promocion.id}
                id={promocion.id}
                disabled={isRedeemed}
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
