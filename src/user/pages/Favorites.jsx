import React, { useEffect, useState } from "react";
import FavoritesC from "../components/FavoritesC";
import {
  getLugaresFavoritosPorUsuario,
  removeFavorito,
} from "../../services/lugar.service";

import { useAuth } from "../../context/AuthContext";
import { showMessage } from "../../lib/dialogs";

function Favorites() {
  // null mientras se cargan
  const [lugaresGuardados, setLugaresGuardados] = useState(null);
  const { userData } = useAuth();

  useEffect(() => {
    const fetchPlaces = async () => {
      const { favoritos, error } = await getLugaresFavoritosPorUsuario(
        userData.id,
      );

      if (error) {
        console.error(error);
        return;
      }

      setLugaresGuardados(favoritos);
    };

    if (userData?.id) {
      fetchPlaces();
    }
  }, [userData?.id]);

  // Quita un lugar de la lista cuando la base de datos confirma el cambio
  const handleRemove = async (idLugar) => {
    const { error } = await removeFavorito(userData.id, idLugar);

    if (error) {
      console.error(error);
      await showMessage("No se pudo quitar el lugar, intenta de nuevo.");
      return;
    }

    setLugaresGuardados((actuales) =>
      actuales.filter((lugar) => lugar.id !== idLugar),
    );
  };

  return (
    <FavoritesC
      lugaresGuardados={userData?.id ? lugaresGuardados : []}
      isLoggedIn={!!userData?.id}
      onRemove={handleRemove}
    />
  );
}

export default Favorites;
