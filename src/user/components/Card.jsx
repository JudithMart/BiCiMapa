import React, { useState, useEffect } from "react";

import { MdOutlineDiscount, MdOutlineDirections } from "react-icons/md";
import { TbLock } from "react-icons/tb";
import { Heart, Ticket } from "lucide-react";
import ButtonPink from "../../shared/components/ButtonPink";
import ButtonGray from "../../shared/components/ButtonGray";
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
   description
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
    <div
      className="relative flex flex-col rounded-3xl px-5
       w-96 md:w-[650px] lg:w-[650px] h-full 
       shadow-lg bg-cover bg-center"
      style={{
        backgroundImage: "url('/Fondos/FondoBicis.jpeg')",
        fontFamily: "Plus Jakarta Sans, sans-serif",
      }}
    >
      {/* Overlay gris semitransparente */}
      <div className="absolute inset-0 bg-secundary bg-opacity-10 rounded-3xl pointer-events-none z-0" />
      
      {/* Icono de compartir */}
      <div className="absolute top-3 flex flex-col items-center">
        <button
          onClick={handleShare}
          className="text-xl text-primary hover:text-primary/50"
          aria-label="Compartir lugar"
          title="Compartir lugar"
        >
          <CiShare2 />
        </button>
      </div>

      {/* Icono de favorito */}
      <div className="absolute top-3 right-5 flex flex-col items-center">
        <button
          onClick={handleFavorite}
          disabled={loadingFav}
          className={`text-xl 
            ${!id_usuario ? "opacity-50 " : ""}
            ${isFavorite ? "text-primary" : "text-gray-500"}`}
          aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
          title={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
        >
          <FaHeart
            className={
              isFavorite ? "fill-primary" : "stroke-gray-400 fill-gray-500"
            }
          />
        </button>
        {showLoginMsg && (
          <span className="absolute text-[10px] text-center flex flex-col text-red-500  py-0.5   ">
           Inicia <span>sesión </span>
          </span>
        )}
      </div>
      <div className="flex gap-4 mt-10 w-full  rounded-2xl z-10 relative">
        <img
          src={imagenMostrar}
          alt={title}
          className="w-24 h-24 md:w-48 md:h-48 object-cover rounded-xl flex-shrink-0"
        />
        <div>
          {/* TÍTULO */}
          <p className="text-texto font-semibold text-xl">{title}</p>

          {/* SLOGAN (highlight emocional) */}
          <p className="text-[#B57A86]  text-base mt-1 leading-snug line-clamp-2">
            {slogan}
          </p>


          {/* TIPO  */}
          <p className="text-gray-400 text-xs mt-2 tracking-wide">
            {tipo?.nombre?.toUpperCase()}
          </p>
          {/* TIEMPO */}
          {minutes && (
            <p className="text-gray-400 text-xs mt-1 tracking-wide">
              Aprox. {minutes} min | {km} km
            </p>
          )}
        </div>
      </div>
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
       <p className="text-gray-600  text-base mt-1 leading-snug line-clamp-4">
            {description}
          </p>

      <div
        className={`z-10 py-5 gap-1 -mt-8 shadow-sm flex justify-center`}
      >
        <ButtonGray
          texto={
            <span className="flex items-center gap-2">
              <MdOutlineDirections className="w-5 h-5" />
              Dirección
            </span>
          }
          px="px-7"
          mt="mt-10"
          onClick={() => onRouteClick()}
        />
        {/* Solo mostrar promociones si NO es baño ni ciclopuerto y es convenio */}
        {!(esBaño || esCiclopuerto || !es_convenio) && (
          <ButtonPink
            texto={
              <span className="flex items-center gap-2">
                {es_premium ? (
                  <Ticket className="w-4 h-4 text-white" />
                ) : (
                  <TbLock className="w-4 h-4 text-white" />
                )}
                Promociones
              </span>
            }
            px="px-5"
            disabled={!es_premium || !id_usuario}
            className={!es_premium || !id_usuario ? "opacity-50 cursor-not-allowed" : ""}
            onClick={() => {
              if (es_premium && id_usuario) navigate(`/promociones/${slug}`);
            }}
          />
        )}
      </div>
    </div>
  );
}

export default Card;
