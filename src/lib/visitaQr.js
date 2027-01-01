// src/lib/visitaQr.js

// Enlace que guarda el QR de visita: al leerlo con la cámara del celular abre la
// app en ese lugar, lista para registrar la visita
export const getVisitUrl = (slug, token) =>
  `${window.location.origin}/mapa?${new URLSearchParams({ place: slug, qr: token })}`;

// Código de un QR leído dentro de la app. Los de visita son un enlace y los de
// promoción son solo el código
export const getQrCode = (texto) => {
  try {
    return new URL(texto).searchParams.get("qr") ?? texto.trim();
  } catch {
    return texto.trim();
  }
};
