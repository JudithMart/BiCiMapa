import { useCallback, useRef, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "mapbox-gl/dist/mapbox-gl.css";
import { Search } from "lucide-react";
import { LuListChecks } from "react-icons/lu";
import { MdDirectionsBike } from "react-icons/md";
import { GiDutchBike } from "react-icons/gi";
import { useAuth } from "../../../context/AuthContext";
import { placeTypes } from "../../../config/placeTypes";
import {
  getPlaceById,
  getPlaces,
  isFavorito,
} from "../../../services/lugar.service";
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
import ProfileButton from "../ProfileButton";
import FilterBar from "./FilterBar";
import NearbyPlaces from "./NearbyPlaces";
import PlacesSheet from "./PlacesSheet";
import Card from "./../Card";
import ChallengeSheet from "./ChallengeSheet";
import VisitSheet from "./VisitSheet";
import CardBicitas from "./../CardBicitas";
import ActivePlanSheet from "../plan/ActivePlanSheet";
import PlansSheet from "../plan/PlansSheet";

import { estimateRouteInfo } from "./utils/estimateRouteInfo";
import { buildMapFilters } from "./utils/mapFilters";
import { getNextPlace } from "./utils/getNextPlace";
import { getPlaceStamps } from "../../utils/passportProgress";
import { getSheetOffset } from "./utils/sheetOffset";
import { sortByDistance } from "./utils/sortByDistance";
import { useExperiencias } from "../../../shared/hooks/useExperiencias";
import { useMonthlyChallenge } from "../../hooks/useMonthlyChallenge";
import { usePassports } from "../../hooks/usePassports";
import { useActivePlan } from "../../hooks/useActivePlan";
import { usePlanner } from "../../hooks/usePlanner";
import { useNearbyVisit } from "../../hooks/useNearbyVisit";
import { useVisitMethods } from "../../hooks/useVisitMethods";
import { getVisitStatus } from "../../utils/visitStatus";
import { useTravelMode } from "../../hooks/useTravelMode";
import { useBicitasPerfil } from "../../hooks/useBicitasPerfil";
import { useRouteTracking } from "./hooks/useRouteTracking";
import { useMapInitialization } from "./hooks/useMapInitialization";
import { useUserLocation } from "./hooks/useUserLocation.jsx";
import { usePlaceMarkers } from "./hooks/usePlaceMarkers.jsx";
import { useDestinationMarker } from "./hooks/useDestinationMarker";
import { useBicitasMarker } from "./hooks/useBicitasMarker.jsx";

import LoadingScreen from "../LoadingScreen.jsx";
import ModalFeatures from "../ModalFeatures.jsx";
import ReactivatePremium from "../ReactivatePremium";
import {
  isNovedadSeen,
  isReactivationSeen,
  markNovedadSeen,
  markReactivationSeen,
} from "../../utils/seenNotices";

import { useMemo } from "react";
import centroMorelia from "../../../assets/geojson/centroMorelia";
import ArrivalToast from "../Route/ArrivalToast.jsx";
import ExperienceRouteBar from "../Route/ExperienceRouteBar";
import ProgressWidget from "../Route/ProgressWidget";
import RouteProgressWidget from "../Route/RouteProgressWidget.jsx";
import { allende } from "../../../config/bicitasLocation";
import { askConfirmation, showMessage } from "../../../lib/dialogs";
import { getPendingVisitCode } from "../../../lib/visitaPendiente";
import { travelModes } from "../../../config/travelModes";
import { formatMinutes } from "../../../lib/tiempo";


// Siempre la misma lista vacía, para no redibujar los marcadores
const SIN_LUGARES = [];

function MapView({ onLoginClick, onRegisterClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { userData } = useAuth();
  const esPremium = !!userData?.es_premium;
  // Ir en bici o a pie, para los tiempos y las rutas a un lugar
  const [travelMode, setTravelMode] = useTravelMode();
  const mapRef = useRef(null);
  const mapContainerRef = useRef(null);
  const [places, setPlaces] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const bicitasProgressRef = useRef(null);
  const [arrivedPlace, setArrivedPlace] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedFilterId, setSelectedFilterId] = useState(null);

  const bikeIconRef = useRef(null);

  const experiencias = useExperiencias();
  const [rutas, setRutas] = useState([]);
  const bicitasPerfil = useBicitasPerfil();

  const filters = useMemo(
    () => buildMapFilters(places, experiencias, rutas, esPremium),
    [places, experiencias, rutas, esPremium],
  );

  const selectedFilter = useMemo(
    () =>
      [
        ...filters.principales,
        ...filters.experiencias,
        ...filters.servicios,
      ].find(({ id }) => id === selectedFilterId),
    [filters, selectedFilterId],
  );

  const visiblePlaces = useMemo(() => {
    return places.filter((place) => {
      if (!place) return false;

      const searchOk = (place.nombre || place.tipo?.label || "")
        .toLowerCase()
        .includes(search.toLowerCase());

      const filterOk = !selectedFilter || selectedFilter.matches(place);

      return searchOk && filterOk;
    });
  }, [places, search, selectedFilter]);

  const userLocationRef = useRef(null);

  const [selectedPlace, setSelectedPlace] = useState(null);
  // Con un lugar abierto, el mapa deja de centrarse en el usuario
  const placeOpenRef = useRef(false);
  // "Cerca de ti" se abre desde la barra inferior, ver Navbar
  const showNearby = !!location.state?.showNearby;
  const [wasNearbyOpen, setWasNearbyOpen] = useState(showNearby);

  const closeNearbyPlaces = () =>
    navigate(location.pathname + location.search, { replace: true });
  // Lugares del grupo que se tocó en el mapa
  const [clusterPlaces, setClusterPlaces] = useState(null);
  const {
    reto: retoDelMes,
    visitas,
    joinChallenge,
    refreshChallenge,
  } = useMonthlyChallenge(userData);
  // Con el Premium terminado solo queda el mapa: sin reto, visitas ni rutas
  const premiumVencido = !!userData?.premium_vencido;
  const reto = premiumVencido ? null : retoDelMes;
  const { passports, refreshStamps } = usePassports(userData?.id);
  const placeVisitMethods = useVisitMethods(
    premiumVencido ? null : selectedPlace?.id,
  );
  const { nearbyPlace, closeNearby } = useNearbyVisit({
    userLocation,
    places,
    visitas,
  });
  // Solo hay un aviso a la vez, y el de llegada va primero
  const noticePlace = arrivedPlace ?? nearbyPlace;
  const noticeVisitMethods = useVisitMethods(
    premiumVencido ? null : noticePlace?.id,
  );
  // Si ya registró su visita, el aviso de llegada no la vuelve a pedir
  const canRegisterNotice =
    !!noticeVisitMethods && !getVisitStatus(visitas, noticePlace?.id).isVisited;
  // Planes: las recomendaciones y el que la persona está siguiendo
  const [showPlans, setShowPlans] = useState(false);
  const planner = usePlanner({
    places,
    experiencias,
    visitas,
    esPremium,
    start: userLocation ?? [allende.lng, allende.lat],
    travelMode,
  });
  const { activePlan, isFinished, startPlan, completeStop, endPlan } =
    useActivePlan();
  const planStops = useMemo(
    () =>
      (activePlan?.stopIds ?? [])
        .map((id) => ({ place: places.find((place) => place.id === id) }))
        .filter(({ place }) => place),
    [activePlan, places],
  );
  // Si un lugar del plan ya no está disponible, el plan no se puede seguir
  const isFollowingPlan =
    !!activePlan &&
    !isFinished &&
    !premiumVencido &&
    planStops.length === activePlan.stopIds.length;
  const planPlace = isFollowingPlan
    ? planStops[activePlan.current].place
    : null;
  const [reactivationClosed, setReactivationClosed] =
    useState(isReactivationSeen);
  const showReactivation = premiumVencido && !reactivationClosed;

  const closeReactivation = () => {
    markReactivationSeen();
    setReactivationClosed(true);
    // La novedad espera a la próxima visita: no salen dos avisos seguidos
    setShowNovedad(false);
  };

  const openReactivation = () => {
    setSelectedPlace(null);
    setShowBicitasCard(false);
    setReactivationClosed(false);
  };
  // Visita que se está registrando: { place, methods, qrCode }
  const [visitToRegister, setVisitToRegister] = useState(null);
  // El perfil abre el reto con /mapa?reto=1
  const [showChallenge, setShowChallenge] = useState(() =>
    new URLSearchParams(window.location.search).has("reto"),
  );
  // Lugar elegido con "Llévame", con la forma de llegar en travelMode
  const [destino, setDestino] = useState(null);
  const destinoId = destino?.id;

  useEffect(() => {
    placeOpenRef.current = !!selectedPlace;
  }, [selectedPlace]);

  const userMarkerRef = useRef(null);

  const [showBicitasCard, setShowBicitasCard] = useState(false);
  // Ruta que se abre con su detalle en la tarjeta de BiCitas
  const [selectedRuta, setSelectedRuta] = useState(null);

  const openBicitasCard = (ruta = null) => {
    setSelectedRuta(ruta);
    setShowBicitasCard(true);
  };

  const [mapReady, setMapReady] = useState(false);
  const [locationReady, setLocationReady] = useState(false);

  const getIcon = (type) => {
    const Icon = placeTypes[type]?.icon;

    if (!Icon) return <span>📍</span>;

    return <Icon />;
  };

  // Estado para rutas BiCitas
  const [bicitasProgress, setBicitasProgress] = useState(null);
  // const rutasCompletadas = await getRutasCompletadas();
  // const completadas = rutasCompletadas.filter(r=>r.completada).length;

  useEffect(() => {
    bicitasProgressRef.current = bicitasProgress;
  }, [bicitasProgress]);

  // Llegada al lugar elegido con "Llévame"
  const handlePlaceArrival = useCallback((place) => {
    setDestino(null);
    setArrivedPlace(place);
    completeStop(place.id);
  }, [setArrivedPlace, setDestino, completeStop]);

  const noticePlaceId = noticePlace?.id;

  // Al cerrarlo, tampoco se repite como aviso de lugar cercano
  const closeArrival = useCallback(() => {
    if (noticePlaceId) closeNearby(noticePlaceId);
    setArrivedPlace(null);
  }, [noticePlaceId, closeNearby, setArrivedPlace]);

  // Dibujo y avance de las rutas en el mapa
  const {
    remainingInfo,
    drawPlaceRoute,
    drawBicitasLeg,
    hideRoute,
    resetRoute,
    trackUserPosition,
  } = useRouteTracking({
    mapRef,
    userLocationRef,
    bicitasProgressRef,
    onPlaceArrival: handlePlaceArrival,
  });

  // Se vuelven a pedir si cambia la sesión o el Premium, por las que tienen
  // candado
  useEffect(() => {
    let isCurrent = true;

    const fetchRutas = async () => {
      const { rutas, error } = await getRutas();

      if (error) {
        console.error(error);
        return;
      }

      if (isCurrent) setRutas(rutas);
    };

    fetchRutas();

    return () => {
      isCurrent = false;
    };
  }, [userData?.id, esPremium]);

  // Recupera la ruta activa al entrar o cuando cambia la sesión
  useEffect(() => {
    const fetchData = async () => {
      if (!userData?.id || premiumVencido) {
        setBicitasProgress(null);
        resetRoute();
        return;
      }

      const active = await getActiveRuta();

      if (active.ruta) {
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
        setBicitasProgress(null);
      }
    };

    fetchData();
  }, [userData?.id, premiumVencido, resetRoute]);

  // La ruta en curso va primero, aunque ya no esté activa en el panel
  const rutaEnCurso = bicitasProgress?.ruta;
  const rutasMostrar = rutaEnCurso
    ? [
        rutas.find(({ id }) => id === rutaEnCurso.id) ?? rutaEnCurso,
        ...rutas.filter(({ id }) => id !== rutaEnCurso.id),
      ]
    : rutas;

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
    if (showNearby) closeNearbyPlaces();
    setClusterPlaces(null);
    setShowChallenge(false);
    setShowPlans(false);
    setArrivedPlace(null);
    setSelectedPlace(place);

    mapRef.current?.flyTo({
      center: [place.longitud, place.latitud],
      zoom: 17,
      offset: getSheetOffset(),
    });
  };

  // Abre el registro de la visita a un lugar. qrCode: si ya se leyó su QR.
  // Sin cuenta se puede registrar una; para las demás hay que crearla
  const handleRegisterVisit = async (place, methods, qrCode) => {
    if (!userData?.id && getPendingVisitCode()) {
      const quiereCuenta = await askConfirmation(
        "Ya tienes una visita guardada. Crea tu cuenta para conservarla y registrar más.",
        { confirmLabel: "Crear mi cuenta", cancelLabel: "Ahora no" },
      );

      if (quiereCuenta) onRegisterClick();
      return;
    }

    closeNearby(place.id);
    setVisitToRegister({ place, methods, qrCode });
    setSelectedPlace(null);
    setArrivedPlace(null);
  };

  // Abre el registro al leer el QR de visita con la cámara del celular
  const openScannedVisitRef = useRef(null);

  useEffect(() => {
    openScannedVisitRef.current = (place, qrCode) => {
      // Sin el código en la dirección, recargar no vuelve a abrir el registro
      navigate("/mapa", { replace: true });
      handleRegisterVisit(place, null, qrCode);
    };
  });

  const handleDrawRoute = async (place, mode = travelMode) => {
    if (!userLocationRef.current || !mapRef.current) {
      await showMessage("Ubicación no disponible");
      return;
    }

    setSelectedPlace(null);
    setArrivedPlace(null);
    // Como en las rutas, empieza sin filtro para ver solo el destino
    setSelectedFilterId(null);
    setDestino({ ...place, travelMode: mode });
    // cerrar modal de novedades si está abierto
    setShowNovedad(false);

    const dibujada = await drawPlaceRoute(place, mode);

    if (!dibujada) {
      setDestino(null);
      await showMessage("No se pudo calcular la ruta, intenta de nuevo.");
    }
  };
  //------------
  const handleGoToAllende = async () => {
    setShowBicitasCard(false);

    await handleDrawRoute({
      nombre: "BiCitas",
      longitud: allende.lng,
      latitud: allende.lat,
      tipo: { color_hex: "#B57A86" },
    });
  };
  //------------

  const handleOpenPlans = () => {
    if (premiumVencido) {
      openReactivation();
      return;
    }

    setSelectedPlace(null);
    setArrivedPlace(null);
    setShowPlans(true);
  };

  // Empieza a seguir un plan y traza el camino a su primera parada
  const handleStartPlan = async (plan, { stops, travelMode: planMode }) => {
    if (bicitasProgress) {
      await showMessage(
        "Termina o cancela tu ruta BiCitas antes de empezar un plan.",
      );
      return;
    }

    setShowPlans(false);
    setSelectedFilterId(null);
    planner.restart();
    startPlan(
      plan.nombre,
      stops.map(({ place }) => place.id),
    );
    setTravelMode(planMode);
    handleDrawRoute(stops[0].place, planMode);
  };

  // Cancela el camino trazado con "Llévame"
  const handleCancelDestino = () => {
    hideRoute();
    setDestino(null);
  };

  const handleGoToStop = (place) => {
    setShowPlans(false);
    handleDrawRoute(place);
  };

  // Deja el plan y borra el trazo hacia su parada
  const handleEndPlan = async () => {
    const confirmado = await askConfirmation("¿Cerrar tu plan?", {
      confirmLabel: "Cerrar plan",
      cancelLabel: "Seguir con el plan",
    });

    if (!confirmado) return;

    setShowPlans(false);
    endPlan();
    hideRoute();
    setDestino(null);
  };

  // Salta la parada actual; el trazo hacia ella ya no sirve
  const handleSkipStop = () => {
    completeStop();
    hideRoute();
    setDestino(null);
  };

  //------------
  const handleDrawBicitasRoute = async (ruta) => {
    if (premiumVencido) {
      openReactivation();
      return;
    }

    if (bicitasProgress && bicitasProgress.ruta.id !== ruta.id) {
      await showMessage(
        "Termina o cancela tu ruta actual antes de empezar otra.",
      );
      return;
    }

    setShowBicitasCard(false);

    let progreso = await getUserRuta(ruta.id);

    if (!progreso.data) {
      const creada = await createRuta(ruta.id);

      if (!creada.data) {
        console.error(creada.error);
        await showMessage("No se pudo iniciar la ruta, intenta de nuevo.");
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

    setSelectedFilterId(null);
    setDestino(null);
    bicitasProgressRef.current = nuevoProgreso;
    setBicitasProgress(nuevoProgreso);

    // "Continuar ruta" vuelve a mostrar el trazo aunque se haya borrado
    await drawBicitasLeg(nuevoProgreso, { redibujar: true });
  };

  //------------
  const handleCancelRuta = async () => {
    if (!bicitasProgress?.usuarioRutaId) return;

    const confirmado = await askConfirmation(
      "¿Seguro que quieres cancelar esta ruta? Perderás tu avance actual.",
      { confirmLabel: "Cancelar ruta", cancelLabel: "Seguir" },
    );

    if (!confirmado) return;

    const { error } = await cancelRuta(bicitasProgress.usuarioRutaId);

    if (error) {
      console.error(error);
      await showMessage("No se pudo cancelar la ruta, intenta de nuevo.");
      return;
    }

    // Limpiar estado local
    setBicitasProgress(null);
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
  const routeInfo = useMemo(() => {
    const destino = selectedPlace && [
      selectedPlace.longitud,
      selectedPlace.latitud,
    ];
    const estimates = Object.keys(travelModes).map((mode) => [
      mode,
      estimateRouteInfo(userLocation, destino, mode),
    ]);

    return {
      km: estimates[0][1].km,
      // Minutos en cada forma de moverse: { bici, pie }
      minutes: Object.fromEntries(
        estimates.map(([mode, { minutes }]) => [mode, minutes]),
      ),
    };
  }, [userLocation, selectedPlace]);

  //------------

  // Cómo va y cuánto falta para el lugar elegido con "Llévame". Es un cálculo
  // aproximado: no consulta a Mapbox
  const destinoMode = travelModes[destino?.travelMode ?? travelMode];
  const DestinoIcon = destinoMode.icon;
  const destinoDetalle = useMemo(() => {
    if (!destino) return "";

    const { minutes } = estimateRouteInfo(
      userLocation,
      [destino.longitud, destino.latitud],
      destino.travelMode,
    );
    const { label } = travelModes[destino.travelMode];

    return minutes ? `${label} · ${formatMinutes(minutes)}` : label;
  }, [destino, userLocation]);

  // Minutos hacia el local de BiCitas en cada forma de moverse: { bici, pie }
  const bicitasMinutes = useMemo(
    () =>
      Object.fromEntries(
        Object.keys(travelModes).map((mode) => [
          mode,
          estimateRouteInfo(userLocation, [allende.lng, allende.lat], mode)
            .minutes,
        ]),
      ),
    [userLocation],
  );

  // Acerca el mapa a las paradas de una ruta, sin que las tapen las tarjetas
  const showRouteOnMap = ({ ruta_lugar }) => {
    const lngs = ruta_lugar.map(({ lugar }) => Number(lugar.longitud));
    const lats = ruta_lugar.map(({ lugar }) => Number(lugar.latitud));

    if (!lngs.length) return;

    mapRef.current?.fitBounds(
      [
        [Math.min(...lngs), Math.min(...lats)],
        [Math.max(...lngs), Math.max(...lats)],
      ],
      { padding: { top: 190, bottom: 300, left: 50, right: 50 }, maxZoom: 16 },
    );
  };

  // Lugar que se sugiere al final de la tarjeta
  const nextPlace = useMemo(
    () => getNextPlace(selectedPlace, places, experiencias),
    [selectedPlace, places, experiencias],
  );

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
    onClick: () => openBicitasCard(),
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
    userMarkerRef,
    setLocationReady,
    locationReady,
    mapReady,
    setBicitasProgress,
    advanceRoute,
    finishRuta,
    bikeIconRef,
    setArrivedPlace,
    trackUserPosition,
    resetRoute,
    placeOpenRef,
  });
  //------------
  // Con una ruta, un plan o un "Llévame" en curso solo se ve el lugar al que se
  // dirige la persona. Si elige un filtro, también se ven sus lugares
  const currentStop = bicitasProgress?.lugarActual ?? planPlace ?? destino;
  const isOnTheWay = !!bicitasProgress || isFollowingPlan || !!destino;
  const showOnlyDestination = isOnTheWay && selectedFilterId === null;
  const isWalking =
    !bicitasProgress && (destino?.travelMode ?? travelMode) === "pie";

  const filteredPlaces = showOnlyDestination ? SIN_LUGARES : visiblePlaces;

  // Lugares que se ven siempre: el destino de "Llévame" y el que está abierto.
  // El del aviso no, si se sigue una ruta: ya se llegó a él
  const activePlaceIds = [
    destinoId,
    selectedPlace?.id,
    showOnlyDestination ? null : noticePlace?.id,
  ];
  // Como texto, para no redibujar los marcadores si la lista no cambió
  const hiddenActiveIds = places
    .filter(
      (place) =>
        activePlaceIds.includes(place.id) && !filteredPlaces.includes(place),
    )
    .map(({ id }) => id)
    .join(",");

  // La parada actual se marca con la bici, así que no lleva su propio ícono
  const currentStopId = currentStop?.id;
  const mapPlaces = useMemo(() => {
    if (!hiddenActiveIds && !currentStopId) return filteredPlaces;

    const ids = hiddenActiveIds.split(",");

    return [
      ...filteredPlaces,
      ...places.filter(({ id }) => ids.includes(id)),
    ].filter(({ id }) => id !== currentStopId);
  }, [filteredPlaces, places, hiddenActiveIds, currentStopId]);

  // Abre la tarjeta de la parada. Si no es visible en el mapa se pide aparte
  const handleSelectStop = useCallback(
    async (id) => {
      const visible = places.find((place) => place.id === id);
      const { place } = visible ? { place: visible } : await getPlaceById(id);

      if (place) setSelectedPlace(place);
    },
    [places, setSelectedPlace],
  );

  useDestinationMarker({
    mapRef,
    mapReady,
    place: currentStop,
    icon: isWalking ? travelModes.pie.icon : undefined,
    onSelect: handleSelectStop,
  });

  usePlaceMarkers({
    mapRef,
    mapReady,
    places: mapPlaces,
    fixedPlaceId: destinoId,
    getIcon,
    highlightedPlaceId: selectedPlace?.id ?? destinoId,
    onSelectPlace: setSelectedPlace,
    onSelectCluster: setClusterPlaces,
  });

  //------------

  // Se vuelven a pedir si cambia la sesión o el Premium, porque la base solo
  // entrega los lugares Premium a quien lo tiene activo
  useEffect(() => {
    let isCurrent = true;

    const fetchPlaces = async () => {
      const { places, error } = await getPlaces();

      if (error) {
        console.error(error);
        return;
      }

      if (isCurrent) setPlaces(places);
    };

    fetchPlaces();

    return () => {
      isCurrent = false;
    };
  }, [userData?.id, esPremium]);

  //------------
  //Buscador
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const slug = params.get("place");

    if (!slug || places.length === 0) return;

    const place = places.find((p) => p.slug === slug);

    if (!place) {
      if (params.has("qr")) {
        showMessage("Este lugar no está disponible en el mapa por ahora.");
      }
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const qrCode = params.get("qr");

      // Con el QR de visita se abre el registro en lugar de la tarjeta
      if (qrCode) openScannedVisitRef.current(place, qrCode);
      else setSelectedPlace(place);

      if (mapRef.current) {
        mapRef.current.flyTo({
          center: [place.longitud, place.latitud],
          zoom: 17,
          speed: 1.2,
          offset: getSheetOffset(),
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

        // Si se abrió un lugar o el reto, la novedad no debe taparlo
        const params = new URLSearchParams(window.location.search);
        const abrioOtraCosa = params.has("place") || params.has("reto");

        if (!abrioOtraCosa && !isNovedadSeen(data.id)) setShowNovedad(true);
      }
    };

    fetchNovedad();
  }, []);

  const novedadVisible =
    showNovedad &&
    !!novedades &&
    !showReactivation &&
    !selectedPlace &&
    !visitToRegister &&
    !showNearby;

  // Al abrir "Cerca de ti" se cierran las tarjetas, para que no lo tapen
  if (showNearby !== wasNearbyOpen) {
    setWasNearbyOpen(showNearby);

    if (showNearby) {
      setSelectedPlace(null);
      setShowBicitasCard(false);
      setArrivedPlace(null);
    }
  }

  // El aviso de lugar cercano espera a que no haya nada más en pantalla
  const nearbyVisible =
    !arrivedPlace &&
    canRegisterNotice &&
    !destino &&
    !bicitasProgress &&
    !selectedPlace &&
    !clusterPlaces &&
    !visitToRegister &&
    !novedadVisible &&
    !showNearby &&
    !showChallenge &&
    !showPlans &&
    !showBicitasCard &&
    !search;

  // La llegada fue a la parada anterior del plan que se sigue
  const isPlanStop =
    !!arrivedPlace &&
    activePlan?.stopIds[activePlan.current - 1] === arrivedPlace.id;

  // Desde que aparece ya no se repite al recargar
  useEffect(() => {
    if (novedadVisible) markNovedadSeen(novedades.id);
  }, [novedadVisible, novedades?.id]);

  //------------
  //MAPA BUSCAR LUGARES

  return (
    <>
      {/* BUSCADOR */}

      <div className="fixed top-10 left-3 right-3 min-[390px]:left-4 min-[390px]:right-4 z-50 flex justify-center">
        <div className="flex items-center gap-2 w-full max-w-xl">
          <div className="flex items-center flex-1 min-w-0 bg-white/95 backdrop-blur-md rounded-full pl-4 pr-2 py-2 shadow-xl">
            {/* En los celulares más chicos no cabe el ícono */}
            <Search className="hidden min-[350px]:block shrink-0 w-5 h-5 mr-2 text-gray-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Explora Morelia..."
              className="flex-1 min-w-0 outline-none bg-transparent text-ellipsis"
            />
            <button
              onClick={() => {
                setSelectedPlace(null);
                openBicitasCard();
              }}
              className="ml-2 shrink-0 inline-flex items-center gap-1.5 min-h-10 rounded-full bg-[#B57A86] px-3 min-[390px]:px-4 py-2 text-white font-semibold shadow-md shadow-[#B57A86]/25 transition-transform hover:-translate-y-0.5"
            >
              <MdDirectionsBike className="h-4 w-4" />
              <p className="text-xs md:text-sm font-normal">BiCitas</p>
            </button>
          </div>
          <ProfileButton />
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
      {/* FILTROS */}
      <FilterBar
        filters={filters}
        selectedId={selectedFilterId}
        onSelect={(id) => {
          const ruta = filters.experiencias
            .concat(filters.principales)
            .find((filter) => filter.id === id)?.ruta;

          setSelectedFilterId(id);
          if (ruta) showRouteOnMap(ruta);

        }}
        onOpenRoute={openBicitasCard}
        onOpenPlans={
          planner.availablePlans.length > 0 || isFollowingPlan
            ? handleOpenPlans
            : undefined
        }
      />

      {/* CERCA DE TI */}
      {showNearby && !showReactivation && (
        <NearbyPlaces
          places={visiblePlaces}
          userLocation={userLocation}
          travelMode={travelMode}
          onTravelModeChange={setTravelMode}
          onSelectPlace={handleOpenPlace}
          onClose={closeNearbyPlaces}
        />
      )}

      {/* LUGARES DE UN GRUPO */}
      {clusterPlaces && (
        <PlacesSheet
          title={`${clusterPlaces.length} lugares`}
          subtitle={placeTypes[clusterPlaces[0].id_tipo]?.label}
          items={sortByDistance(clusterPlaces, userLocation, travelMode)}
          onSelectPlace={handleOpenPlace}
          onClose={() => setClusterPlaces(null)}
        />
      )}

      {/* PLANES */}
      {showPlans &&
        (isFollowingPlan ? (
          <ActivePlanSheet
            plan={activePlan}
            stops={planStops}
            travelMode={travelMode}
            onSelectPlace={handleOpenPlace}
            onGoToStop={handleGoToStop}
            onSkip={handleSkipStop}
            onEnd={handleEndPlan}
            onClose={() => setShowPlans(false)}
          />
        ) : (
          <PlansSheet
            planner={planner}
            startsAtBicitas={!userLocation}
            travelMode={travelMode}
            onTravelModeChange={setTravelMode}
            onSelectPlace={handleOpenPlace}
            onStart={handleStartPlan}
            onClose={() => setShowPlans(false)}
          />
        ))}

      {/* RETO DEL MES */}
      {showChallenge && reto && (
        <ChallengeSheet
          reto={reto}
          places={places.filter(({ id }) => reto.lugarIds.includes(id))}
          isLoggedIn={!!userData?.id}
          es_premium={userData?.es_premium}
          onJoin={joinChallenge}
          onLoginClick={onLoginClick}
          onSelectPlace={handleOpenPlace}
          onClose={() => setShowChallenge(false)}
        />
      )}

      {/* REGISTRAR VISITA */}
      {visitToRegister && (
        <VisitSheet
          place={visitToRegister.place}
          methods={visitToRegister.methods}
          qrCode={visitToRegister.qrCode}
          reto={
            reto?.lugarIds.includes(visitToRegister.place.id) ? reto : null
          }
          hasPendingStamp={getPlaceStamps(
            passports,
            visitToRegister.place.id,
          ).some(({ obtenido }) => !obtenido)}
          hasPromotions={
            visitToRegister.place.es_convenio &&
            visitToRegister.place.promocion?.length > 0 &&
            !getVisitStatus(visitas, visitToRegister.place.id).isRedeemed
          }
          esPremium={esPremium}
          isLoggedIn={!!userData?.id}
          onRedeem={() =>
            navigate(`/promociones/${visitToRegister.place.slug}`)
          }
          onLoginClick={() => {
            setVisitToRegister(null);
            onLoginClick();
          }}
          onRegisterClick={() => {
            setVisitToRegister(null);
            onRegisterClick();
          }}
          onRegistered={() =>
            Promise.all([refreshChallenge(), refreshStamps()])
          }
          onOpenPassport={() => navigate("/pasaporte")}
          onOpenChallenge={() => {
            setVisitToRegister(null);
            setShowChallenge(true);
          }}
          onClose={() => setVisitToRegister(null)}
        />
      )}

      {/* MAPA */}

      <div ref={mapContainerRef} className="w-full h-[100dvh]" />
      {!mapReady && <LoadingScreen />}
      {/* {(!mapReady || !locationReady) && (
        <LoadingScreen status={mapReady ? locationStatus : "waiting"} />
      )} */}

      {/*Modal Features */}
      {novedadVisible && (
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

      {/* PREMIUM TERMINADO */}
      {showReactivation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/20"
          onClick={closeReactivation}
        >
          <div
            className="w-full flex justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <ReactivatePremium
              vecesPremium={userData.veces_premium}
              onGoToBicitas={() => {
                closeReactivation();
                handleGoToAllende();
              }}
            >
              <button
                type="button"
                onClick={closeReactivation}
                className="min-h-11 mt-2 text-sm text-gray-500"
              >
                Ver solo el mapa
              </button>
            </ReactivatePremium>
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
                key={selectedPlace.id}
                image={
                  selectedPlace.imagen_url || "/Tipos/sinTipo/lugarMorelia.jpg"
                }
                title={selectedPlace.nombre}
                slogan={selectedPlace.slogan}
                tipo={selectedPlace.tipo || {}}
                es_convenio={selectedPlace.es_convenio}
                direction={selectedPlace.direccion}
                descripcion={selectedPlace.descripcion}
                horario={selectedPlace.horario}
                redSocial={selectedPlace.red_social}
                pista={selectedPlace.pista}
                experiencias={experiencias.filter(({ lugarIds }) =>
                  lugarIds.includes(selectedPlace.id),
                )}
                nextPlace={nextPlace}
                onOpenPlace={handleOpenPlace}
                promociones={selectedPlace.promocion || []}
                reto={reto?.lugarIds.includes(selectedPlace.id) ? reto : null}
                onOpenChallenge={() => {
                  setSelectedPlace(null);
                  setShowChallenge(true);
                }}
                stamps={
                  premiumVencido
                    ? []
                    : getPlaceStamps(passports, selectedPlace.id)
                }
                accionSello={selectedPlace.accion_sello}
                onRegisterVisit={
                  placeVisitMethods &&
                  (() => handleRegisterVisit(selectedPlace, placeVisitMethods))
                }
                visitStatus={getVisitStatus(visitas, selectedPlace.id)}
                onClose={() => setSelectedPlace(null)}
                onRouteClick={() => handleDrawRoute(selectedPlace)}
                minutes={routeInfo.minutes}
                travelMode={travelMode}
                onTravelModeChange={setTravelMode}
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
          onClick={() => openBicitasCard()}
           onCancel={handleCancelRuta}
        />
      )}

      {/* RUTA DE LA EXPERIENCIA ELEGIDA */}
      {selectedFilter?.ruta &&
        !selectedFilter.ruta.bloqueada &&
        !bicitasProgress &&
        !isFollowingPlan &&
        !destino && (
          <ExperienceRouteBar
            ruta={selectedFilter.ruta}
            onOpen={() => openBicitasCard(selectedFilter.ruta)}
            onStart={() =>
              userData?.id
                ? handleDrawBicitasRoute(selectedFilter.ruta)
                : openBicitasCard(selectedFilter.ruta)
            }
          />
        )}

      {isFollowingPlan && !bicitasProgress && (
        <ProgressWidget
          icon={<LuListChecks />}
          completadas={activePlan.current}
          total={planStops.length}
          siguienteNombre={planPlace.nombre}
          onClick={() => setShowPlans(true)}
          onCancel={handleEndPlan}
          cancelLabel="Cerrar plan"
        />
      )}

      {/* CAMINO A UN LUGAR CON "LLÉVAME" */}
      {destino && !bicitasProgress && !isFollowingPlan && (
        <ProgressWidget
          icon={<DestinoIcon />}
          siguienteNombre={destino.nombre}
          detalle={destinoDetalle}
          onClick={() =>
            destinoId ? handleSelectStop(destinoId) : openBicitasCard()
          }
          onCancel={handleCancelDestino}
          cancelLabel="Cancelar camino"
        />
      )}

      {/* TOAST DE LLEGADA */}
      <ArrivalToast
        arrivedPlace={arrivedPlace ?? (nearbyVisible ? nearbyPlace : null)}
        isNearby={nearbyVisible}
        nextPlaceName={
          bicitasProgress
            ? bicitasProgress.lugarActual?.nombre
            : isPlanStop && planPlace?.nombre
        }
        isPlanFinished={isPlanStop && isFinished}
        onRegisterVisit={
          canRegisterNotice
            ? () => handleRegisterVisit(noticePlace, noticeVisitMethods)
            : undefined
        }
        onDone={closeArrival}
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
                perfil={bicitasPerfil}
                rutas={rutasMostrar}
                initialRutaId={selectedRuta?.id}
                bicitasProgress={bicitasProgress}
                remainingInfo={remainingInfo}
                isLoggedIn={!!userData?.id}
                minutes={bicitasMinutes}
                travelMode={travelMode}
                onTravelModeChange={setTravelMode}
                onGoToBicitas={handleGoToAllende}
                onStartRoute={handleDrawBicitasRoute}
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
