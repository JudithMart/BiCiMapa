import React from "react";
import ValidationC from "../components/ValidationC";
import { useParams, useLocation } from "react-router-dom";

function Validation() {
  const { promocionId } = useParams();
  const location = useLocation();

  const { nombreLugar, descripcion, descuento, imagenLugar } =
    location.state || {};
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
