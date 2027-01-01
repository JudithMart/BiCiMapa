// user/components/map/hooks/useRouteTracking.js
import { useCallback, useRef, useState } from "react";
import { getRouteLegs, MAX_PARADAS } from "../utils/directions";
import { distanceInMeters } from "../utils/geo";
import {
  BICITAS_COLOR,
  clearBicitasMarker,
  clearRoutes,
  drawBicitasMarker,
  drawRoute,
  fadeTraveledRoute,
  fitRoute,
} from "../utils/mapRoutes";
import {
  createTrackedRoute,
  getRemainingInfo,
  updateRouteProgress,
} from "../utils/routeProgress";

const PRECISION_MAXIMA_METROS = 30;
const DISTANCIA_LLEGADA_METROS = 25;
const ESPERA_ENTRE_CONSULTAS_MS = 30000;

const SIN_INFO = { minutes: null, km: null };

const getPlaceCoords = (lugar) => [lugar.longitud, lugar.latitud];

const isAtPlace = (coords, lugar) =>
  distanceInMeters(coords, getPlaceCoords(lugar)) < DISTANCIA_LLEGADA_METROS;

// Dibuja las rutas y sigue el avance del usuario sobre ellas.
// Solo consulta a Mapbox al iniciar una ruta o cuando el usuario se desvía.
// onPlaceArrival: se llama al llegar al lugar elegido con "Llévame"
export const useRouteTracking = ({
  mapRef,
  userLocationRef,
  bicitasProgressRef,
  onPlaceArrival,
}) => {
  const [remainingInfo, setRemainingInfo] = useState(SIN_INFO);

  // Trazo que se ve en el mapa: { route, color, lugar, travelMode, esBicitas }
  const visibleRouteRef = useRef(null);
  // Tramos de la ruta BiCitas activa, guardados por número de parada
  const bicitasLegsRef = useRef({ usuarioRutaId: null, legs: {} });
  const drawnLegRef = useRef(null);
  const lastRequestRef = useRef(0);
  // Cambia con cada dibujo, para ignorar respuestas que llegan tarde
  const drawIdRef = useRef(0);

  // Muestra un trazo y empieza a medir su avance
  const showRoute = useCallback(
    (visibleRoute) => {
      visibleRouteRef.current = visibleRoute;
      drawRoute(mapRef.current, visibleRoute.route, visibleRoute.color);

      if (visibleRoute.esBicitas) {
        drawBicitasMarker(mapRef.current, getPlaceCoords(visibleRoute.lugar));
        setRemainingInfo(getRemainingInfo(visibleRoute.route));
      }
    },
    [mapRef],
  );

  // Quita el trazo, pero conserva los tramos para poder continuar la ruta
  const hideRoute = useCallback(() => {
    drawIdRef.current += 1;
    visibleRouteRef.current = null;
    clearRoutes(mapRef.current);
  }, [mapRef]);

  // Olvida por completo la ruta BiCitas (al terminarla o cancelarla)
  const resetRoute = useCallback(() => {
    hideRoute();
    clearBicitasMarker();
    bicitasLegsRef.current = { usuarioRutaId: null, legs: {} };
    drawnLegRef.current = null;
    setRemainingInfo(SIN_INFO);
  }, [hideRoute]);

  // Al llegar a un lugar se quita su trazo y se deja de seguir
  const finishPlaceRoute = useCallback(
    (lugar) => {
      hideRoute();
      onPlaceArrival(lugar);
    },
    [hideRoute, onPlaceArrival],
  );

  // Dibuja la ruta hacia un solo lugar, en bici o a pie
  const drawPlaceRoute = useCallback(
    async (lugar, travelMode, { ajustarMapa = true } = {}) => {
      // Si ya está ahí no hace falta consultar la ruta
      if (isAtPlace(userLocationRef.current, lugar)) {
        finishPlaceRoute(lugar);
        return true;
      }

      const drawId = ++drawIdRef.current;

      const tramos = await getRouteLegs(
        userLocationRef.current,
        [getPlaceCoords(lugar)],
        travelMode,
      );

      if (!tramos) return false;
      if (drawId !== drawIdRef.current || !mapRef.current) return true;

      const route = createTrackedRoute(tramos[0]);

      showRoute({
        route,
        lugar,
        travelMode,
        color: lugar.tipo?.color_hex || BICITAS_COLOR,
        esBicitas: false,
      });

      if (ajustarMapa) fitRoute(mapRef.current, route);

      return true;
    },
    [mapRef, userLocationRef, showRoute, finishPlaceRoute],
  );

  // Pide en una sola consulta los tramos hacia todas las paradas que faltan
  const loadBicitasLegs = useCallback(
    async ({ usuarioRutaId, ruta, puntoActual }) => {
      const paradas = [...ruta.ruta_lugar]
        .sort((a, b) => a.orden - b.orden)
        .slice(puntoActual - 1, puntoActual - 1 + MAX_PARADAS)
        .map((item) => getPlaceCoords(item.lugar));

      lastRequestRef.current = Date.now();

      const tramos = await getRouteLegs(userLocationRef.current, paradas);

      if (!tramos) return false;

      const legs = {};

      tramos.forEach((tramo, index) => {
        legs[puntoActual + index] = createTrackedRoute(tramo);
      });

      bicitasLegsRef.current = { usuarioRutaId, legs };

      return true;
    },
    [userLocationRef],
  );

  // Dibuja el tramo hacia la parada actual de la ruta BiCitas.
  // redibujar: vuelve a mostrarlo aunque ya se haya dibujado antes
  // recalcular: descarta los tramos guardados y los pide de nuevo
  const drawBicitasLeg = useCallback(
    async (progreso, { redibujar = false, recalcular = false } = {}) => {
      const { usuarioRutaId, puntoActual, lugarActual } = progreso;
      const legKey = `${usuarioRutaId}-${puntoActual}`;

      if (drawnLegRef.current === legKey && !redibujar && !recalcular) return;

      const getSavedLeg = () =>
        bicitasLegsRef.current.usuarioRutaId === usuarioRutaId
          ? bicitasLegsRef.current.legs[puntoActual]
          : null;

      const necesitaConsulta = recalcular || !getSavedLeg();
      const consultaReciente =
        Date.now() - lastRequestRef.current < ESPERA_ENTRE_CONSULTAS_MS;

      // Después de una falla se espera antes de volver a intentar
      if (necesitaConsulta && !redibujar && consultaReciente) return;

      if (!userLocationRef.current || !mapRef.current) return;

      const drawId = ++drawIdRef.current;
      drawnLegRef.current = legKey;

      if (necesitaConsulta) {
        const cargada = await loadBicitasLegs(progreso);

        if (!cargada) {
          if (!recalcular) drawnLegRef.current = null;
          return;
        }
      }

      const sigueActiva =
        bicitasProgressRef.current?.usuarioRutaId === usuarioRutaId;

      if (!sigueActiva || drawId !== drawIdRef.current || !mapRef.current) {
        return;
      }

      showRoute({
        route: getSavedLeg(),
        lugar: lugarActual,
        color: BICITAS_COLOR,
        esBicitas: true,
      });
    },
    [mapRef, userLocationRef, bicitasProgressRef, loadBicitasLegs, showRoute],
  );

  // Pide un trazo nuevo desde donde está el usuario
  const recalculateRoute = useCallback(
    async ({ esBicitas, lugar, travelMode }) => {
      if (Date.now() - lastRequestRef.current < ESPERA_ENTRE_CONSULTAS_MS) {
        return;
      }

      if (esBicitas) {
        if (!bicitasProgressRef.current) return;

        await drawBicitasLeg(bicitasProgressRef.current, { recalcular: true });
        return;
      }

      lastRequestRef.current = Date.now();
      await drawPlaceRoute(lugar, travelMode, { ajustarMapa: false });
    },
    [bicitasProgressRef, drawBicitasLeg, drawPlaceRoute],
  );

  // Revisa cada lectura del GPS: decolora lo recorrido o detecta un desvío
  const trackUserPosition = useCallback(
    (coords, accuracy) => {
      const visibleRoute = visibleRouteRef.current;

      if (!visibleRoute || accuracy > PRECISION_MAXIMA_METROS) return;

      const { route, esBicitas, lugar } = visibleRoute;

      if (!esBicitas && isAtPlace(coords, lugar)) {
        finishPlaceRoute(lugar);
        return;
      }

      const resultado = updateRouteProgress(route, coords);

      if (resultado === "desvio") {
        recalculateRoute(visibleRoute);
        return;
      }

      if (resultado !== "avance") return;

      fadeTraveledRoute(mapRef.current, route);

      if (esBicitas) {
        setRemainingInfo(getRemainingInfo(route));
        return;
      }

      // El trazo termina en la calle, que puede quedar lejos de la entrada
      if (route.total - route.recorrido < DISTANCIA_LLEGADA_METROS) {
        finishPlaceRoute(lugar);
      }
    },
    [mapRef, recalculateRoute, finishPlaceRoute],
  );

  return {
    remainingInfo,
    drawPlaceRoute,
    drawBicitasLeg,
    hideRoute,
    resetRoute,
    trackUserPosition,
  };
};
