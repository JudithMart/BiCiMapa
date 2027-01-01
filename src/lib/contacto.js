// src/lib/contacto.js
const LADA_MEXICO = "52";

// Enlace para escribir por WhatsApp. Un número de 10 dígitos es de México
export const getWhatsAppUrl = (numero, mensaje) => {
  const digitos = numero.replace(/\D/g, "");
  const completo =
    digitos.length === 10 ? `${LADA_MEXICO}${digitos}` : digitos;

  return `https://wa.me/${completo}?text=${encodeURIComponent(mensaje)}`;
};

// Solo el usuario de Instagram, aunque se escriba con @ o el enlace completo
export const getInstagramUser = (texto) =>
  texto
    .trim()
    .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?]/)[0];
