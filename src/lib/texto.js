// src/lib/texto.js

// Sin acentos ni mayúsculas, para comparar lo que se escribe
const normalizeText = (text) =>
  (text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// Indica si el texto contiene lo buscado: "cafe" encuentra "Café"
export const matchesSearch = (text, search) =>
  normalizeText(text).includes(normalizeText(search).trim());
