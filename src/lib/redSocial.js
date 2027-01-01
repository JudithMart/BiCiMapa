// src/lib/redSocial.js
const REDES = [
  { id: "instagram", nombre: "Instagram", sitios: ["instagram.com"] },
  { id: "facebook", nombre: "Facebook", sitios: ["facebook.com", "fb.com"] },
  { id: "tiktok", nombre: "TikTok", sitios: ["tiktok.com"] },
  { id: "youtube", nombre: "YouTube", sitios: ["youtube.com", "youtu.be"] },
  { id: "x", nombre: "X", sitios: ["x.com", "twitter.com"] },
];

// Solo se aceptan enlaces seguros
export const isSecureUrl = (texto) => {
  try {
    return new URL(texto).protocol === "https:";
  } catch {
    return false;
  }
};

// Red a la que lleva un enlace seguro: { id, nombre }. Es null si es otro sitio
export const getSocialNetwork = (url) => {
  const { hostname } = new URL(url);

  return (
    REDES.find(({ sitios }) =>
      sitios.some(
        (sitio) => hostname === sitio || hostname.endsWith(`.${sitio}`),
      ),
    ) ?? null
  );
};
