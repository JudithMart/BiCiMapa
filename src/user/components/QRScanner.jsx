import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useRef, useState } from "react";

// Lee códigos QR con la cámara. Permanece abierta mientras la pantalla está
// visible; quien la usa decide en onScanSuccess qué lecturas atender
function QRScanner({ onScanSuccess }) {
  const [errorCamara, setErrorCamara] = useState(false);
  const onScanSuccessRef = useRef(onScanSuccess);

  // Guarda la función más reciente sin tener que reiniciar la cámara
  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
  }, [onScanSuccess]);

  useEffect(() => {
    let html5QrCode = null;
    let inicio = null;

    const startScanner = async () => {
      try {
        html5QrCode = new Html5Qrcode("reader");

        await html5QrCode.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: {
              width: 220,
              height: 220,
            },
            aspectRatio: 1,
          },
          (decodedText) => onScanSuccessRef.current(decodedText),
          () => {}
        );
      } catch (err) {
        console.error(err);
        setErrorCamara(true);
      }
    };

    // Espera un instante para no abrir la cámara dos veces si React vuelve a
    // montar el componente
    const espera = setTimeout(() => {
      inicio = startScanner();
    }, 0);

    return () => {
      clearTimeout(espera);

      // La cámara puede seguir abriéndose: se apaga cuando termina de iniciar
      inicio?.then(() => {
        if (html5QrCode?.isScanning) html5QrCode.stop().catch(() => {});
      });
    };
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div
        id="reader"
        className={`overflow-hidden rounded-[28px] ${errorCamara ? "hidden" : ""}`}
        style={{
          width: "240px",
          height: "240px",
        }}
      />
      {errorCamara && (
        <p className="text-texto text-sm text-center px-4 pb-2">
          No se pudo abrir la cámara. Revisa el permiso o escribe el código.
        </p>
      )}
    </div>
  );
}

export default QRScanner;
