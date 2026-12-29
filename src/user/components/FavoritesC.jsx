import React from "react";
import { useNavigate } from "react-router-dom";
import SavedPlaceCard from "./SavedPlaceCard";
import ButtonPink from "../../shared/components/ButtonPink";

// Imagen del lugar, o la de su tipo cuando es baño o ciclopuerto
const getPlaceImage = (lugar) => {
  const tipoNombre = lugar.tipo?.nombre?.toLowerCase() || "";

  if (tipoNombre === "baño") return "/Tipos/2/tipo2_baño.jpg";
  if (tipoNombre === "ciclopuerto") return "/Tipos/4/tipo4_ciclopuerto.jpg";

  return lugar.imagen_url || "/Tipos/sinTipo/lugarMorelia.jpg";
};

// Pantalla "Guardados". lugaresGuardados es null mientras se cargan
function FavoritesC({ lugaresGuardados, isLoggedIn, onRemove }) {
  const navigate = useNavigate();

  return (
    <div
      className="flex flex-col h-dvh bg-cover bg-center"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
      {/* HEADER  */}
      <div className="py-8 mt-1 w-full bg-[#ffffff]/75 flex items-center rounded-b-2xl shadow-lg">
        <div className="rounded-full w-40 h-[85px]">
          <img className="h-full w-full" src="\Avatar\Avatar.png" />
        </div>
        <div className="-ml-5 text-2xl font-bold tracking-wider">
          <p className="text-texto ">Tus lugares </p>
          <p className="text-primary font-light"> guardados</p>
        </div>
      </div>
      {/* LISTA */}
      <div className="flex-1 overflow-y-auto px-3 py-5 mt-4 pb-24">
        <div className="flex flex-col gap-y-2">
          {lugaresGuardados?.map((lugar) => (
            <SavedPlaceCard
              key={lugar.id}
              lugar={{ ...lugar, imagen: getPlaceImage(lugar) }}
              onOpen={() => navigate(`/mapa?place=${lugar.slug}`)}
              onRemove={() => onRemove(lugar.id)}
            />
          ))}

          {lugaresGuardados?.length === 0 && (
            <div className="rounded-xl shadow-md p-5 bg-white/90 text-center">
              <p className="text-texto font-semibold text-base">
                Aún no tienes lugares guardados
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {isLoggedIn
                  ? "Toca el corazón de un lugar en el mapa para encontrarlo aquí."
                  : "Inicia sesión y toca el corazón de un lugar en el mapa para encontrarlo aquí."}
              </p>
              <ButtonPink
                texto="Explorar el mapa"
                onClick={() => navigate("/mapa")}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FavoritesC;
