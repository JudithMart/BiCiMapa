// src/user/hooks/useBicitasPerfil.js
import { useEffect, useState } from "react";
import { getBicitasPerfil } from "../../services/bicitas_perfil.service";

// Contenido de la tarjeta de BiCitas; es {} mientras carga
export const useBicitasPerfil = () => {
  const [perfil, setPerfil] = useState({});

  useEffect(() => {
    const fetchPerfil = async () => {
      const { data, error } = await getBicitasPerfil();

      if (error) {
        console.error(error);
        return;
      }

      setPerfil(data);
    };

    fetchPerfil();
  }, []);

  return perfil;
};
