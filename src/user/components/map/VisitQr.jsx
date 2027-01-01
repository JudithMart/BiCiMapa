// src/user/components/map/VisitQr.jsx
import { useRef, useState } from "react";
import { LuCheck } from "react-icons/lu";
import { getQrCode } from "../../../lib/visitaQr";
import QRScanner from "../QRScanner";

// Registro con el QR del lugar: se escanea o se escribe su código.
// initialCode: viene de leer el QR con la cámara del celular
function VisitQr({ initialCode = "", isSending, onChange, onSubmit }) {
  const [code, setCode] = useState(initialCode);
  // El último código leído: la cámara lo lee varias veces por segundo
  const lastScanRef = useRef("");

  const handleScan = (texto) => {
    const leido = getQrCode(texto);

    if (isSending || !leido || leido === lastScanRef.current) return;

    lastScanRef.current = leido;
    setCode(leido);
    onSubmit(leido);
  };

  return (
    <>
      {initialCode ? (
        <p className="flex items-center gap-3 px-4 py-3 rounded-xl bg-secundary text-primary text-sm">
          <LuCheck className="text-xl shrink-0" />
          Ya leímos el QR. Solo falta confirmar que estás aquí.
        </p>
      ) : (
        <>
          <p className="mb-3 text-texto text-base leading-snug">
            Escanea el QR de visita que está en el lugar
          </p>
          <QRScanner onScanSuccess={handleScan} />
          <label className="block mt-3 text-xs text-gray-500">
            ¿No se lee? Escribe su código
            <input
              type="text"
              value={code}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => {
                setCode(e.target.value);
                onChange();
              }}
              className="font-sans w-full min-h-11 mt-1 px-4 rounded-xl border border-[#F6B4B7] text-base text-texto text-center focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
        </>
      )}

      <button
        type="button"
        onClick={() => onSubmit(getQrCode(code))}
        disabled={!code.trim() || isSending}
        className="w-full min-h-11 mt-4 px-4 py-2 rounded-xl shadow-md bg-primary text-white text-sm font-medium disabled:opacity-60"
      >
        {isSending ? "Revisando tu ubicación..." : "Registrar mi visita"}
      </button>
    </>
  );
}

export default VisitQr;
