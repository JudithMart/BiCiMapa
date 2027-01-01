// src/user/utils/passportProgress.js
import { toLocalDay } from "../../lib/fechas";

// Avance de una colección. Un lugar que ya no está en el mapa solo cuenta si la
// persona ya tenía su sello. La base aplica la misma regla en otorgar_recompensas
// bloqueadosIds: los que son solo para Premium, que la base no entrega
const addCollectionProgress = ({ coleccion_lugar, ...coleccion }, fechas) => {
  const bloqueadosIds = coleccion_lugar
    .filter(({ lugar }) => !lugar)
    .map(({ id_lugar }) => id_lugar);
  const lugares = coleccion_lugar
    .map(({ lugar }) => lugar)
    .filter(
      (lugar) =>
        lugar && (fechas.has(lugar.id) || (lugar.activo && lugar.visible_mapa)),
    )
    .map((lugar) => ({ ...lugar, fecha_sello: fechas.get(lugar.id) }));

  const obtenidos = lugares.filter(({ fecha_sello }) => fecha_sello).length;

  return {
    ...coleccion,
    lugares,
    bloqueadosIds,
    obtenidos,
    total: lugares.length + bloqueadosIds.length,
    completa:
      lugares.length > 0 &&
      bloqueadosIds.length === 0 &&
      obtenidos === lugares.length,
  };
};

// Cuánto lleva la persona de un logro y cuánto necesita
const addAchievementProgress = (logro, totalSellos, colecciones) => {
  const completas = colecciones.filter(({ completa }) => completa).length;
  const meta = logro.tipo === "completo" ? colecciones.length : logro.cantidad;
  const avance = logro.tipo === "sellos" ? totalSellos : completas;

  return {
    ...logro,
    meta,
    avance: Math.min(avance, meta),
    completado: meta > 0 && avance >= meta,
  };
};

// proximo: aún no empieza; vigente: se pueden ganar sellos; terminado: ya no
const getPassportStatus = ({ activo, fecha_inicio, fecha_fin }) => {
  const hoy = toLocalDay();

  if (!activo || (fecha_fin && fecha_fin < hoy)) return "terminado";

  return fecha_inicio > hoy ? "proximo" : "vigente";
};

// Une un pasaporte con lo que ya ganó la persona en él
const addPassportProgress = (pasaporte, sellos, recompensas) => {
  const fechas = new Map(
    sellos
      .filter(({ id_pasaporte }) => id_pasaporte === pasaporte.id)
      .map(({ id_lugar, fecha }) => [id_lugar, fecha]),
  );
  const colecciones = pasaporte.coleccion
    .map((coleccion) => addCollectionProgress(coleccion, fechas))
    .filter(({ total }) => total > 0);

  // Un lugar puede estar en varias colecciones, pero da un solo sello
  const lugares = new Map(
    colecciones.flatMap((coleccion) =>
      coleccion.lugares.map((lugar) => [lugar.id, lugar]),
    ),
  );
  const bloqueadosIds = new Set(
    colecciones.flatMap((coleccion) => coleccion.bloqueadosIds),
  );
  const obtenidos = [...lugares.values()].filter(
    ({ fecha_sello }) => fecha_sello,
  ).length;

  return {
    ...pasaporte,
    estado: getPassportStatus(pasaporte),
    colecciones,
    lugares,
    obtenidos,
    total: lugares.size + bloqueadosIds.size,
    completo:
      colecciones.length > 0 && colecciones.every(({ completa }) => completa),
    portada:
      pasaporte.imagen_url ||
      [...lugares.values()].find(({ imagen_url }) => imagen_url)?.imagen_url ||
      "/Tipos/sinTipo/lugarMorelia.jpg",
    logros: pasaporte.logro.map((logro) =>
      addAchievementProgress(logro, fechas.size, colecciones),
    ),
    recompensas: recompensas.filter(
      ({ id_pasaporte }) => id_pasaporte === pasaporte.id,
    ),
  };
};

const ORDEN_ESTADOS = ["vigente", "proximo", "terminado"];

// Pasaportes que ve la persona: primero los vigentes. Los terminados solo se
// muestran si ganó algún sello en ellos
export const buildPassports = (pasaportes, { sellos, recompensas }) =>
  pasaportes
    .map((pasaporte) => addPassportProgress(pasaporte, sellos, recompensas))
    .filter(
      ({ estado, obtenidos, total }) =>
        total > 0 && (estado !== "terminado" || obtenidos > 0),
    )
    .sort(
      (a, b) =>
        ORDEN_ESTADOS.indexOf(a.estado) - ORDEN_ESTADOS.indexOf(b.estado),
    );

// Pasaportes vigentes donde participa un lugar, y si ya tiene su sello
export const getPlaceStamps = (pasaportes, idLugar) =>
  pasaportes
    .filter(({ estado, lugares }) => estado === "vigente" && lugares.has(idLugar))
    .map(({ id, nombre, lugares }) => ({
      id,
      nombre,
      obtenido: !!lugares.get(idLugar).fecha_sello,
    }));
