// src/admin/hooks/useUserVisits.js
import { useState } from "react";
import { getPlacesVisitedByUser } from "../../services/admin.service";

// Usuario elegido y sus visitas, para la ventana UserVisit
export const useUserVisits = () => {
  const [user, setUser] = useState(null);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const openVisits = async (usuario) => {
    setUser(usuario);
    setLoading(true);
    setError(null);

    const { data, error } = await getPlacesVisitedByUser(usuario.id);

    if (error) {
      console.error(error);
      setError("No se pudieron cargar las visitas de este usuario.");
    }

    setVisits(data || []);
    setLoading(false);
  };

  const closeVisits = () => {
    setUser(null);
    setVisits([]);
    setError(null);
  };

  return { user, visits, loading, error, openVisits, closeVisits };
};
