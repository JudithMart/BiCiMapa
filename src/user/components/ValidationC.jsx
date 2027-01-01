import React, { useRef, useState } from "react";
import QRScanner from "./QRScanner";
import { QrCode } from "lucide-react";
import { registrarVisitaPromocion } from "../../services/visita.service";
import { getQrCode } from "../../lib/visitaQr";
import { useNavigate } from "react-router-dom";


function ValidationC({
  promocionId,
  nombreLugar,
  descuento,
  imagenLugar,
}) {
  const [codigo, setCodigo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState(""); // success | error
  const [revisando, setRevisando] = useState(false);
  const navigate = useNavigate();
  // Evita registrar dos veces mientras se valida o se muestra el resultado
  const validandoRef = useRef(false);

  const mostrarMensaje = (msg, tipo = "success", destino = "/perfil") => {
    setMensaje(msg);
    setTipoMensaje(tipo);
    if (tipo === "success") {
      setTimeout(() => {
        setMensaje("");
        navigate(destino);
      }, 1800);
    } else {
      setTimeout(() => {
        setMensaje("");
        validandoRef.current = false;
      }, 3500);
    }
  };

  // Valida un código escaneado o escrito a mano
  const validarCodigo = async (texto) => {
    if (validandoRef.current) return;

    validandoRef.current = true;

    const token = getQrCode(texto);
    if (!token) return mostrarMensaje("Ingresa un token", "error");

    setRevisando(true);
    const response = await registrarVisitaPromocion({
      token,
      idPromocion: promocionId,
    });
    setRevisando(false);

    if (response.success) {
      // Si ganó un sello, lo ve en su pasaporte
      if (response.sellos?.length > 0) {
        mostrarMensaje("¡Ganaste un sello!", "success", "/pasaporte");
      } else {
        mostrarMensaje(response.message, "success");
      }
    } else {
      mostrarMensaje(response.message || "Error al registrar visita", "error");
    }
  };

  const handleScan = (decodedText) => {
    if (validandoRef.current) return;

    setCodigo(decodedText);
    validarCodigo(decodedText);
  };

  return (
    <div
      className="w-full min-h-screen overflow-y-auto flex flex-col  justify-center px-5 pt-14 pb-36 bg-cover bg-center"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
      <p className="text-xs font-bold mb-2 text-center text-red-600 italic">
       *Las promociones pueden modificarse dependiendo del lugar
      </p>
      <div className="w-full h-full max-w-sm bg-primary/80 rounded-[30px] shadow-2xl p-5  ">
        {/* HEADER */}
        <div className="flex items-center gap-3 mb-6">
          <img
            src={imagenLugar}
            alt={nombreLugar}
            className="w-14 h-14 rounded-2xl object-cover border-2 border-white"
          />

          <div>
            <p className="text-white text-2xl font-bold">{nombreLugar}</p>

            <p className="text-white/80 text-sm">{descuento}</p>
          </div>
        </div>

        {/* QR TITLE */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-white font-semibold text-lg">Escanea el QR</p>

          <QrCode className="text-white" />
        </div>

        {/* SCANNER */}
        <div className="bg-white rounded-3xl py-2  shadow-lg">
          <QRScanner onScanSuccess={handleScan} />
        </div>

        {/* DESCRIPCIÓN */}
        <p className="text-white/90 text-sm text-center mt-5">
          Muestra este escáner al personal del lugar. Usamos tu ubicación para
          confirmar que estás ahí.
        </p>
        <p className="text-white/90 text-sm text-center mt-5">o</p>

        {/* INPUT PARA TOKEN MANUAL */}
        <div className="mt-3">
          <input
            type="text"
            className="w-full font-sans rounded-xl px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary text-center"
            placeholder="Ingresa el token"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
          />
          <button
            className="mt-2 w-full bg-gray-400 text-white rounded-xl py-2 font-semibold shadow transition hover:bg-gray-600"
            onClick={() => validarCodigo(codigo)}
            disabled={revisando}
            type="button"
          >
            {revisando ? "Revisando tu ubicación..." : "Validar token"}
          </button>
        </div>
        {/* Toast visual para mensajes */}
        {mensaje && (
          <div
            className={`fixed left-1/2 top-8 z-50 -translate-x-1/2 rounded-2xl px-6 py-4 shadow-lg text-center font-normal text-lg animate-fade-in-up transition-all
              ${tipoMensaje === "success" ? "bg-green-700 text-white " : "bg-red-500/90 text-white border-2 "}
            `}
            style={{ minWidth: 220 }}
          >
            {mensaje}
          </div>
        )}


      </div>
    </div>
  );
}

export default ValidationC;
