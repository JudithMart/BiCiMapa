// src/user/hooks/usePassports.js
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getAvancePasaportes,
  getPasaportes,
} from "../../services/pasaporte.service";
import { buildPassports } from "../utils/passportProgress";

const SIN_AVANCE = { sellos: [], recompensas: [] };

// Pasaportes con el avance del usuario. Sin sesión se ven sin sellos
export const usePassports = (idUsuario) => {
  const [pasaportes, setPasaportes] = useState(null);
  // Guarda de quién es el avance, para no mostrar el de otra cuenta
  const [avance, setAvance] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const fetchPasaportes = async () => {
      const { data, error } = await getPasaportes();

      if (error) {
        console.error(error);
        setHasError(true);
        return;
      }

      setPasaportes(data);
    };

    // Con otra cuenta cambian los lugares que la base deja ver
    fetchPasaportes();
  }, [idUsuario]);

  // Vuelve a leer los sellos, por ejemplo después de registrar una visita
  const refreshStamps = useCallback(async () => {
    if (!idUsuario) return;

    const { error, ...nuevoAvance } = await getAvancePasaportes(idUsuario);

    if (error) {
      console.error(error);
      setHasError(true);
      return;
    }

    setAvance({ ...nuevoAvance, idUsuario });
  }, [idUsuario]);

  useEffect(() => {
    const fetchStamps = async () => {
      await refreshStamps();
    };

    fetchStamps();
  }, [refreshStamps]);

  const avanceActual = avance?.idUsuario === idUsuario ? avance : null;
  const isReady = !!pasaportes && (!idUsuario || !!avanceActual);

  const passports = useMemo(
    () =>
      isReady ? buildPassports(pasaportes, avanceActual ?? SIN_AVANCE) : [],
    [isReady, pasaportes, avanceActual],
  );

  return {
    passports,
    isLoading: !isReady && !hasError,
    hasError: hasError && !isReady,
    refreshStamps,
  };
};
