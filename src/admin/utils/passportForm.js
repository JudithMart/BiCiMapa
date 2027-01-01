// src/admin/utils/passportForm.js
import { toLocalDay } from "../../lib/fechas";

const EMPTY_REWARD = {
  recompensa: "",
  recompensa_detalle: "",
  recompensa_se_entrega: true,
};

// "key" identifica cada colección o logro en el formulario antes de guardarse
const createKey = () => Math.random().toString(36).slice(2);

export const createCollection = () => ({
  key: createKey(),
  id: null,
  nombre: "",
  id_experiencia: "",
  lugares: [],
  ...EMPTY_REWARD,
});

export const createAchievement = () => ({
  key: createKey(),
  id: null,
  nombre: "",
  descripcion: "",
  tipo: "sellos",
  cantidad: "",
  ...EMPTY_REWARD,
});

export const createPassportForm = (orden) => ({
  id: null,
  nombre: "",
  descripcion: "",
  imagen: null,
  imagen_url: "",
  fecha_inicio: toLocalDay(),
  fecha_fin: "",
  activo: true,
  orden,
  colecciones: [createCollection()],
  logros: [],
});

// Campos de la recompensa, con texto vacío en lugar de null
const toRewardForm = (item) => ({
  recompensa: item.recompensa || "",
  recompensa_detalle: item.recompensa_detalle || "",
  recompensa_se_entrega: item.recompensa_se_entrega,
});

// Pasaporte de la base, listo para editarse
export const toPassportForm = (pasaporte) => ({
  id: pasaporte.id,
  nombre: pasaporte.nombre,
  descripcion: pasaporte.descripcion || "",
  imagen: null,
  imagen_url: pasaporte.imagen_url || "",
  fecha_inicio: pasaporte.fecha_inicio,
  fecha_fin: pasaporte.fecha_fin || "",
  activo: pasaporte.activo,
  orden: pasaporte.orden,
  colecciones: pasaporte.coleccion.map((coleccion) => ({
    key: createKey(),
    id: coleccion.id,
    nombre: coleccion.nombre,
    id_experiencia: coleccion.id_experiencia ?? "",
    lugares: coleccion.coleccion_lugar.map(({ id_lugar }) => id_lugar),
    ...toRewardForm(coleccion),
  })),
  logros: pasaporte.logro.map((logro) => ({
    key: createKey(),
    id: logro.id,
    nombre: logro.nombre,
    descripcion: logro.descripcion || "",
    tipo: logro.tipo,
    cantidad: logro.cantidad ?? "",
    ...toRewardForm(logro),
  })),
});

// Devuelve el primer problema del formulario, o null si se puede guardar
export const getPassportError = (form) => {
  const { colecciones, logros } = form;

  if (!form.nombre.trim()) return "Escribe el nombre del pasaporte";
  if (!form.fecha_inicio) return "Elige la fecha de inicio";
  if (form.fecha_fin && form.fecha_fin < form.fecha_inicio) {
    return "La fecha de fin debe ser posterior a la de inicio";
  }
  if (colecciones.length === 0) return "Agrega al menos una colección";
  if (colecciones.some(({ nombre }) => !nombre.trim())) {
    return "Escribe el nombre de cada colección";
  }

  const sinLugares = colecciones.find(({ lugares }) => lugares.length === 0);
  if (sinLugares) return `Elige los lugares de "${sinLugares.nombre}"`;

  if (logros.some(({ nombre }) => !nombre.trim())) {
    return "Escribe el nombre de cada logro";
  }

  // Un logro no puede pedir más de lo que tiene el pasaporte
  const maximos = {
    sellos: new Set(colecciones.flatMap(({ lugares }) => lugares)).size,
    colecciones: colecciones.length,
  };
  const imposible = logros.find(({ tipo, cantidad }) => {
    const total = Number(cantidad);

    return (
      tipo !== "completo" &&
      (!Number.isInteger(total) || total < 1 || total > maximos[tipo])
    );
  });

  return imposible
    ? `En "${imposible.nombre}" la cantidad debe estar entre 1 y ${maximos[imposible.tipo]}`
    : null;
};

const toRewardValues = (item) => ({
  recompensa: item.recompensa.trim() || null,
  recompensa_detalle: item.recompensa_detalle.trim() || null,
  recompensa_se_entrega: item.recompensa_se_entrega,
});

// Valores que recibe guardar_pasaporte en la base
export const toPassportValues = (form, imagen_url) => ({
  id: form.id,
  nombre: form.nombre.trim(),
  descripcion: form.descripcion.trim() || null,
  imagen_url: imagen_url || null,
  fecha_inicio: form.fecha_inicio,
  fecha_fin: form.fecha_fin || null,
  activo: form.activo,
  orden: Number(form.orden),
  colecciones: form.colecciones.map((coleccion) => ({
    id: coleccion.id,
    nombre: coleccion.nombre.trim(),
    id_experiencia: coleccion.id_experiencia
      ? Number(coleccion.id_experiencia)
      : null,
    lugares: coleccion.lugares,
    ...toRewardValues(coleccion),
  })),
  logros: form.logros.map((logro) => ({
    id: logro.id,
    nombre: logro.nombre.trim(),
    descripcion: logro.descripcion.trim() || null,
    tipo: logro.tipo,
    cantidad: logro.tipo === "completo" ? null : Number(logro.cantidad),
    ...toRewardValues(logro),
  })),
});
