// Fondo de bicis de las tarjetas, aclarado para que el texto se lea bien.
// 0 deja la textura original y 1 la oculta por completo
const ACLARADO_TEXTURA = 0.4;

export const cardBackground = {
  backgroundImage: `linear-gradient(rgba(255, 255, 255, ${ACLARADO_TEXTURA}), rgba(255, 255, 255, ${ACLARADO_TEXTURA})), url('/Fondos/FondoBicis.jpeg')`,
};

// Arena de la marca en un tono sutil, para botones que no son el principal
export const sandButtonClass = "bg-[#FBF1DD] border border-[#F3D9A7] text-texto";
