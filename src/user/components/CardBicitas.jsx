// src/user/components/CardBicitas.jsx
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { FaInstagram, FaWhatsapp } from "react-icons/fa6";
import { cardBackground } from "../../config/cardStyles";
import { travelModes } from "../../config/travelModes";
import { getWhatsAppUrl } from "../../lib/contacto";
import SwipeSheet from "../../shared/components/SwipeSheet";
import ActionTile from "./ActionTile";
import Progress from "./Progress";
import RouteCard from "./Route/RouteCard";
import RouteDetail from "./Route/RouteDetail";
import TravelModeSelector from "./TravelModeSelector";

// Lo que tarda en desplegarse "Conócenos"
const EXPAND_MS = 300;

const FOTO_INICIAL = "/Logos/image.png";
const MENSAJE_WHATSAPP = "¡Hola! Quiero información para rentar una BiCita.";

// Textos de "Conócenos", en orden
const INFO_SECTIONS = [
  { name: "historia", title: "Nuestra historia" },
  { name: "tipos_bici", title: "Nuestras bicis" },
  { name: "horario", title: "Horario" },
];

// Tarjeta de BiCitas Históricas: quiénes son y las rutas que ofrecen.
// perfil: contenido del panel; lo vacío no se muestra.
// initialRutaId: ruta que se abre con su detalle.
// minutes: { bici, pie } para llegar al local.
// remainingInfo: { minutes, km } que faltan en la ruta en curso
function CardBicitas({
  perfil,
  rutas = [],
  initialRutaId,
  bicitasProgress,
  remainingInfo,
  isLoggedIn,
  minutes,
  travelMode,
  onTravelModeChange,
  onGoToBicitas,
  onStartRoute,
  onClose,
}) {
  const contentRef = useRef(null);
  const infoRef = useRef(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const activeRutaId = bicitasProgress?.ruta?.id;
  const [selectedId, setSelectedId] = useState(initialRutaId);

  const selectedRuta = rutas.find(({ id }) => id === selectedId);
  const { label: travelLabel, icon: TravelIcon } = travelModes[travelMode];
  const fotos = perfil.fotos || [];
  const infoSections = INFO_SECTIONS.filter(({ name }) => perfil[name]);
  const tieneDetalles =
    infoSections.length > 0 || fotos.length > 0 || !!perfil.instagram;

  const total = bicitasProgress?.ruta?.ruta_lugar?.length || 0;
  const completadas = bicitasProgress ? bicitasProgress.puntoActual - 1 : 0;

  // Despliega la tarjeta; al recogerla regresa al inicio
  const toggleExpanded = () => {
    if (isExpanded) contentRef.current?.scrollTo({ top: 0 });
    setIsExpanded(!isExpanded);
  };

  // Al desplegarse muestra "Conócenos"
  useEffect(() => {
    if (!isExpanded) return;

    const timer = setTimeout(
      () =>
        infoRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }),
      EXPAND_MS,
    );

    return () => clearTimeout(timer);
  }, [isExpanded]);

  return (
    <SwipeSheet
      onClose={onClose}
      isExpanded={isExpanded}
      onToggleExpanded={tieneDetalles ? toggleExpanded : undefined}
      className={`relative w-full max-w-[650px] ${
        isExpanded ? "max-h-[calc(100dvh-10rem)]" : "max-h-[70dvh]"
      } overflow-hidden shadow-lg bg-cover bg-center`}
      style={cardBackground}
    >
      <div
        ref={contentRef}
        className="overflow-y-auto overscroll-contain scrollbar-hide"
      >
        {/* PORTADA */}
        <img
          src={perfil.foto_url || FOTO_INICIAL}
          alt="BiCitas Históricas"
          className="w-full h-[clamp(5.5rem,17dvh,11rem)] md:h-64 object-cover"
        />

        <div className={`px-5 ${tieneDetalles ? "pb-2" : "pb-5"}`}>
          <div className="flex gap-3">
            <img
              src="/Logos/logoB2.png"
              alt=""
              className="relative w-16 h-[74px] -mt-7 shrink-0 rounded-xl border-4 border-white bg-white shadow-md"
            />
            <div className="min-w-0 pt-3">
              <p className="text-texto font-semibold text-xl leading-tight">
                BiCitas Históricas
              </p>
              {perfil.frase && (
                <p className="mt-1 text-primary text-sm leading-snug">
                  {perfil.frase}
                </p>
              )}
            </div>
          </div>

          {/* CÓMO LLEGAR Y CONTACTO */}
          <div className="mt-3">
            <TravelModeSelector
              value={travelMode}
              onChange={onTravelModeChange}
              minutes={minutes}
            />
          </div>

          <div className="flex gap-2 mt-3">
            <ActionTile
              principal
              icon={<TravelIcon />}
              label="Llévame"
              ariaLabel={`Llévame a BiCitas ${travelLabel.toLowerCase()}`}
              onClick={onGoToBicitas}
            />
            {perfil.whatsapp && (
              <ActionTile
                icon={<FaWhatsapp className="text-primary" />}
                label="Escríbenos"
                ariaLabel="Escríbenos por WhatsApp"
                onClick={() =>
                  window.open(
                    getWhatsAppUrl(perfil.whatsapp, MENSAJE_WHATSAPP),
                    "_blank",
                    "noopener",
                  )
                }
              />
            )}
          </div>

          {/* RUTA EN CURSO */}
          {total > 0 && (
            <div className="mt-4">
              <Progress
                completadas={completadas}
                total={total}
                mostrarTexto={false}
                mostrarTitulo={false}
                texto="recorridos"
                colorTexto="texto"
                tamanoTexto="sm"
              />
              {remainingInfo.minutes != null && (
                <p className="mt-1 text-xs text-gray-500">
                  Siguiente parada: {remainingInfo.minutes} min
                  {remainingInfo.km != null && ` · ${remainingInfo.km} km`}
                </p>
              )}
            </div>
          )}

          {/* RUTAS */}
          {rutas.length > 0 && (
            <section className="mt-5">
              <h3 className="text-texto font-semibold text-base leading-snug">
                Conoce las rutas que BiCitas tiene para ti
              </h3>
              <div className="flex items-stretch gap-3 mt-2 -mx-5 px-5 scroll-px-5 overflow-x-auto snap-x scrollbar-hide">
                {rutas.map((ruta) => (
                  <RouteCard
                    key={ruta.id}
                    ruta={ruta}
                    isSelected={ruta.id === selectedId}
                    isActive={ruta.id === activeRutaId}
                    onClick={() =>
                      setSelectedId(ruta.id === selectedId ? null : ruta.id)
                    }
                  />
                ))}
              </div>

              {selectedRuta && (
                <RouteDetail
                  key={selectedRuta.id}
                  ruta={selectedRuta}
                  isActive={selectedRuta.id === activeRutaId}
                  isLoggedIn={isLoggedIn}
                  onStart={() => onStartRoute(selectedRuta)}
                  onGoToBicitas={onGoToBicitas}
                />
              )}
            </section>
          )}

          {/* CONÓCENOS */}
          <div
            ref={infoRef}
            className="grid transition-[grid-template-rows] duration-300 ease-out"
            style={{ gridTemplateRows: isExpanded ? "1fr" : "0fr" }}
            inert={!isExpanded}
          >
            <div className="min-h-0 overflow-hidden">
              {infoSections.map(({ name, title }) => (
                <section key={name} className="mt-5">
                  <h3 className="text-texto font-semibold text-base">{title}</h3>
                  <p className="mt-1 text-gray-600 text-base leading-snug whitespace-pre-line">
                    {perfil[name]}
                  </p>
                </section>
              ))}

              {fotos.length > 0 && (
                <div className="flex gap-2 mt-5 -mx-5 px-5 overflow-x-auto scrollbar-hide">
                  {fotos.map((url, index) => (
                    <img
                      key={url}
                      src={url}
                      alt={`BiCitas Históricas, foto ${index + 1}`}
                      loading="lazy"
                      className="w-36 h-36 shrink-0 object-cover rounded-2xl"
                    />
                  ))}
                </div>
              )}

              {perfil.instagram && (
                <a
                  href={`https://www.instagram.com/${perfil.instagram}/`}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center gap-2 w-fit min-h-11 mt-4 text-sm font-medium text-primary"
                >
                  <FaInstagram className="text-xl" />@{perfil.instagram}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CONÓCENOS: siempre visible, aunque el texto se desplace */}
      {tieneDetalles && (
        <button
          type="button"
          onClick={toggleExpanded}
          aria-expanded={isExpanded}
          className="shrink-0 self-center flex items-center justify-center gap-1 min-h-11 px-4 mb-1 text-sm font-medium text-texto"
        >
          {isExpanded ? "Mostrar menos" : "Conócenos"}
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

export default CardBicitas;
