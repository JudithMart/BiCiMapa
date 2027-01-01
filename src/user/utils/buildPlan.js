// src/user/utils/buildPlan.js
import { DEFAULT_TRAVEL_MODE } from "../../config/travelModes";
import { estimateRouteInfo } from "../components/map/utils/estimateRouteInfo";

export const MAXIMO_PARADAS = 6;
// Minutos de ventaja para un lugar que cumple un interés aún sin cubrir
const VENTAJA_INTERES_NUEVO = 10;

const getCoords = ({ longitud, latitud }) => [longitud, latitud];

// Parada con lo que toma llegar en bici o a pie desde el punto anterior y visitarla
const createStop = (origin, place, travelMode) => {
  const { minutes, km } = estimateRouteInfo(
    origin,
    getCoords(place),
    travelMode,
  );

  return { place, travelMinutes: minutes, km: Number(km) };
};

const summarize = (stops, travelMode) => ({
  stops,
  travelMode,
  totalMinutes: stops.reduce(
    (total, { place, travelMinutes }) =>
      total + travelMinutes + place.minutos_visita,
    0,
  ),
  totalKm: stops.reduce((total, { km }) => total + km, 0).toFixed(1),
});

// Lugares de un plan que la persona puede ver. Sin Premium quedan fuera los
// que solo están en experiencias Premium
export const getPlanPlaces = (plan, places, experiencias, esPremium) =>
  places.filter(({ id }) => {
    if (!plan.lugarIds.includes(id)) return false;
    if (esPremium) return true;

    const suyas = experiencias.filter(({ lugarIds }) => lugarIds.includes(id));

    return suyas.length === 0 || suyas.some(({ es_premium }) => !es_premium);
  });

// Arma un recorrido que cabe en el tiempo disponible: desde cada punto sigue al
// lugar más cercano, con preferencia por los intereses que faltan. No consulta
// a Mapbox. variant cambia el primer lugar, para ofrecer otra opción.
// maxStops limita las paradas. Devuelve { stops, travelMode, totalMinutes,
// totalKm }; sin paradas si nada alcanza
export const buildPlan = ({
  places,
  interests,
  minutes,
  start,
  travelMode = DEFAULT_TRAVEL_MODE,
  variant = 0,
  maxStops = MAXIMO_PARADAS,
}) => {
  const getInterestIds = ({ id }) =>
    interests
      .filter(({ lugarIds }) => lugarIds.includes(id))
      .map((interest) => interest.id);

  const covered = new Set();
  const stops = [];
  let pending = interests.length
    ? places.filter((place) => getInterestIds(place).length > 0)
    : places;
  let origin = start;
  let remaining = minutes;

  while (stops.length < maxStops) {
    const getScore = ({ place, travelMinutes }) =>
      travelMinutes -
      (getInterestIds(place).some((id) => !covered.has(id))
        ? VENTAJA_INTERES_NUEVO
        : 0);

    const options = pending
      .map((place) => createStop(origin, place, travelMode))
      .filter(
        ({ place, travelMinutes }) =>
          travelMinutes + place.minutos_visita <= remaining,
      )
      .sort((a, b) => getScore(a) - getScore(b));

    if (options.length === 0) break;

    const stop = options[stops.length === 0 ? variant % options.length : 0];

    stops.push(stop);
    getInterestIds(stop.place).forEach((id) => covered.add(id));
    pending = pending.filter(({ id }) => id !== stop.place.id);
    origin = getCoords(stop.place);
    remaining -= stop.travelMinutes + stop.place.minutos_visita;
  }

  return summarize(stops, travelMode);
};

// Elige un lugar al azar. Prefiere los que la persona no ha visitado y evita
// repetir el anterior
export const pickSurprise = ({
  places,
  start,
  travelMode,
  visitedIds,
  previousId,
}) => {
  const others = places.filter(({ id }) => id !== previousId);
  const available = others.length ? others : places;
  const unvisited = available.filter(({ id }) => !visitedIds.includes(id));
  const options = unvisited.length ? unvisited : available;

  if (options.length === 0) return summarize([], travelMode);

  const place = options[Math.floor(Math.random() * options.length)];

  return summarize([createStop(start, place, travelMode)], travelMode);
};
