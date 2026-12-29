// src/user/components/map/ClusterMarker.jsx

// Marcador que representa a varios lugares cercanos del mismo tipo.
// La etiqueta va fuera del círculo para que este quede en su lugar del mapa
function ClusterMarker({ total, nombre, color, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={`Ver ${total} lugares: ${nombre} y ${total - 1} más`}
    >
      <div className="marker-content relative font-playfair">
        <div
          className="flex items-center justify-center w-10 h-10 rounded-full text-white text-sm font-semibold border-2 border-white shadow-md"
          style={{ backgroundColor: color }}
        >
          {total}
        </div>

        <span
          className="absolute top-full left-1/2 -translate-x-1/2 mt-[3px] px-2 py-[1px] rounded-xl shadow-sm bg-white text-[9px] leading-tight text-center"
          style={{ color }}
        >
          <span className="block max-w-[90px] truncate">{nombre}</span>
          <span className="block whitespace-nowrap">+{total - 1} más</span>
        </span>
      </div>
    </button>
  );
}

export default ClusterMarker;
