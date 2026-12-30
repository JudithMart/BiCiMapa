import React, { useEffect, useState } from "react";
import AdminExperience from "../components/Experience/AdminExperience";
import { getAllExperiences } from "../../services/admin_experience.service";
import { getAllPlaces } from "../../services/admin_places.service";

function AdminExperiencePage() {
  const [experiencias, setExperiencias] = useState([]);
  const [lugares, setLugares] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const [experienciasResult, lugaresResult] = await Promise.all([
        getAllExperiences(),
        getAllPlaces(),
      ]);

      if (experienciasResult.error) console.error(experienciasResult.error);
      if (lugaresResult.error) console.error(lugaresResult.error);

      setExperiencias(experienciasResult.data || []);
      setLugares(lugaresResult.data || []);
    };

    loadData();
  }, []);

  return <AdminExperience experiencias={experiencias} lugares={lugares} />;
}

export default AdminExperiencePage;
