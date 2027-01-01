// src/user/hooks/useMonthlyChallenge.js
import { useCallback, useEffect, useMemo, useState } from "react";
import { toLocalDay } from "../../lib/fechas";
import {
  getRetoActivo,
  getRetoLugares,
  getUnionReto,
  getVisitasDelReto,
  unirseAReto,
} from "../../services/reto.service";
import { getVisitedLugares } from "../../services/visita.service";

// Reto vigente con sus lugares y, si hay sesión, el avance del usuario.
// reto es null cuando no hay un reto vigente
export const useMonthlyChallenge = (userData) => {
  const [retoActivo, setRetoActivo] = useState(null);
  // null mientras se cargan
  const [visitas, setVisitas] = useState(null);
  const [unido, setUnido] = useState(false);

  useEffect(() => {
    const fetchReto = async () => {
      const { data, error } = await getRetoActivo();

      if (error) console.error(error);
      if (!data || data.fecha_fin < toLocalDay()) return;

      const { data: lugares, error: lugaresError } = await getRetoLugares(
        data.id,
      );

      if (lugaresError) {
        console.error(lugaresError);
        return;
      }

      setRetoActivo({
        ...data,
        lugarIds: lugares.map((item) => item.id_lugar),
        // La base no entrega los lugares que son solo para Premium
        lugaresPremium: lugares.filter(({ lugar }) => !lugar).length,
      });
    };

    fetchReto();
  }, []);

  const idUsuario = userData?.id;

  const idReto = retoActivo?.id;

  const refreshVisitas = useCallback(async () => {
    if (!idUsuario) {
      setVisitas([]);
      return;
    }

    const { data, error } = await getVisitedLugares(idUsuario);

    if (error) {
      console.error(error);
      return;
    }

    setVisitas(data);
  }, [idUsuario]);

  useEffect(() => {
    const fetchVisitas = async () => {
      await refreshVisitas();
    };

    fetchVisitas();
  }, [refreshVisitas]);

  const refreshUnion = useCallback(async () => {
    if (!idUsuario || !idReto) {
      setUnido(false);
      return;
    }

    const { unido, error } = await getUnionReto(idUsuario, idReto);

    if (error) {
      console.error(error);
      return;
    }

    setUnido(unido);
  }, [idUsuario, idReto]);

  useEffect(() => {
    const fetchUnion = async () => {
      await refreshUnion();
    };

    fetchUnion();
  }, [refreshUnion]);

  // Vuelve a leer las visitas y si ya se unió, por ejemplo después de
  // registrar una visita o si se unió desde otro teléfono
  const refreshChallenge = () =>
    Promise.all([refreshVisitas(), refreshUnion()]);

  const reto = useMemo(() => {
    if (!retoActivo) return null;

    const visitadosIds = [
      ...new Set(
        getVisitasDelReto(visitas || [], retoActivo).map((visita) => visita.id_lugar),
      ),
    ].filter((id) => retoActivo.lugarIds.includes(id));

    const requeridas = retoActivo.visitas_requeridas;

    return {
      ...retoActivo,
      visitadosIds,
      requeridas,
      completadas: Math.min(visitadosIds.length, requeridas),
      completado: visitadosIds.length >= requeridas,
      unido,
    };
  }, [retoActivo, visitas, unido]);

  // Une al usuario al reto. Devuelve false si no se pudo
  const joinChallenge = async () => {
    const { error } = await unirseAReto(retoActivo.id);

    if (error) {
      console.error(error);
      return false;
    }

    setUnido(true);
    return true;
  };

  return { reto, visitas, joinChallenge, refreshChallenge };
};
