import React, { useState, useEffect, useRef } from "react";

import { LuCheck, LuClock, LuFlag, LuMapPinCheck, LuSearch, LuStamp } from "react-icons/lu";
import { TbLock } from "react-icons/tb";
import { ChevronDown, ChevronRight, Ticket } from "lucide-react";
import SwipeSheet from "../../shared/components/SwipeSheet";
import ActionTile from "./ActionTile";
import ChallengeInfo from "./ChallengeInfo";
import ExperienceTag from "./ExperienceTag";
import PlaceListItem from "./map/PlaceListItem";
import PassportInfo from "./passport/PassportInfo";
import SocialLink from "./SocialLink";
import PromotionBox from "./PromotionBox";
import TravelModeSelector from "./TravelModeSelector";
import { cardBackground, sandButtonClass } from "../../config/cardStyles";
import { travelModes } from "../../config/travelModes";
import { useNavigate } from "react-router-dom";
import { FaHeart } from "react-icons/fa6";
import { addFavorito, removeFavorito } from "../../services/lugar.service";
import { CiShare2 } from "react-icons/ci";
import { showMessage } from "../../lib/dialogs";
import { countsForChallenge } from "../utils/challengeStatus";

// Tarjeta de un lugar. Al deslizarla hacia arriba muestra la descripción,
// el horario, la red social, la pista, las experiencias, el reto, el pasaporte y
// el siguiente lugar.
// minutes: { bici, pie }, tiempo aproximado para llegar.
// visitStatus: lo que ya hizo aquí en 24 horas, ver getVisitStatus
// stamps: pasaportes vigentes donde participa, ver getPlaceStamps
function Card({
  image,
  title,
  slogan,
  tipo,
  descripcion,
  horario,
  redSocial,
  pista,
  experiencias = [],
  nextPlace,
  onOpenPlace,
  promociones = [],
  reto,
  onOpenChallenge,
  stamps = [],
  accionSello,
  onRegisterVisit,
  visitStatus,
  onRouteClick,
  minutes,
  travelMode,
  onTravelModeChange,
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
  const contentRef = useRef(null);
  // Estado local para saber si es favorito
  const [isFavorite, setIsFavorite] = useState(favorite);
  const [loadingFav, setLoadingFav] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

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
    await showMessage("Enlace copiado");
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

  const otrasPromociones = promociones.slice(1);
  const tieneDetalles = !!(
    descripcion ||
    horario ||
    redSocial ||
    pista ||
    reto ||
    stamps.length ||
    nextPlace ||
    experiencias.length ||
    otrasPromociones.length
  );
  const mostrarPromociones = es_convenio && !esBaño && !esCiclopuerto;
  const selloObtenido = stamps.every(({ obtenido }) => obtenido);
  const puedeVerPromociones = es_premium && id_usuario;
  const puedeCanjear =
    mostrarPromociones &&
    puedeVerPromociones &&
    promociones.length > 0 &&
    !visitStatus.isRedeemed;
  const { label: travelLabel, icon: TravelIcon } = travelModes[travelMode];

  // Despliega la tarjeta o la regresa a su tamaño, desde el inicio del texto
  const toggleExpanded = () => {
    contentRef.current?.scrollTo({ top: 0 });
    setIsExpanded(!isExpanded);
  };

  return (
    <SwipeSheet
      onClose={onClose}
      isExpanded={isExpanded}
      onToggleExpanded={tieneDetalles ? toggleExpanded : undefined}
      className={`relative w-96 md:w-[650px] lg:w-[650px] ${
        isExpanded ? "max-h-[calc(100dvh-10rem)]" : "max-h-[70dvh]"
      } overflow-hidden shadow-lg bg-cover bg-center`}
      style={cardBackground}
    >
      <div ref={contentRef} className="overflow-y-auto overscroll-contain scrollbar-hide">
        {/* FOTO */}
        <div className="relative shrink-0">
          <img
            src={imagenMostrar}
            alt={title}
            className="w-full h-[clamp(5.5rem,17dvh,11rem)] md:h-64 object-cover"
          />

          {/* Icono de compartir */}
          <button
            onClick={handleShare}
            className="absolute top-3 left-3 flex items-center justify-center w-10 h-10 rounded-full bg-white/90 shadow-md text-xl text-texto hover:text-texto/50"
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

        <div className={`flex flex-col px-5 pt-4 ${tieneDetalles ? "pb-2" : "pb-5"}`}>
          {/* TÍTULO */}
          <p className="text-texto font-semibold text-xl">{title}</p>

          {/* SLOGAN (highlight emocional) */}
          {slogan && (
            <p className="text-texto/80 text-base mt-1 leading-snug line-clamp-2">
              {slogan}
            </p>
          )}

          {/* TIPO Y DISTANCIA */}
          <p className="text-gray-500 text-xs mt-2 tracking-wide">
            {tipo?.nombre?.toUpperCase()}
            {km && ` · A ${km} km`}
          </p>

          {/* RETO DEL MES Y SELLO DEL PASAPORTE */}
          {(reto || stamps.length > 0) && (
            <div className="flex flex-wrap gap-2 mt-2">
              {reto && (
                <button
                  type="button"
                  onClick={onOpenChallenge}
                  className="flex items-center gap-1.5 max-w-full px-3 py-1.5 rounded-full bg-white/80 border border-texto/20 text-texto text-xs font-medium"
                >
                  <LuFlag className="shrink-0 text-primary" />
                  <span className="truncate">
                    Parte del reto: {reto.nombre}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
              {stamps.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigate("/pasaporte")}
                  className="flex items-center gap-1.5 max-w-full px-3 py-1.5 rounded-full bg-white/80 border border-texto/20 text-texto text-xs font-medium"
                >
                  <LuStamp className="shrink-0 text-primary" />
                  {selloObtenido ? "Sello obtenido" : "Sello disponible"}
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}
            </div>
          )}

          {/* CÓMO LLEGAR */}
          <div className="mt-3">
            <TravelModeSelector
              value={travelMode}
              onChange={onTravelModeChange}
              minutes={minutes}
            />
          </div>

          {/* ACCIONES */}
          <div className="flex gap-2 mt-3">
            <ActionTile
              principal
              icon={<TravelIcon />}
              label="Llévame"
              ariaLabel={`Llévame ${travelLabel.toLowerCase()}`}
              onClick={() => onRouteClick()}
            />

            {/* Solo mostrar promociones si NO es baño ni ciclopuerto y es convenio */}
            {mostrarPromociones && (
              <ActionTile
                icon={puedeVerPromociones ? <Ticket /> : <TbLock />}
                label="Promociones"
                disabled={!puedeVerPromociones}
                onClick={() => navigate(`/promociones/${slug}`)}
              />
            )}
          </div>

          {/* VISITA YA REGISTRADA */}
          {visitStatus.isVisited && (
            <p className="flex items-center gap-2 mt-2 px-4 py-2 rounded-xl bg-secundary text-primary text-sm leading-snug">
              <LuCheck className="text-lg shrink-0" />
              <span>
                Ya registraste tu visita
                {visitStatus.isRedeemed && " y canjeaste tu promoción"}.
                {puedeCanjear && " Aún puedes canjear tu promoción."}
              </span>
            </p>
          )}

          {/* REGISTRAR VISITA: solo si el lugar tiene una pregunta o su QR */}
          {onRegisterVisit && !visitStatus.isVisited && (
            <button
              type="button"
              onClick={onRegisterVisit}
              className={`flex items-center justify-center gap-2 w-full min-h-11 mt-2 px-4 py-1.5 rounded-xl text-sm font-medium ${sandButtonClass}`}
            >
              <LuMapPinCheck className="text-lg shrink-0 text-primary" />
              Ya llegué, registrar mi visita
            </button>
          )}

          {promociones.length > 0 && (
            <div className="mt-3">
              <PromotionBox
                descripcion={promociones[0].descripcion}
                es_premium={es_premium}
              />
            </div>
          )}

          {/* INFORMACIÓN COMPLETA */}
          <div
            className="grid transition-[grid-template-rows] duration-300 ease-out"
            style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
            inert={!isExpanded}
          >
            <div className="min-h-0 overflow-hidden">
              {otrasPromociones.map((promocion) => (
                <div key={promocion.id} className="mt-2">
                  <PromotionBox
                    descripcion={promocion.descripcion}
                    es_premium={es_premium}
                  />
                </div>
              ))}

              {descripcion && (
                <section className="mt-5">
                  <h3 className="text-texto font-semibold text-base">
                    Sobre este lugar
                  </h3>
                  <p className="mt-1 text-gray-600 text-base leading-snug whitespace-pre-line">
                    {descripcion}
                  </p>
                </section>
              )}

              {horario && (
                <section className="mt-5">
                  <h3 className="text-texto font-semibold text-base">
                    Horario
                  </h3>
                  <p className="mt-1 flex gap-2 text-gray-600 text-base leading-snug whitespace-pre-line">
                    <LuClock className="shrink-0 mt-1 text-primary" />
                    {horario}
                  </p>
                </section>
              )}

              {redSocial && <SocialLink url={redSocial} />}

              {pista && (
                <section className="mt-5">
                  <h3 className="text-texto font-semibold text-base">
                    Descubre este detalle
                  </h3>
                  <p className="mt-1 flex gap-2 text-gray-600 text-base leading-snug">
                    <LuSearch className="shrink-0 mt-1 text-primary" />
                    {pista}
                  </p>
                </section>
              )}

              {experiencias.length > 0 && (
                <section className="mt-5">
                  <h3 className="text-texto font-semibold text-base">
                    Experiencias
                  </h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {experiencias.map((experiencia) => (
                      <ExperienceTag
                        key={experiencia.id}
                        experiencia={experiencia}
                      />
                    ))}
                  </div>
                </section>
              )}

              {reto && (
                <ChallengeInfo
                  reto={reto}
                  idLugar={id_lugar}
                  isLoggedIn={!!id_usuario}
                  onOpen={onOpenChallenge}
                />
              )}

              {stamps.length > 0 && (
                <PassportInfo
                  stamps={stamps}
                  accionSello={accionSello}
                  countsForChallenge={countsForChallenge(reto, id_lugar)}
                  onOpen={() => navigate("/pasaporte")}
                />
              )}

              {nextPlace && (
                <section className="mt-5">
                  <h3 className="text-texto font-semibold text-base">
                    Sigue descubriendo
                  </h3>
                  <div className="mt-2 rounded-xl bg-white/80 border border-texto/20 overflow-hidden">
                    <PlaceListItem
                      place={nextPlace}
                      onClick={() => onOpenPlace(nextPlace)}
                    />
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CONOCER MÁS: siempre visible, aunque el texto se desplace */}
      {tieneDetalles && (
        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={isExpanded}
          className="shrink-0 self-center flex items-center justify-center gap-1 min-h-11 px-4 mb-1 text-sm font-medium text-texto"
        >
          {isExpanded ? "Mostrar menos" : "Conocer más"}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-300 ${
              isExpanded ? "rotate-180" : ""
            }`}
          />
        </button>
      )}
    </SwipeSheet>
  );
}

export default Card;
