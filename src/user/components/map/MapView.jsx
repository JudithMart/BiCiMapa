import { useCallback, useRef, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "mapbox-gl/dist/mapbox-gl.css";
import { LocateFixed, Search } from "lucide-react";
import { MdDirectionsBike } from "react-icons/md";
import { GiDutchBike } from "react-icons/gi";
import { useAuth } from "../../../context/AuthContext";
import { placeTypes } from "../../../config/placeTypes";
import { getPlaces, isFavorito } from "../../../services/lugar.service";
import {
  getRutas,
  getActiveRuta,
  getUserRuta,
  createRuta,
  advanceRoute,
  finishRuta,
  cancelRuta,
} from "../../../services/bicitas.service";
import { getNovedadActiva } from "../../../services/new_features.service";

import PlaceListItem from "./PlaceListItem";
import NearbyPlaces from "./NearbyPlaces";
import Card from "./../Card";
import CardBicitas from "./../CardBicitas";

import { estimateRouteInfo } from "./utils/estimateRouteInfo";
import { useRouteTracking } from "./hooks/useRouteTracking";
import { useMapInitialization } from "./hooks/useMapInitialization";
import { useUserLocation } from "./hooks/useUserLocation.jsx";
import { usePlaceMarkers } from "./hooks/usePlaceMarkers.jsx";
import { useBicitasMarker } from "./hooks/useBicitasMarker.jsx";

import { MdOutlineDirections } from "react-icons/md";
import LoadingScreen from "../LoadingScreen.jsx";
import ModalFeatures from "../ModalFeatures.jsx";

import { useMemo } from "react";
import centroMorelia from "../../../assets/geojson/centroMorelia";
import ArrivalToast from "../Route/ArrivalToast.jsx";
import RouteProgressWidget from "../Route/RouteProgressWidget.jsx";

const allende = {
  name: "Allende 527",
  lng: -101.19633730177365,
  lat: 19.701918925746046,
};

function MapView() {
  const location = useLocation();
  const { userData } = useAuth();
  const mapRef = useRef(null);
  const mapContainerRef = useRef(null);
  const [places, setPlaces] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const bicitasProgressRef = useRef(null);
  const [llegaste, setLlegaste] = useState(false);
  const [arrivedPlace, setArrivedPlace] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState(null);

  const bikeIconRef = useRef(null);

  const tipos = [
    {
      id: null,
      label: "Todos",
      icon: placeTypes[7].icon,
      color: "#B57A86",
    },

    ...Object.entries(placeTypes)
      .filter(([id]) => Number(id) !== 8)
      .map(([id, data]) => {
        const ejemplo = places.find((p) => p.id_tipo === Number(id));

        return {
          id: Number(id),
          label: data.label,
          icon: data.icon,

          color: ejemplo?.tipo?.color_hex || "#B57A86",
        };
      }),
  ];

  const visiblePlaces = useMemo(() => {
    return places.filter((place) => {
      if (!place) return false;

      const searchOk = (place.nombre || place.tipo?.label || "")
        .toLowerCase()
        .includes(search.toLowerCase());

      const typeOk = selectedType === null || place.id_tipo === selectedType;

      return searchOk && typeOk;
    });
  }, [places, search, selectedType]);

  const userLocationRef = useRef(null);

  const [selectedPlace, setSelectedPlace] = useState(null);
  // Con un lugar abierto, el mapa deja de centrarse en el usuario
  const placeOpenRef = useRef(false);
  const [showNearby, setShowNearby] = useState(false);
  // Lugar al que se dirige el usuario, para que no se esconda en un grupo
  const [destinoId, setDestinoId] = useState(null);

  useEffect(() => {
    placeOpenRef.current = !!selectedPlace;
  }, [selectedPlace]);

  const userMarkerRef = useRef(null);

  const [showBicitasCard, setShowBicitasCard] = useState(false);
  const [selectedRuta, setSelectedRuta] = useState(null);

  const [mapReady, setMapReady] = useState(false);
  const [locationReady, setLocationReady] = useState(false);

  const getIcon = (type) => {
    const Icon = placeTypes[type]?.icon;

    if (!Icon) return <span>📍</span>;

    return <Icon />;
  };

  // Estado para rutas BiCitas
  const [rutas, setRutas] = useState([]);
  const [bicitasProgress, setBicitasProgress] = useState(null);
  // const rutasCompletadas = await getRutasCompletadas();
  // const completadas = rutasCompletadas.filter(r=>r.completada).length;

  useEffect(() => {
    bicitasProgressRef.current = bicitasProgress;
  }, [bicitasProgress]);

  // Dibujo y avance de las rutas en el mapa
  const {
    remainingInfo,
    drawPlaceRoute,
    drawBicitasLeg,
    hideRoute,
    resetRoute,
    trackUserPosition,
  } = useRouteTracking({ mapRef, userLocationRef, bicitasProgressRef });

  useEffect(() => {
    const fetchRutas = async () => {
      const { rutas, error } = await getRutas();

      if (error) {
        console.error(error);
        return;
      }

      setRutas(rutas);
    };

    fetchRutas();
  }, []);

  const [activeRuta, setActiveRuta] = useState(null);

  // Recupera la ruta activa al entrar o cuando cambia la sesión
  useEffect(() => {
    const fetchData = async () => {
      if (!userData?.id) {
        setActiveRuta(null);
        setBicitasProgress(null);
        resetRoute();
        return;
      }

      const active = await getActiveRuta();

      if (active.ruta) {
        setActiveRuta(active.ruta);
        const rutaActiva = active.ruta;
        const ruta = rutaActiva.ruta;
        const puntoActual = rutaActiva.punto_actual ?? 1;
        const lugarActual =
          ruta?.ruta_lugar?.find((item) => item.orden === puntoActual)?.lugar ||
          null;

        setBicitasProgress({
          usuarioRutaId: rutaActiva.id,
          ruta,
          puntoActual,
          lugarActual,
        });
      } else {
        setActiveRuta(null);
        setBicitasProgress(null);
        setLlegaste(false);
        const all = await getRutas();
        setRutas(all.rutas || []);
      }
    };

    fetchData();
  }, [userData?.id, resetRoute]);

  const rutasMostrar = activeRuta ? [activeRuta.ruta] : rutas;

  // Termina la ruta y vuelve a mostrar las demás en la tarjeta de BiCitas
  const handleFinishRuta = useCallback(async (idUsuarioRuta) => {
    const resultado = await finishRuta(idUsuarioRuta);

    if (!resultado.error) setActiveRuta(null);

    return resultado;
  }, []);

  // Dibuja el tramo hacia la parada actual cada vez que cambia
  useEffect(() => {
    if (!bicitasProgress?.lugarActual || !mapReady) return;

    drawBicitasLeg(bicitasProgress);
  }, [bicitasProgress, userLocation, mapReady, drawBicitasLeg]);

  // Estado para el usuario
  //--------
  const [isFavorite, setIsFavorite] = useState(false);
  //------------
  // Actualizar isFavorite cuando cambie el usuario o el lugar seleccionado
  useEffect(() => {
    const checkFavorite = async () => {
      if (userData?.id && selectedPlace?.id) {
        const { favorito } = await isFavorito(userData.id, selectedPlace.id);
        setIsFavorite(favorito);
      } else {
        setIsFavorite(false);
      }
    };

    checkFavorite();
  }, [userData?.id, selectedPlace?.id]);
  //------------

  // Abre la tarjeta de un lugar y acerca el mapa a él
  const handleOpenPlace = (place) => {
    setShowNearby(false);
    setSelectedPlace(place);

    mapRef.current?.flyTo({
      center: [place.longitud, place.latitud],
      zoom: 17,
    });
  };
  //------------

  const handleDrawRoute = async (place) => {
    if (!userLocationRef.current || !mapRef.current) {
      alert("Ubicación no disponible");
      return;
    }

    setSelectedPlace(null);
    // cerrar modal de novedades si está abierto
    setShowNovedad(false);

    const dibujada = await drawPlaceRoute(place);

    if (!dibujada) {
      alert("No se pudo calcular la ruta, intenta de nuevo.");
      return;
    }

    setDestinoId(place.id ?? null);
  };
  //------------
  const handleGoToAllende = async () => {
    setShowBicitasCard(false);

    await handleDrawRoute({
      nombre: "Allende 527",
      longitud: allende.lng,
      latitud: allende.lat,
      tipo: { color_hex: "#B57A86" },
    });
  };
  //------------

  const handleDrawBicitasRoute = async (ruta) => {
    setShowBicitasCard(false);
    setLlegaste(false);

    let progreso = await getUserRuta(ruta.id);

    if (!progreso.data) {
      const creada = await createRuta(ruta.id);

      if (!creada.data) {
        console.log(creada.error);
        return;
      }

      progreso = {
        data: creada.data,
      };
    }

    const progresoData = progreso.data;
    const rutaOrdenada = [...ruta.ruta_lugar].sort((a, b) => a.orden - b.orden);
    const lugarActual = rutaOrdenada[progresoData.punto_actual - 1];

    const nuevoProgreso = {
      usuarioRutaId: progresoData.id,

      ruta,

      puntoActual: progresoData.punto_actual,

      lugarActual: lugarActual.lugar,
    };

    bicitasProgressRef.current = nuevoProgreso;
    setBicitasProgress(nuevoProgreso);

    // "Continuar ruta" vuelve a mostrar el trazo aunque se haya borrado
    await drawBicitasLeg(nuevoProgreso, { redibujar: true });
  };

  //------------
  const handleCancelRuta = async () => {
    if (!bicitasProgress?.usuarioRutaId) return;

    const confirmado = window.confirm(
      "¿Seguro que quieres cancelar esta ruta? Perderás tu avance actual.",
    );

    if (!confirmado) return;

    const { error } = await cancelRuta(bicitasProgress.usuarioRutaId);

    if (error) {
      console.error(error);
      alert("No se pudo cancelar la ruta, intenta de nuevo.");
      return;
    }

    // Limpiar estado local
    setBicitasProgress(null);
    setActiveRuta(null);
    setLlegaste(false);
    setArrivedPlace(null);
    setShowBicitasCard(false);
    setSelectedRuta(null);

    // Limpiar mapa
    resetRoute();

    // Refrescar lista de rutas disponibles (ahora sin ninguna "activa")
    const all = await getRutas();
    setRutas(all.rutas || []);
  };

  //------------
  // Tiempo y distancia aproximados hacia el lugar seleccionado
  const routeInfo = useMemo(
    () =>
      estimateRouteInfo(
        userLocation,
        selectedPlace && [selectedPlace.longitud, selectedPlace.latitud],
      ),
    [userLocation, selectedPlace],
  );

  //------------

  useMapInitialization({
    mapRef,
    mapContainerRef,
    center: [allende.lng, allende.lat],
    setMapReady,
  });
  //------------
  //CENTRO DE MORELIA
  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;

    const addCentro = () => {
      if (map.getSource("centro-morelia")) return;

      map.addSource("centro-morelia", {
        type: "geojson",
        data: centroMorelia,
      });

      // relleno
      map.addLayer({
        id: "centro-morelia-fill",
        type: "fill",
        source: "centro-morelia",
        paint: {
          "fill-color": "#F6D6D6",
          "fill-opacity": 0.25,
        },
      });

      // borde
      map.addLayer({
        id: "centro-morelia-outline",
        type: "line",
        source: "centro-morelia",
        paint: {
          "line-color": "#FDF4F3",
          "line-width": 3,
        },
      });
    };

    if (map.isStyleLoaded()) {
      addCentro();
    } else {
      map.once("load", addCentro);
    }
  }, [mapReady]);
  //------------
  useBicitasMarker({
    mapRef,
    coordinates: [allende.lng, allende.lat],
    onClick: () => setShowBicitasCard(true),
  });

  // Si la URL tiene ?goto=allende, centrar y mostrar la card
  // Detectar query param y activar estado
  // Detectar query param
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    if (params.get("goto") === "allende") {
      const timeoutId = window.setTimeout(() => {
        setShowBicitasCard(true);

        if (mapRef.current) {
          mapRef.current.flyTo({
            center: [allende.lng, allende.lat],
            zoom: 17,
            speed: 1.2,
          });
        }
      }, 500);

      return () => window.clearTimeout(timeoutId);
    }
  }, [location.search]);
  //------------

  useUserLocation({
    mapRef,
    userLocationRef,
    setUserLocation,
    bicitasProgressRef,
    setLlegaste,
    userMarkerRef,
    setLocationReady,
    locationReady,
    mapReady,
    setBicitasProgress,
    advanceRoute,
    finishRuta: handleFinishRuta,
    bikeIconRef,
    setArrivedPlace,
    trackUserPosition,
    resetRoute,
    placeOpenRef,
  });
  //------------
  usePlaceMarkers({
    mapRef,
    mapReady,
    places: visiblePlaces,
    fixedPlaceId: destinoId ?? bicitasProgress?.lugarActual?.id,
    getIcon,
    onSelectPlace: setSelectedPlace,
  });

  //------------

  useEffect(() => {
    const fetchPlaces = async () => {
      const { places, error } = await getPlaces();

      if (error) {
        console.error(error);
        return;
      }

      setPlaces(places);
    };

    fetchPlaces();
  }, []);

  //------------
  //Buscador
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const slug = params.get("place");

    if (!slug || places.length === 0) return;

    const place = places.find((p) => p.slug === slug);

    if (!place) return;

    const timeoutId = window.setTimeout(() => {
      setSelectedPlace(place);

      if (mapRef.current) {
        mapRef.current.flyTo({
          center: [place.longitud, place.latitud],
          zoom: 17,
          speed: 1.2,
        });
      }
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [places, location.search]);

  //------------
  //Novedades BiCitas activas
  const [novedades, setNovedades] = useState(null);
  const [showNovedad, setShowNovedad] = useState(false);

  useEffect(() => {
    const fetchNovedad = async () => {
      const { data } = await getNovedadActiva();

      if (data) {
        setNovedades(data);

        // Si se abrió el enlace de un lugar, la novedad no debe taparlo
        const abreLugar = new URLSearchParams(window.location.search).has(
          "place",
        );

        setShowNovedad(!abreLugar);
      }
    };

    fetchNovedad();
  }, []);

  //------------
  //MAPA BUSCAR LUGARES

  return (
    <>
      {/* BUSCADOR */}

      <div className="fixed top-10 left-4 right-4 z-50 flex justify-center">
        <div className="w-full max-w-xl">
          <div className=" flex items-center bg-white/95 backdrop-blur-md rounded-full px-5 py-3 shadow-xl">
            <Search className="w-5 h-5 text-gray-400 ml-2" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Explora Morelia..."
              className=" ml-3 flex-1 outline-none bg-transparent"
            />
            <button
              onClick={() =>
                handleDrawRoute({
                  nombre: "Allende 527",
                  longitud: allende.lng,
                  latitud: allende.lat,
                  tipo: { color_hex: "#B57A86" },
                })
              }
              className="ml-3 inline-flex items-center gap-2 rounded-full bg-[#B57A86] px-4 py-2 text-white font-semibold shadow-md shadow-[#B57A86]/25 transition-transform hover:-translate-y-0.5"
            >
              <MdOutlineDirections className="h-3 w-3" />
              <p className="text-xs md:text-sm font-normal">BiCitas</p>
            </button>
          </div>
        </div>
      </div>

      {/* RESULTADOS DE BÚSQUEDA */}
      {search.length > 0 && (
        <div className=" fixed top-28 left-4 right-4 z-50 flex justify-center">
          <div className=" w-full max-w-xl bg-white rounded-3xl shadow-xl overflow-hidden border border-white/70">
            {visiblePlaces
              .slice(0, 6)

              .map((place) => (
                <PlaceListItem
                  key={place.id}
                  place={place}
                  onClick={() => {
                    handleOpenPlace(place);
                    setSearch("");
                  }}
                />
              ))}
          </div>
        </div>
      )}
      {/* TIPOS DE LUGARES */}
      <div className=" fixed top-28  z-40 overflow-x-auto scrollbar-hide left-4 right-4 md:items-center flex md:justify-center">
        <div className="flex gap-2 w-max  ">
          {tipos.map((tipo) => {
            const Icon = tipo.icon;

            return (
              <button
                key={tipo.id}
                onClick={() => {
                  setSelectedType(selectedType === tipo.id ? null : tipo.id);
                  hideRoute();
                  setDestinoId(null);
                }}
                className="flex items-center gap-2 px-5 py-2 rounded-full "
                style={{
                  backgroundColor:
                    selectedType === tipo.id
                      ? tipo.color
                      : "rgba(255,255,255,.95)",
                  color: selectedType === tipo.id ? "#fff" : "#555",
                  border: `1px solid ${tipo.color}30`,
                }}
              >
                <Icon />

                <span className="text-xs font-medium">{tipo.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* BOTÓN CERCA DE TI */}
      <button
        onClick={() => setShowNearby(true)}
        className={`fixed right-4 z-40 flex items-center justify-center w-12 h-12 rounded-full bg-white/95 text-[#B57A86] shadow-xl ${
          bicitasProgress ? "bottom-44" : "bottom-28"
        }`}
        aria-label="Cerca de ti"
        title="Cerca de ti"
      >
        <LocateFixed className="w-5 h-5" />
      </button>

      {showNearby && (
        <NearbyPlaces
          places={visiblePlaces}
          userLocation={userLocation}
          onSelectPlace={handleOpenPlace}
          onClose={() => setShowNearby(false)}
        />
      )}

      {/* MAPA */}

      <div ref={mapContainerRef} className="w-full h-[100dvh]" />
      {!mapReady && <LoadingScreen />}
      {/* {(!mapReady || !locationReady) && (
        <LoadingScreen status={mapReady ? locationStatus : "waiting"} />
      )} */}

      {/*Modal Features */}
      {showNovedad && novedades && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          onClick={() => setShowNovedad(false)}
        >
          <div
            className="w-full max-w-[650px]"
            onClick={(e) => e.stopPropagation()}
          >
            <ModalFeatures
              novedades={novedades}
              onRouteClickDirection={handleGoToAllende}
            />
          </div>
        </div>
      )}

      {/* TEXTURA (overlay) */}
      <div className="pointer-events-none absolute inset-0 bg-noise opacity-[100]" />

      {/* CARD OVERLAY */}
      {selectedPlace && (
        <>
          {/* Overlay para cerrar la Card al hacer click fuera */}
          <div
            className="fixed inset-0 z-40 "
            onClick={() => setSelectedPlace(null)}
          />
          <div className="fixed bottom-28 left-0 right-0 z-50 flex justify-center px-4 animate-slide-up">
            <div
              className="w-full flex justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <Card
                image={
                  selectedPlace.imagen_url || "/Tipos/sinTipo/lugarMorelia.jpg"
                }
                title={selectedPlace.nombre}
                slogan={selectedPlace.slogan}
                tipo={selectedPlace.tipo || {}}
                es_convenio={selectedPlace.es_convenio}
                direction={selectedPlace.direccion}
                promotion={
                  selectedPlace.promocion?.length
                    ? selectedPlace.promocion[0].descripcion
                    : null
                }
                onClose={() => setSelectedPlace(null)}
                onRouteClick={() => handleDrawRoute(selectedPlace)}
                minutes={routeInfo.minutes}
                km={routeInfo.km}
                es_premium={userData?.es_premium}
                id_usuario={userData?.id}
                id_lugar={selectedPlace.id}
                favorite={isFavorite}
                slug={selectedPlace.slug}
              />
            </div>
          </div>
        </>
      )}

      {/* WIDGET DE PROGRESO — visible siempre que haya ruta activa y la card grande esté cerrada */}
      {bicitasProgress && !showBicitasCard && (
        <RouteProgressWidget
          bicitasProgress={bicitasProgress}
          onClick={() => setShowBicitasCard(true)}
           onCancel={handleCancelRuta}
        />
      )}

      {/* TOAST DE LLEGADA */}
      <ArrivalToast
        arrivedPlace={arrivedPlace}
        nextPlaceName={bicitasProgress?.lugarActual?.nombre}
        onDone={() => setArrivedPlace(null)}
      />
      {/* CARD BiCitas */}
      {showBicitasCard && (
        <div
          className="fixed inset-0 z-50"
          onClick={() => {
            setShowBicitasCard(false);
            setSelectedRuta(null);
          }}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/10" />

          {/* CONTENEDOR */}
          <div
            className="
        absolute inset-x-0 bottom-0
        flex justify-center
        px-3
        pb-28
        pt-4
      "
          >
            <div
              className="w-full max-w-[650px]"
              onClick={(e) => e.stopPropagation()}
            >
              <CardBicitas
                rutas={rutasMostrar}
                onRouteClick={handleDrawBicitasRoute}
                onRouteClickDirection={handleGoToAllende}
                bicitasProgress={bicitasProgress}
                llegaste={llegaste}
                lugares={
                  selectedRuta
                    ? selectedRuta.ruta_lugar?.map((rl) => rl.lugar) || []
                    : []
                }
                minutes={remainingInfo.minutes}
                km={remainingInfo.km}
                userData={userData}
                onClose={() => {
                  setShowBicitasCard(false);
                  setSelectedRuta(null);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default MapView;
