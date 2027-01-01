// src/config/travelModes.js
import { MdDirectionsBike, MdDirectionsWalk } from "react-icons/md";

// Formas de moverse hacia un lugar. perfil es el nombre que usa Mapbox
export const travelModes = {
  bici: {
    label: "En bici",
    icon: MdDirectionsBike,
    velocidadKmh: 14,
    perfil: "cycling",
  },
  pie: {
    label: "A pie",
    icon: MdDirectionsWalk,
    velocidadKmh: 4.8,
    perfil: "walking",
  },
};

export const DEFAULT_TRAVEL_MODE = "bici";
