// src/user/components/map/PlaceListItem.jsx
import { Search } from "lucide-react";
import { placeTypes } from "../../../config/placeTypes";

// Renglón de un lugar en el buscador y en "Cerca de ti".
// detail: texto opcional a la derecha, por ejemplo la distancia
function PlaceListItem({ place, detail, onClick }) {
  const Icon = placeTypes[place.id_tipo]?.icon || Search;
  const placeColor = place.tipo?.color_hex || "#B57A86";

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left flex gap-3 items-center px-4 py-3 cursor-pointer transition-colors"
      style={{
        backgroundColor: "rgba(255,255,255,0.95)",
      }}
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0"
        style={{ backgroundColor: placeColor }}
      >
        <Icon className="w-5 h-5" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-medium text-texto truncate">{place.nombre}</p>

        <p className="text-xs truncate" style={{ color: placeColor }}>
          {placeTypes[place.id_tipo]?.label}
        </p>
      </div>

      {detail && (
        <p className="text-gray-400 text-xs tracking-wide shrink-0">{detail}</p>
      )}
    </button>
  );
}

export default PlaceListItem;
