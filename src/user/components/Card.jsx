import React, { useState, useEffect } from "react";

import { MdOutlineDiscount, MdOutlineDirections } from "react-icons/md";
import { TbLock } from "react-icons/tb";
import { Heart, Ticket } from "lucide-react";
import ButtonPink from "../../shared/components/ButtonPink";
import SwipeSheet from "../../shared/components/SwipeSheet";
import ButtonSoft from "../../shared/components/ButtonSoft";
import { cardBackground } from "../../config/cardStyles";
import { useNavigate } from "react-router-dom";
import { FaHeart } from "react-icons/fa6";
import { addFavorito, removeFavorito } from "../../services/lugar.service";
import { CiShare2 } from "react-icons/ci";

function Card({
  image,
  title,
  slogan,
  tipo,
  promotion,
  onRouteClick,
  minutes,
  km,
  es_premium,
  id_lugar,
  id_usuario,
  favorite,
  slug,
  es_convenio,
  onClose,
}) {
  const [showLoginMsg, setShowLoginMsg] = useState(false);
  const navigate = useNavigate();
  // Estado local para saber si es favorito
  const [isFavorite, setIsFavorite] = useState(favorite);
  const [loadingFav, setLoadingFav] = useState(false);

  // Consultar si el lugar es favorito al montar
  useEffect(() => {
    setIsFavorite(favorite);
  }, [favorite]);

  // Función para agregar/quitar favorito

  const handleFavorite = async () => {
    if (!id_usuario) {
      setShowLoginMsg(true);
      setTimeout(() => setShowLoginMsg(false), 2000);
      return;
    }
    if (loadingFav) return;

    setLoadingFav(true);

    try {
      if (isFavorite) {
        await removeFavorito(id_usuario, id_lugar);
        setIsFavorite(false);
      } else {
        const { error } = await addFavorito(id_usuario, id_lugar);

        if (error && error.code !== "23505") {
        
          console.error(error);
          return;
        }

        setIsFavorite(true);
      }
    } finally {
      setLoadingFav(false);
    }
  };

  // Función para compartir
  const handleShare = async () => {
  const url =
`${window.location.origin}/?place=${slug}`;

  if (navigator.share) {
    await navigator.share({
      title: title,
       text: `Mira este lugar en BiCiMapa`,
      url,
    });
  } else {
    navigator.clipboard.writeText(url);
    alert("Enlace copiado");
  }
};

  // Lógica para tipos usando tipo como objeto
  const tipoNombre = tipo?.nombre?.toLowerCase?.() || "";
  const esBaño = tipoNombre === "baño";
  const esCiclopuerto = tipoNombre === "ciclopuerto";

  // Imagen por tipo
  let imagenMostrar = image;
  if (esBaño) imagenMostrar = "/Tipos/2/tipo2_baño.jpg";
  if (esCiclopuerto) imagenMostrar = "/Tipos/4/tipo4_ciclopuerto.jpg";

  return (
    <SwipeSheet
      onClose={onClose}
      className="relative w-96 md:w-[650px] lg:w-[650px] max-h-[70dvh] overflow-hidden shadow-lg bg-cover bg-center"
      style={cardBackground}
    >
      <div className="overflow-y-auto overscroll-contain scrollbar-hide">
        {/* FOTO */}
        <div className="relative shrink-0">
          <img
            src={imagenMostrar}
            alt={title}
            className="w-full h-44 md:h-64 object-cover"
          />

          {/* Icono de compartir */}
          <button
            onClick={handleShare}
            className="absolute top-3 left-3 flex items-center justify-center w-10 h-10 rounded-full bg-white/90 shadow-md text-xl text-primary hover:text-primary/50"
            aria-label="Compartir lugar"
            title="Compartir lugar"
          >
            <CiShare2 />
          </button>

          {/* Icono de guardar */}
          <button
            onClick={handleFavorite}
            disabled={loadingFav}
            className={`absolute top-3 right-3 flex items-center justify-center w-10 h-10 rounded-full bg-white/90 shadow-md text-xl
              ${isFavorite ? "text-primary" : "text-gray-500"}`}
            aria-label={isFavorite ? "Quitar de guardados" : "Guardar lugar"}
            title={isFavorite ? "Quitar de guardados" : "Guardar lugar"}
          >
            <FaHeart
              className={
                isFavorite ? "fill-primary" : "stroke-gray-400 fill-gray-500"
              }
            />
          </button>
          {showLoginMsg && (
            <span className="absolute top-14 right-3 px-2 py-0.5 rounded-full bg-white/90 text-[10px] text-red-500">
              Inicia sesión
            </span>
          )}
        </div>

        <div className="flex flex-col px-5 pt-4">
          {/* TÍTULO */}
          <p className="text-texto font-semibold text-xl">{title}</p>

          {/* SLOGAN (highlight emocional) */}
          {slogan && (
            <p className="text-[#B57A86]  text-base mt-1 leading-snug line-clamp-2">
              {slogan}
            </p>
          )}

          {/* TIPO Y TIEMPO */}
          <p className="text-gray-500 text-xs mt-2 tracking-wide">
            {tipo?.nombre?.toUpperCase()}
            {minutes && ` · Aprox. ${minutes} min | ${km} km`}
          </p>

          {/* PUEDEN SER VARIAS PROMOCIONES  */}

          {promotion && (
            <div className="relative z-10 flex gap-4 mt-5 px-4 py-1 rounded-xl bg-secundary border-2 border-[#F6B4B7]">
              {/* Overlay solo sobre la promoción */}
              {!es_premium && (
                <div className="absolute inset-0 flex items-center justify-center z-20">
                  <span className="flex gap-2 text-gray-100 text-xs bg-opacity-70 py-1.5 rounded-xl bg-black px-6 font-bold mb-1">
                    <TbLock className="text-2xl" />
                   ¡ Pedalea hasta BiCitas y descubre esta sorpresa!
                  </span>
                </div>
              )}
              <div className=" flex mt-1 items-center justify-center rounded-full bg-primary/20  h-8 w-8">
                <span className="text-primary text-lg">
                  <MdOutlineDiscount />
                </span>
              </div>
              <div className="flex flex-col ">
                <p className="text-texto font-normal text-base">{promotion}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTONES: siempre visibles aunque la descripción sea larga */}
      <div className="shrink-0 px-5 py-5 gap-2 flex justify-center [&_button]:mt-0">
        <ButtonPink
          texto={
            <span className="flex items-center gap-1 whitespace-nowrap">
              <MdOutlineDirections className="w-5 h-5" />
              Cómo llegar
            </span>
          }
          px="px-3"
          onClick={() => onRouteClick()}
        />
        {/* Solo mostrar promociones si NO es baño ni ciclopuerto y es convenio */}
        {!(esBaño || esCiclopuerto || !es_convenio) && (
          <ButtonSoft
            texto={
              <span className="flex items-center gap-1 whitespace-nowrap">
                {es_premium ? (
                  <Ticket className="w-4 h-4" />
                ) : (
                  <TbLock className="w-4 h-4" />
                )}
                Promociones
              </span>
            }
            px="px-3"
            disabled={!es_premium || !id_usuario}
            onClick={() => {
              if (es_premium && id_usuario) navigate(`/promociones/${slug}`);
            }}
          />
        )}
      </div>
    </SwipeSheet>
  );
}

export default Card;
