// routeProgress.js
import { distanceInMeters, projectOnSegment } from "./geo";

const MOVIMIENTO_MINIMO_METROS = 8;
const DISTANCIA_SOBRE_RUTA_METROS = 35;
const DISTANCIA_DESVIO_METROS = 50;
const LECTURAS_PARA_CONFIRMAR = 3;

// Tramo de la ruta donde se busca al usuario, para no saltar a otra
// calle cuando la ruta pasa dos veces por un mismo lugar
const BUSQUEDA_ATRAS_METROS = 20;
const BUSQUEDA_ADELANTE_METROS = 60;

// Prepara un trazo para medir el avance del usuario en metros
export const createTrackedRoute = ({ coordinates, duration }) => {
  const acumulado = [0];

  for (let i = 1; i < coordinates.length; i++) {
    acumulado.push(
      acumulado[i - 1] + distanceInMeters(coordinates[i - 1], coordinates[i]),
    );
  }

  return {
    coordinates,
    duration,
    acumulado, // metros desde el inicio hasta cada punto
    total: acumulado[acumulado.length - 1],
    recorrido: 0,
    ultimaLectura: null,
    ultimaSobreRuta: null,
    lecturasFuera: 0,
  };
};

// Ubica al usuario sobre la ruta, solo entre los metros "desde" y "hasta"
const findPositionOnRoute = (coords, route, desde, hasta) => {
  const { coordinates, acumulado } = route;
  let cercano = { metros: route.recorrido, distancia: Infinity };

  for (let i = 1; i < coordinates.length; i++) {
    if (acumulado[i] < desde || acumulado[i - 1] > hasta) continue;

    const { fraccion, distancia } = projectOnSegment(
      coords,
      coordinates[i - 1],
      coordinates[i],
    );

    if (distancia < cercano.distancia) {
      const metros =
        acumulado[i - 1] + fraccion * (acumulado[i] - acumulado[i - 1]);

      cercano = { metros: Math.min(metros, hasta), distancia };
    }
  }

  return cercano;
};

// Guarda el avance; el usuario nunca retrocede sobre la ruta
const saveProgress = (route, coords, metros) => {
  const avanzo = metros > route.recorrido;

  route.ultimaSobreRuta = coords;
  route.lecturasFuera = 0;
  route.recorrido = Math.max(route.recorrido, metros);

  return avanzo ? "avance" : "sin-cambio";
};

// Actualiza la ruta con una lectura del GPS.
// Devuelve "avance", "sin-cambio" o "desvio"
export const updateRouteProgress = (route, coords) => {
  if (
    route.ultimaLectura &&
    distanceInMeters(route.ultimaLectura, coords) < MOVIMIENTO_MINIMO_METROS
  ) {
    return "sin-cambio";
  }

  route.ultimaLectura = coords;

  // Mientras más se movió el usuario, más adelante se le busca
  const movimiento = route.ultimaSobreRuta
    ? distanceInMeters(route.ultimaSobreRuta, coords)
    : 0;
  const adelante = Math.max(BUSQUEDA_ADELANTE_METROS, movimiento * 3);

  const cercano = findPositionOnRoute(
    coords,
    route,
    route.recorrido - BUSQUEDA_ATRAS_METROS,
    route.recorrido + adelante,
  );

  if (cercano.distancia <= DISTANCIA_SOBRE_RUTA_METROS) {
    return saveProgress(route, coords, cercano.metros);
  }

  route.lecturasFuera += 1;

  if (route.lecturasFuera < LECTURAS_PARA_CONFIRMAR) return "sin-cambio";

  // Pudo tomar un atajo: se busca en todo lo que falta de la ruta
  const masAdelante = findPositionOnRoute(
    coords,
    route,
    route.recorrido,
    route.total,
  );

  if (masAdelante.distancia <= DISTANCIA_SOBRE_RUTA_METROS) {
    return saveProgress(route, coords, masAdelante.metros);
  }

  return masAdelante.distancia > DISTANCIA_DESVIO_METROS
    ? "desvio"
    : "sin-cambio";
};

// Parte recorrida de la ruta, de 0 a 1
export const getTraveledFraction = (route) =>
  route.total ? Math.min(1, route.recorrido / route.total) : 0;

// Tiempo y distancia que faltan, calculados sin consultar a Mapbox
export const getRemainingInfo = (route) => {
  const restante = 1 - getTraveledFraction(route);

  return {
    minutes: Math.ceil((route.duration * restante) / 60),
    km: ((route.total * restante) / 1000).toFixed(2),
  };
};
