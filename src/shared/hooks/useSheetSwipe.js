// src/shared/hooks/useSheetSwipe.js
import { useEffect, useRef } from "react";

const DISTANCIA_PARA_BAJAR = 90;
const DISTANCIA_PARA_SUBIR = 40;
const VELOCIDAD_RAPIDA = 0.5; // píxeles por milisegundo
const DISTANCIA_MINIMA = 6;
// Un deslizamiento rápido también cuenta, si no fue solo un roce
const DISTANCIA_MINIMA_RAPIDA = 30;
const DURACION_MS = 200;

// Indica si el texto tocado ya se desplazó; en ese caso el gesto es del texto
const isContentScrolled = (target, sheet) => {
  for (let el = target; el && el !== sheet; el = el.parentElement) {
    if (el.scrollTop > 0) return true;
  }

  return false;
};

// Permite deslizar una tarjeta: hacia abajo se cierra y hacia arriba se
// despliega. Desplegada, primero vuelve a su tamaño y después se cierra.
// onToggleExpanded: solo en las tarjetas que se despliegan
// Devuelve la referencia que se coloca en la tarjeta
export const useSheetSwipe = ({ onClose, isExpanded, onToggleExpanded }) => {
  const sheetRef = useRef(null);
  const optionsRef = useRef({ onClose, isExpanded, onToggleExpanded });

  useEffect(() => {
    optionsRef.current = { onClose, isExpanded, onToggleExpanded };
  }, [onClose, isExpanded, onToggleExpanded]);

  useEffect(() => {
    const sheet = sheetRef.current;

    if (!sheet) return;

    // Gesto en curso: { x, y, time, distancia, direccion }
    // direccion es null hasta saber si la tarjeta sube o baja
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
        direccion: null,
      };
    };

    // Devuelve true cuando el movimiento arrastra la tarjeta
    const updateSwipe = ({ clientX, clientY }) => {
      if (!gesto) return false;

      const deltaX = clientX - gesto.x;
      const deltaY = clientY - gesto.y;

      if (!gesto.direccion) {
        if (Math.hypot(deltaX, deltaY) < DISTANCIA_MINIMA) return false;

        const { isExpanded, onToggleExpanded } = optionsRef.current;
        const puedeSubir = onToggleExpanded && !isExpanded;

        // Hacia los lados, o hacia arriba si ya no puede subir, no es un gesto
        // de la tarjeta: se deja que el texto se desplace
        if (
          Math.abs(deltaY) <= Math.abs(deltaX) ||
          (deltaY < 0 && !puedeSubir)
        ) {
          gesto = null;
          return false;
        }

        gesto.direccion = deltaY < 0 ? "arriba" : "abajo";
        ignorarClic = true;
      }

      if (gesto.direccion === "arriba") {
        gesto.distancia = Math.max(0, -deltaY);
        // Sube solo un poco mientras se arrastra; al soltar se despliega
        moveSheet(`translateY(-${Math.min(30, gesto.distancia * 0.3)}px)`, false);
      } else {
        gesto.distancia = Math.max(0, deltaY);
        moveSheet(`translateY(${gesto.distancia}px)`, false);
      }

      return true;
    };

    const endSwipe = () => {
      if (!gesto) return;

      const { direccion, distancia, time } = gesto;
      gesto = null;

      if (!direccion) return;

      const velocidad = distancia / Math.max(1, Date.now() - time);
      const distanciaNecesaria =
        direccion === "arriba" ? DISTANCIA_PARA_SUBIR : DISTANCIA_PARA_BAJAR;
      const completo =
        distancia > distanciaNecesaria ||
        (distancia > DISTANCIA_MINIMA_RAPIDA && velocidad > VELOCIDAD_RAPIDA);

      if (completo && direccion === "abajo" && !optionsRef.current.isExpanded) {
        moveSheet("translateY(100vh)", true);
        closeTimer = setTimeout(
          () => optionsRef.current.onClose?.(),
          DURACION_MS,
        );
        return;
      }

      moveSheet("", true);
      if (completo) optionsRef.current.onToggleExpanded?.();
    };

    const cancelSwipe = () => {
      if (gesto?.direccion) moveSheet("", true);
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
