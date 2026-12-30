import React, { useEffect, useState } from "react";
import AdminPlan from "../components/Plan/AdminPlan";
import { getAllPlans } from "../../services/admin_plan.service";
import { getAllPlaces } from "../../services/admin_places.service";

function AdminPlanPage() {
  const [planes, setPlanes] = useState([]);
  const [lugares, setLugares] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const [planesResult, lugaresResult] = await Promise.all([
        getAllPlans(),
        getAllPlaces(),
      ]);

      if (planesResult.error) console.error(planesResult.error);
      if (lugaresResult.error) console.error(lugaresResult.error);

      setPlanes(planesResult.data || []);
      setLugares(lugaresResult.data || []);
    };

    loadData();
  }, []);

  return <AdminPlan planes={planes} lugares={lugares} />;
}

export default AdminPlanPage;
