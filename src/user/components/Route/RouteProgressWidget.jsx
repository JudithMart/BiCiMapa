// src/user/components/Route/RouteProgressWidget.jsx
import React from "react";
import { LuBike } from "react-icons/lu";
import ProgressWidget from "./ProgressWidget";

// Avance de la ruta BiCitas activa
function RouteProgressWidget({ bicitasProgress, onClick, onCancel }) {
  if (!bicitasProgress) return null;

  return (
    <ProgressWidget
      icon={<LuBike />}
      completadas={bicitasProgress.puntoActual - 1}
      total={bicitasProgress.ruta?.ruta_lugar?.length || 0}
      siguienteNombre={bicitasProgress.lugarActual?.nombre}
      onClick={onClick}
      onCancel={onCancel}
      cancelLabel="Cancelar ruta"
    />
  );
}

export default RouteProgressWidget;
