// src/shared/hooks/useSwipeDown.js
import { useEffect, useRef } from "react";

const DISTANCIA_PARA_CERRAR = 90;
const VELOCIDAD_PARA_CERRAR = 0.5; // píxeles por milisegundo
const DISTANCIA_MINIMA = 6;
// Un deslizamiento rápido también cierra, si no fue solo un roce
const DISTANCIA_MINIMA_RAPIDA = 30;
const DURACION_MS = 200;

// Indica si el texto tocado ya se desplazó; en ese caso el gesto es del texto
const isContentScrolled = (target, sheet) => {
  for (let el = target; el && el !== sheet; el = el.parentElement) {
    if (el.scrollTop > 0) return true;
  }

  return false;
};

// Permite deslizar una tarjeta hacia abajo para cerrarla.
// Devuelve la referencia que se coloca en la tarjeta
export const useSwipeDown = (onClose) => {
  const sheetRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const sheet = sheetRef.current;

    if (!sheet) return;

    // Gesto en curso: { x, y, time, distancia, arrastrando }
    let gesto = null;
    let ignorarClic = false;
    let closeTimer = null;

    const moveSheet = (transform, animado) => {
      sheet.style.transition = animado
        ? `transform ${DURACION_MS}ms ease-out`
        : "none";
      sheet.style.transform = transform;
    };

    const startSwipe = (target, { clientX, clientY }) => {
      ignorarClic = false;

      if (closeTimer || isContentScrolled(target, sheet)) return;

      gesto = {
        x: clientX,
        y: clientY,
        time: Date.now(),
        distancia: 0,
        arrastrando: false,
      };
    };

    // Devuelve true cuando el movimiento arrastra la tarjeta
    const updateSwipe = ({ clientX, clientY }) => {
      if (!gesto) return false;

      const deltaX = clientX - gesto.x;
      const deltaY = clientY - gesto.y;

      if (!gesto.arrastrando) {
        if (Math.hypot(deltaX, deltaY) < DISTANCIA_MINIMA) return false;

        // Hacia arriba o hacia los lados no es para cerrar
        if (deltaY <= Math.abs(deltaX)) {
          gesto = null;
          return false;
        }

        gesto.arrastrando = true;
        ignorarClic = true;
      }

      gesto.distancia = Math.max(0, deltaY);
      moveSheet(`translateY(${gesto.distancia}px)`, false);

      return true;
    };

    const endSwipe = () => {
      if (!gesto) return;

      const { arrastrando, distancia, time } = gesto;
      gesto = null;

      if (!arrastrando) return;

      const velocidad = distancia / Math.max(1, Date.now() - time);
      const cerrar =
        distancia > DISTANCIA_PARA_CERRAR ||
        (distancia > DISTANCIA_MINIMA_RAPIDA &&
          velocidad > VELOCIDAD_PARA_CERRAR);

      if (!cerrar) {
        moveSheet("", true);
        return;
      }

      moveSheet("translateY(100vh)", true);
      closeTimer = setTimeout(() => onCloseRef.current?.(), DURACION_MS);
    };

    const cancelSwipe = () => {
      if (gesto?.arrastrando) moveSheet("", true);
      gesto = null;
    };

    // Dedo
    const handleTouchStart = (event) => {
      if (event.touches.length > 1) {
        cancelSwipe();
        return;
      }

      startSwipe(event.target, event.touches[0]);
    };

    const handleTouchMove = (event) => {
      // Evita que la página se desplace mientras se arrastra la tarjeta
      if (updateSwipe(event.touches[0]) && event.cancelable) {
        event.preventDefault();
      }
    };

    // Mouse
    const handleMouseMove = (event) => {
      if (updateSwipe(event)) window.getSelection()?.removeAllRanges();
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      endSwipe();
    };

    const handleMouseDown = (event) => {
      if (event.button !== 0) return;

      startSwipe(event.target, event);
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    };

    // Al soltar después de arrastrar no se debe presionar un botón
    const handleClick = (event) => {
      if (!ignorarClic) return;

      ignorarClic = false;
      event.preventDefault();
      event.stopPropagation();
    };

    const preventImageDrag = (event) => event.preventDefault();

    sheet.addEventListener("touchstart", handleTouchStart, { passive: true });
    sheet.addEventListener("touchmove", handleTouchMove, { passive: false });
    sheet.addEventListener("touchend", endSwipe);
    sheet.addEventListener("touchcancel", cancelSwipe);
    sheet.addEventListener("mousedown", handleMouseDown);
    sheet.addEventListener("click", handleClick, true);
    sheet.addEventListener("dragstart", preventImageDrag);

    return () => {
      clearTimeout(closeTimer);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      sheet.removeEventListener("touchstart", handleTouchStart);
      sheet.removeEventListener("touchmove", handleTouchMove);
      sheet.removeEventListener("touchend", endSwipe);
      sheet.removeEventListener("touchcancel", cancelSwipe);
      sheet.removeEventListener("mousedown", handleMouseDown);
      sheet.removeEventListener("click", handleClick, true);
      sheet.removeEventListener("dragstart", preventImageDrag);
    };
  }, []);

  return sheetRef;
};
