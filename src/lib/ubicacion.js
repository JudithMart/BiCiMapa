// src/lib/ubicacion.js

const MENSAJE_SIN_PERMISO =
  "Permite el acceso a tu ubicación para registrar la visita.";
const MENSAJE_SIN_SENAL =
  "No pudimos obtener tu ubicación. Revisa que el GPS esté encendido.";

// Pide al teléfono su ubicación actual.
// Si no se puede, el error trae un mensaje listo para mostrarse
export const getCurrentLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error(MENSAJE_SIN_SENAL));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitud: coords.latitude,
          longitud: coords.longitude,
          precision: coords.accuracy,
        }),
      (error) =>
        reject(
          new Error(
            error.code === error.PERMISSION_DENIED
              ? MENSAJE_SIN_PERMISO
              : MENSAJE_SIN_SENAL,
          ),
        ),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
  });
