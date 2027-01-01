// src/admin/pages/AdminBicitasProfilePage.jsx
import { useEffect, useState } from "react";
import BicitasProfileForm from "../components/BicitasProfile/BicitasProfileForm";
import { getBicitasPerfil } from "../../services/bicitas_perfil.service";

// Edición de la tarjeta de BiCitas Históricas que se ve en el mapa
function AdminBicitasProfilePage() {
  const [perfil, setPerfil] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      const { data, error } = await getBicitasPerfil();

      if (error) console.error(error);
      setPerfil(data);
    };

    loadData();
  }, []);

  return (
    <>
      <h1 className="text-3xl font-bold text-texto">Nuestra tarjeta</h1>
      <p className="mt-1 text-sm text-gray-600">
        Es la tarjeta que se abre al tocar BiCitas en el mapa. Lo que dejes
        vacío no se muestra. Las rutas se cambian en la sección Rutas.
      </p>

      {perfil && <BicitasProfileForm perfil={perfil} />}
    </>
  );
}

export default AdminBicitasProfilePage;
