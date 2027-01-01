// directions.js
import mapboxgl from "mapbox-gl";
import {
  DEFAULT_TRAVEL_MODE,
  travelModes,
} from "../../../../config/travelModes";
import { distanceInMeters } from "./geo";

// Mapbox acepta 25 puntos por consulta: la salida y 24 paradas
export const MAX_PARADAS = 24;

// Si el usuario casi no se ha movido, se reutiliza la última consulta
const DISTANCIA_REUTILIZAR_METROS = 30;

let ultimaConsulta = null;

// Separa el trazo completo en un tramo por parada.
// Cada tramo trae una distancia por segmento, así se sabe cuántos puntos ocupa.
const splitRouteIntoLegs = (route) => {
  const coordinates = route.geometry.coordinates;
  let inicio = 0;

  return route.legs.map((leg) => {
    const fin = inicio + leg.annotation.distance.length;
    const tramo = {
      coordinates: coordinates.slice(inicio, fin + 1),
      duration: leg.duration,
    };

    inicio = fin;

    return tramo;
  });
};

const requestDirections = async (start, stops, travelMode) => {
  try {
    const puntos = [start, ...stops].map((coord) => coord.join(",")).join(";");
    const url = `https://api.mapbox.com/directions/v5/mapbox/${travelModes[travelMode].perfil}/${puntos}?geometries=geojson&overview=full&annotations=distance&access_token=${mapboxgl.accessToken}`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data.routes?.[0]) return null;

    return splitRouteIntoLegs(data.routes[0]);
  } catch (error) {
    console.error(error);
    return null;
  }
};

// Obtiene los tramos hacia una o varias paradas con UNA sola consulta.
// Devuelve null si no se pudo calcular la ruta.
export const getRouteLegs = async (
  start,
  stops,
  travelMode = DEFAULT_TRAVEL_MODE,
) => {
  const destino = JSON.stringify({ stops, travelMode });

  const sePuedeReutilizar =
    ultimaConsulta?.destino === destino &&
    distanceInMeters(ultimaConsulta.start, start) < DISTANCIA_REUTILIZAR_METROS;

  if (sePuedeReutilizar) return ultimaConsulta.respuesta;

  const consulta = {
    start,
    destino,
    respuesta: requestDirections(start, stops, travelMode),
  };

  ultimaConsulta = consulta;

  const tramos = await consulta.respuesta;

  // Una consulta fallida no se reutiliza
  if (!tramos && ultimaConsulta === consulta) ultimaConsulta = null;

  return tramos;
};
