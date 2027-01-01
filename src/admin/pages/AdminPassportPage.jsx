import React, { useEffect, useState } from "react";
import AdminPassport from "../components/Passport/AdminPassport";
import EarnedRewards from "../components/Passport/EarnedRewards";
import { getAllExperiences } from "../../services/admin_experience.service";
import {
  getAllPassports,
  getEarnedRewards,
} from "../../services/admin_passport.service";
import { getAllPlaces } from "../../services/admin_places.service";

function AdminPassportPage() {
  const [data, setData] = useState({
    pasaportes: [],
    experiencias: [],
    lugares: [],
    // null mientras se cargan o si fallan, para no mostrar una lista vacía
    recompensas: null,
  });

  useEffect(() => {
    const loadData = async () => {
      const [pasaportes, experiencias, lugares, recompensas] =
        await Promise.all([
          getAllPassports(),
          getAllExperiences(),
          getAllPlaces(),
          getEarnedRewards(),
        ]);

      [pasaportes, experiencias, lugares, recompensas].forEach(({ error }) => {
        if (error) console.error(error);
      });

      setData({
        pasaportes: pasaportes.data || [],
        experiencias: experiencias.data || [],
        lugares: lugares.data || [],
        recompensas: recompensas.data,
      });
    };

    loadData();
  }, []);

  const { recompensas, ...passportData } = data;

  return (
    <>
      <AdminPassport {...passportData} />
      {recompensas && <EarnedRewards recompensas={recompensas} />}
    </>
  );
}

export default AdminPassportPage;
