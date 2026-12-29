// src/user/components/map/PlaceMarker.jsx
import { GiDutchBike } from "react-icons/gi";

// Marcador de un lugar. Los lugares con convenio se ven más grandes y con nombre
function PlaceMarker({ place, icon, onClick }) {
  const { nombre, es_convenio, tipo } = place;
  const color = tipo?.color_hex;

  return (
    <button onClick={onClick} aria-label={nombre}>
      <div className="flex flex-col items-center transition-all duration-200 marker-content">
        <div
          className={`relative flex items-center justify-center rounded-full ${
            es_convenio ? " w-9 h-9 shadow-md" : "  w-8 h-8 opacity-80"
          }`}
          style={{
            backgroundColor: es_convenio ? color : "#fff",
            color: es_convenio ? "#fff" : color,
            border: `1px solid ${color}40`,
          }}
        >
          {icon}

          {es_convenio && (
            <span className="absolute font-semibold -top-1 -right-1 text-[12px] bg-white text-[#B57A86] rounded-full px-1 shadow-sm">
              <GiDutchBike />
            </span>
          )}
        </div>

        <div
          className={`rotate-45 -mt-1 ${
            es_convenio ? "w-2 h-2" : "w-1.5 h-1.5 opacity-60"
          }`}
          style={{ backgroundColor: color }}
        />

        {es_convenio && (
          <span
            className="text-[9px] font-playfair mt-[3px] px-2 py-[1px] rounded-full shadow-sm whitespace-nowrap"
            style={{ backgroundColor: "#fff", color }}
          >
            {nombre}
          </span>
        )}
      </div>
    </button>
  );
}

export default PlaceMarker;
