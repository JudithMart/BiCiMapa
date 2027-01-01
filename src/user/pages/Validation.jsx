import React from "react";
import ValidationC from "../components/ValidationC";
import { Navigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Canjear una promoción. Sin Premium regresa a la lista, donde se ven con candado
function Validation() {
  const { userData } = useAuth();
  const { promocionId } = useParams();
  const location = useLocation();

  const { nombreLugar, descripcion, descuento, imagenLugar } =
    location.state || {};

  if (!userData?.es_premium) return <Navigate to="/promociones" replace />;

  return (
    <>
    
      <ValidationC
        promocionId={promocionId}
        nombreLugar={nombreLugar}
        descripcion={descripcion}
        descuento={descuento}
        imagenLugar={imagenLugar || "/Tipos/sinTipo/lugarMorelia.png"}
      />
    </>
  );
}

export default Validation;
