import { GiGhost, GiKnifeFork } from "react-icons/gi";
import {
  LuCamera,
  LuCompass,
  LuLandmark,
  LuMapPinned,
  LuSparkles,
} from "react-icons/lu";

// Ícono de cada experiencia, según su slug en la base de datos
export const experienceIcons = {
  "morelia-imperdible": LuSparkles,
  "morelia-a-mordidas": GiKnifeFork,
  "photo-local": LuCamera,
  "museos-y-galerias": LuLandmark,
  leyendas: GiGhost,
  "11-barrios": LuMapPinned,
};

// Para experiencias nuevas que aún no tienen ícono propio
export const defaultExperienceIcon = LuCompass;
