import React, { useEffect, useState } from "react";
import AdminPlan from "../components/Plan/AdminPlan";
import { getAllPlans } from "../../services/admin_plan.service";
import { getAllPlaces } from "../../services/admin_places.service";
import { getPlaceTypes } from "../../services/admin_place_types.service";

function AdminPlanPage() {
  const [planes, setPlanes] = useState([]);
  const [lugares, setLugares] = useState([]);
  const [tipos, setTipos] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const [planesResult, lugaresResult, tiposResult] = await Promise.all([
        getAllPlans(),
        getAllPlaces(),
        getPlaceTypes(),
      ]);

      if (planesResult.error) console.error(planesResult.error);
      if (lugaresResult.error) console.error(lugaresResult.error);
      if (tiposResult.error) console.error(tiposResult.error);

      setPlanes(planesResult.data || []);
      setLugares(lugaresResult.data || []);
      setTipos(tiposResult.data || []);
    };

    loadData();
  }, []);

  return <AdminPlan planes={planes} lugares={lugares} tipos={tipos} />;
}

export default AdminPlanPage;
