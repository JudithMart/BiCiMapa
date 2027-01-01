import { Box } from "lucide-react";
import ScreenHeader from "./ScreenHeader";
import React from "react";
import BoxPromotion from "./BoxPromotion";


function PromotionsListC({ places, es_premium }) {
  return (
    <div
      className="flex flex-col h-dvh bg-cover bg-center"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
    
      <ScreenHeader title="Promociones" />

      {/* LISTA */}
      <div className="flex-1 overflow-y-auto px-3 py-5 mt-4 pb-24">
        <div className="flex flex-col gap-y-2">
          {places && places.length > 0 ? (
            places.map((lugar) => (
              <BoxPromotion
                key={lugar.id}
                nombre={lugar.nombre || "Lugar sin nombre"}
                imagen_lugar={lugar.imagen_url || "/Tipos/sinTipo/lugarMorelia.jpg"}
                total_promociones={lugar.total_promociones || 0}
                tipo={lugar.tipo?.nombre || "Sin tipo"}
                tipoColor={lugar.tipo?.color_hex || ""}
                slug={lugar.slug || ""}
                es_premium={es_premium}
                es_convenio={lugar.es_convenio}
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
export default PromotionsListC;
