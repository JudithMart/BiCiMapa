import React from "react";
import { GrStatusGood } from "react-icons/gr";
import { formatDate } from "../utils/profileData";

// Lugar dentro del perfil. Con total_visitas muestra cuántas veces se visitó;
// sin él, si ya se visitó o falta
function BoxPlace({
  nombre_lugar,
  imagen_lugar,
  visitado,
  fecha_visita,
  total_visitas,
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl shadow-md p-3 bg-white/90">
      <img
        src={imagen_lugar || "/Tipos/sinTipo/lugarMorelia.jpg"}
        alt=""
        className="w-14 h-14 object-cover rounded-lg shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-texto leading-snug">{nombre_lugar}</p>
        {fecha_visita && (
          <p className="text-xs text-gray-500">
            {total_visitas > 1 ? "Última visita" : "Visitado"} el{" "}
            {formatDate(fecha_visita)}
          </p>
        )}
      </div>
      {total_visitas ? (
        <span className="px-2 py-1 text-xs bg-secundary text-primary rounded font-medium shrink-0">
          {total_visitas} {total_visitas === 1 ? "visita" : "visitas"}
        </span>
      ) : visitado ? (
        <span className="flex items-center gap-1 px-2 py-1 text-xs bg-[#F0FDF4] text-[#16A34A] rounded font-medium shrink-0">
          <GrStatusGood />
          Visitado
        </span>
      ) : (
        <span className="px-2 py-1 text-xs bg-gray-200 text-gray-600 rounded font-medium shrink-0">
          Por visitar
        </span>
      )}
    </div>
  );
}

export default BoxPlace;
