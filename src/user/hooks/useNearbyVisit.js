// src/user/hooks/useNearbyVisit.js
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getLugaresConRegistro } from "../../services/visita.service";
import { distanceInMeters } from "../components/map/utils/geo";
import { getClosedNearbyIds, saveClosedNearbyIds } from "../utils/seenNotices";
import { isRecentVisit } from "../utils/visitStatus";

// Más lejos ya no se puede decir que la persona está en el lugar
const DISTANCIA_MAXIMA_METROS = 40;
// Al cerrar un aviso no sale el de otro lugar hasta alejarse esta distancia
const DISTANCIA_PARA_OTRO_AVISO_METROS = 80;

// Lugar donde está la persona y puede registrar su visita. Es null si no hay,
// si ya lo visitó en las últimas 24 horas o si hoy cerró su aviso.
// visitas: null mientras se cargan
export const useNearbyVisit = ({ userLocation, places, visitas }) => {
  const [registrableIds, setRegistrableIds] = useState([]);
  const [closedIds, setClosedIds] = useState(getClosedNearbyIds);
  // Dónde estaba la persona al cerrar el último aviso
  const [closedAt, setClosedAt] = useState(null);
  const locationRef = useRef(userLocation);

  useEffect(() => {
    locationRef.current = userLocation;
  }, [userLocation]);

  useEffect(() => {
    const fetchIds = async () => {
      const { ids, error } = await getLugaresConRegistro();

      if (error) console.error(error);
      setRegistrableIds(ids);
    };

    fetchIds();
  }, []);

  const nearbyPlace = useMemo(() => {
    if (!userLocation || !visitas) return null;
    if (
      closedAt &&
      distanceInMeters(userLocation, closedAt) <
        DISTANCIA_PARA_OTRO_AVISO_METROS
    ) {
      return null;
    }

    const visitedIds = visitas
      .filter(isRecentVisit)
      .map(({ id_lugar }) => id_lugar);

    const [closest] = places
      .filter(
        ({ id }) =>
          registrableIds.includes(id) &&
          !closedIds.includes(id) &&
          !visitedIds.includes(id),
      )
      .map((place) => ({
        place,
        distance: distanceInMeters(userLocation, [
          place.longitud,
          place.latitud,
        ]),
      }))
      .filter(
        ({ place, distance }) =>
          distance <= Math.min(place.radio_visita, DISTANCIA_MAXIMA_METROS),
      )
      .sort((a, b) => a.distance - b.distance);

    return closest?.place ?? null;
  }, [userLocation, places, visitas, registrableIds, closedIds, closedAt]);

  // No vuelve a avisar de ese lugar durante el día
  const closeNearby = useCallback((idLugar) => {
    const ids = [...new Set([...getClosedNearbyIds(), idLugar])];

    saveClosedNearbyIds(ids);
    setClosedIds(ids);
    setClosedAt(locationRef.current);
  }, []);

  return { nearbyPlace, closeNearby };
};
