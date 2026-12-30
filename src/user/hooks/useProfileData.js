// src/user/hooks/useProfileData.js
import { useEffect, useMemo, useState } from "react";
import {
  getRetosConLugares,
  getRetosUnidos,
} from "../../services/reto.service";
import { getVisitedLugares } from "../../services/visita.service";
import { groupChallenges, groupVisitsByPlace } from "../utils/profileData";

// Retos y lugares visitados del usuario, listos para mostrarse en su perfil
export const useProfileData = (idUsuario) => {
  const [data, setData] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!idUsuario) return;

    let isCurrent = true;

    const fetchData = async () => {
      const [retos, visitas, unidos] = await Promise.all([
        getRetosConLugares(),
        getVisitedLugares(idUsuario),
        getRetosUnidos(idUsuario),
      ]);

      if (!isCurrent) return;

      const error = retos.error || visitas.error || unidos.error;

      if (error) {
        console.error(error);
        setHasError(true);
        return;
      }

      setData({
        retos: retos.data,
        visitas: visitas.data,
        unidosIds: unidos.ids,
      });
    };

    fetchData();

    return () => {
      isCurrent = false;
    };
  }, [idUsuario]);

  return useMemo(
    () => ({
      isLoading: !data && !hasError,
      hasError,
      retos: data && groupChallenges(data.retos, data.visitas, data.unidosIds),
      lugares: data && groupVisitsByPlace(data.visitas),
    }),
    [data, hasError],
  );
};
