// mapFilters.js
import {
  defaultExperienceIcon,
  experienceIcons,
} from "../../../../config/experienceIcons";
import { placeTypes } from "../../../../config/placeTypes";

const COLOR_PRINCIPAL = "#B57A86";

// Las primeras, según el orden del panel, se ven siempre; el resto va en "Más"
const EXPERIENCIAS_VISIBLES = 4;

const TIPO_CICLOPUERTO = 4;

// Servicios de "Más", con el tipo de lugar que muestran.
// reemplazadoPor: el servicio se oculta cuando esa experiencia ya tiene lugares
const SERVICIOS = [
  { idTipo: 2, label: "Baño cercano" },
  { idTipo: 1, label: "Café" },
  { idTipo: 5, label: "Bares" },
  { idTipo: 6, label: "Hospedaje" },
  { idTipo: 3, label: "Comida", reemplazadoPor: "morelia-a-mordidas" },
  { idTipo: 7, label: "Turístico", reemplazadoPor: "morelia-imperdible" },
];

const createTypeFilter = (idTipo, label, places) => ({
  id: `tipo-${idTipo}`,
  label,
  icon: placeTypes[idTipo].icon,
  color:
    places.find((place) => place.id_tipo === idTipo)?.tipo?.color_hex ||
    COLOR_PRINCIPAL,
  matches: (place) => place.id_tipo === idTipo,
});

// ruta: la que está ligada a la experiencia, si tiene
const createExperienceFilter = (experiencia, ruta, isLocked) => ({
  id: `experiencia-${experiencia.slug}`,
  label: experiencia.nombre_corto,
  nombre: experiencia.nombre,
  icon: experienceIcons[experiencia.slug] || defaultExperienceIcon,
  color: COLOR_PRINCIPAL,
  isLocked,
  ruta,
  matches: (place) => experiencia.lugarIds.includes(place.id),
});

// Arma los filtros del mapa. Una experiencia aparece hasta que tiene lugares
// en el mapa o una ruta.
// Sin Premium, las experiencias Premium van en "Más" con candado. El de una que
// está ligada a una ruta depende solo de la ruta.
// Devuelve { principales, experiencias, servicios }; las dos últimas van en "Más"
export const buildMapFilters = (places, experiencias, rutas, esPremium) => {
  const placeIds = new Set(places.map((place) => place.id));
  const getRuta = ({ id }) => rutas.find((ruta) => ruta.id_experiencia === id);
  const isLocked = (experiencia) =>
    getRuta(experiencia)?.bloqueada ?? (experiencia.es_premium && !esPremium);
  const conLugares = experiencias.filter(
    (experiencia) =>
      getRuta(experiencia) ||
      (isLocked(experiencia)
        ? experiencia.lugarIds.length > 0
        : experiencia.lugarIds.some((id) => placeIds.has(id))),
  );
  const createFilter = (experiencia) =>
    createExperienceFilter(
      experiencia,
      getRuta(experiencia),
      isLocked(experiencia),
    );
  const isVisible = (experiencia) =>
    !isLocked(experiencia) &&
    experiencias.indexOf(experiencia) < EXPERIENCIAS_VISIBLES;

  return {
    principales: [
      {
        id: null,
        label: "Todos",
        icon: placeTypes[7].icon,
        color: COLOR_PRINCIPAL,
        matches: () => true,
      },
      ...conLugares.filter(isVisible).map(createFilter),
      createTypeFilter(TIPO_CICLOPUERTO, "Para tu bici", places),
    ],
    experiencias: conLugares
      .filter((experiencia) => !isVisible(experiencia))
      .map(createFilter),
    servicios: SERVICIOS.filter(
      ({ reemplazadoPor }) =>
        !conLugares.some(({ slug }) => slug === reemplazadoPor),
    ).map(({ idTipo, label }) => createTypeFilter(idTipo, label, places)),
  };
};
