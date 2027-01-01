// src/user/components/ProgressBar.jsx
import { LuBike } from "react-icons/lu";

// bici: tamaño del ícono. alto: incluye la línea y la bici que va sobre ella
const TAMANOS = {
  normal: { bici: 20, alto: "h-6", linea: "h-1.5", apoyo: "bottom-1" },
  grande: { bici: 32, alto: "h-8", linea: "h-4", apoyo: "bottom-0" },
};

// Línea de avance con una bici en el punto al que se ha llegado.
// Se usa en rutas, planes, retos y pasaportes
function ProgressBar({ value, total, label = "Avance", tamano = "normal" }) {
  const porcentaje =
    total > 0 ? Math.min(100, Math.round((value * 100) / total)) : 0;
  const { bici, alto, linea, apoyo } = TAMANOS[tamano];

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={porcentaje}
      className={`relative flex items-end w-full ${alto}`}
    >
      <div className={`w-full rounded-full bg-gray-200 ${linea}`}>
        <div
          className="h-full rounded-full bg-primary/60 transition-all duration-500"
          style={{ width: `${porcentaje}%` }}
        />
      </div>

      {/* Sin salirse de la línea al empezar ni al terminar */}
      <LuBike
        size={bici}
        aria-hidden="true"
        className={`absolute ${apoyo} text-primary drop-shadow-lg transition-all duration-500`}
        style={{
          left: `clamp(0px, calc(${porcentaje}% - ${bici / 2}px), calc(100% - ${bici}px))`,
        }}
      />
    </div>
  );
}

export default ProgressBar;
