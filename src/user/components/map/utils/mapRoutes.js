// mapRoutes.js
import mapboxgl from "mapbox-gl";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { MdOutlineElectricBike } from "react-icons/md";
import { getTraveledFraction } from "./routeProgress";

export const BICITAS_COLOR = "#B57A86";

const ROUTE_SOURCE = "route";
const TRAVELED_LAYER = "route-traveled";
const REMAINING_LAYER = "route-remaining";
const DURACION_ANIMACION_MS = 1200;

let bicitasMarker = null;
let animationId = null;

const stopRouteAnimation = () => {
  if (animationId) cancelAnimationFrame(animationId);
  animationId = null;
};

// Quita del mapa el trazo de la ruta
export const clearRoutes = (map) => {
  stopRouteAnimation();

  if (!map) return;

  [REMAINING_LAYER, TRAVELED_LAYER].forEach((id) => {
    if (map.getLayer(id)) map.removeLayer(id);
  });

  if (map.getSource(ROUTE_SOURCE)) map.removeSource(ROUTE_SOURCE);
};

export const clearBicitasMarker = () => {
  if (bicitasMarker) {
    bicitasMarker.remove();
    bicitasMarker = null;
  }
};

// Marca en el mapa la siguiente parada de la ruta BiCitas
export const drawBicitasMarker = (map, coordinates) => {
  clearBicitasMarker();

  const el = document.createElement("div");

  const root = createRoot(el);

  root.render(
    createElement(
      "div",
      {
        style: {
          width: "30px",
          height: "30px",
          borderRadius: "50%",
          background: BICITAS_COLOR,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          fontSize: "18px",
          boxShadow: "0 4px 12px rgba(0,0,0,.25)",
        },
      },
      createElement(MdOutlineElectricBike),
    ),
  );

  bicitasMarker = new mapboxgl.Marker(el).setLngLat(coordinates).addTo(map);
};

// Oculta una parte del color intenso; debajo queda el trazo decolorado
const hideRouteSection = (map, desde, hasta) => {
  if (!map.getLayer(REMAINING_LAYER)) return;

  map.setPaintProperty(REMAINING_LAYER, "line-trim-offset", [desde, hasta]);
};

// Decolora la parte de la ruta que el usuario ya recorrió
export const fadeTraveledRoute = (map, route) => {
  stopRouteAnimation();
  hideRouteSection(map, 0, getTraveledFraction(route));
};

// Hace aparecer el trazo desde el inicio hasta el destino
const animateRoute = (map, route) => {
  const inicio = performance.now();

  const step = (ahora) => {
    const avance = Math.min(
      1,
      Math.max(0, (ahora - inicio) / DURACION_ANIMACION_MS),
    );

    if (avance === 1) {
      fadeTraveledRoute(map, route);
      return;
    }

    hideRouteSection(map, avance, 1);
    animationId = requestAnimationFrame(step);
  };

  animationId = requestAnimationFrame(step);
};

// Dibuja la ruta en dos capas: una decolorada y otra intensa encima
export const drawRoute = (map, route, color = BICITAS_COLOR) => {
  clearRoutes(map);

  map.addSource(ROUTE_SOURCE, {
    type: "geojson",
    lineMetrics: true, // necesario para ocultar solo una parte de la línea
    data: {
      type: "Feature",
      geometry: {
        type: "LineString",
        coordinates: route.coordinates,
      },
    },
  });

  const layout = { "line-join": "round", "line-cap": "round" };

  map.addLayer({
    id: TRAVELED_LAYER,
    type: "line",
    source: ROUTE_SOURCE,
    layout,
    paint: {
      "line-color": color,
      "line-width": 5,
      "line-opacity": 0.3,
    },
  });

  map.addLayer({
    id: REMAINING_LAYER,
    type: "line",
    source: ROUTE_SOURCE,
    layout,
    paint: {
      "line-color": color,
      "line-width": 5,
      "line-trim-offset": [0, getTraveledFraction(route)],
    },
  });

  // Una ruta ya empezada se muestra directamente con su avance
  if (!route.recorrido) animateRoute(map, route);
};

// Acomoda el mapa para que se vea la ruta completa
export const fitRoute = (map, route) => {
  const bounds = new mapboxgl.LngLatBounds();

  route.coordinates.forEach((coord) => {
    bounds.extend(coord);
  });

  map.fitBounds(bounds, {
    padding: 80,
  });
};
