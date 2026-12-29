// src/user/components/SavedPlaceCard.jsx
import { FaHeart } from "react-icons/fa6";

// Tarjeta de un lugar guardado: abre el lugar en el mapa o lo quita de la lista
function SavedPlaceCard({ lugar, onOpen, onRemove }) {
  const { nombre, tipo, imagen, es_convenio, total_promociones } = lugar;

  return (
    <div className="flex items-center gap-2 rounded-xl shadow-md p-3 bg-white/90 w-full">
      <button
        type="button"
        onClick={onOpen}
        className="flex flex-1 min-w-0 items-center gap-4 text-left transition-transform duration-150 active:scale-95 focus:outline-none"
      >
        <img
          src={imagen}
          alt={nombre}
          className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
        />

        <div className="flex flex-col items-start min-w-0">
          <p className="text-texto font-semibold text-base line-clamp-2">
            {nombre || "Lugar sin nombre"}
          </p>
          <p
            className="text-sm font-light uppercase"
            style={{ color: tipo?.color_hex }}
          >
            {tipo?.nombre}
          </p>
          {es_convenio && total_promociones > 0 && (
            <span className="mt-1 px-2 py-1 text-xs text-[#16A34A] bg-[#F0FDF4] font-medium rounded">
              {total_promociones}{" "}
              {total_promociones === 1 ? "promoción" : "promociones"}
            </span>
          )}
        </div>
      </button>

      <button
        type="button"
        onClick={onRemove}
        className="flex items-center justify-center w-10 h-10 text-xl text-primary shrink-0"
        aria-label={`Quitar ${nombre} de guardados`}
        title="Quitar de guardados"
      >
        <FaHeart />
      </button>
    </div>
  );
}

export default SavedPlaceCard;
