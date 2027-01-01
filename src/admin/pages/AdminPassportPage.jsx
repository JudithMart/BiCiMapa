import React, { useEffect, useState } from "react";
import AdminPassport from "../components/Passport/AdminPassport";
import EarnedRewards from "../components/Passport/EarnedRewards";
import PassportUsers from "../components/Passport/PassportUsers";
import { getAllExperiences } from "../../services/admin_experience.service";
import {
  getAllPassports,
  getAllStamps,
  getEarnedRewards,
} from "../../services/admin_passport.service";
import { getAllPlaces } from "../../services/admin_places.service";
import { getPasaportes } from "../../services/pasaporte.service";

function AdminPassportPage() {
  const [data, setData] = useState({
    pasaportes: [],
    experiencias: [],
    lugares: [],
    // null mientras se cargan o si fallan, para no mostrar una lista vacía
    recompensas: null,
    avances: null,
  });

  useEffect(() => {
    const loadData = async () => {
      const respuestas = await Promise.all([
        getAllPassports(),
        getAllExperiences(),
        getAllPlaces(),
        getEarnedRewards(),
        getPasaportes(),
        getAllStamps(),
      ]);

      respuestas.forEach(({ error }) => {
        if (error) console.error(error);
      });

      const [
        pasaportes,
        experiencias,
        lugares,
        recompensas,
        pasaportesConLugares,
        sellos,
      ] = respuestas;

      setData({
        pasaportes: pasaportes.data || [],
        experiencias: experiencias.data || [],
        lugares: lugares.data || [],
        recompensas: recompensas.data,
        avances:
          pasaportesConLugares.data && sellos.data
            ? { pasaportes: pasaportesConLugares.data, sellos: sellos.data }
            : null,
      });
    };

    loadData();
  }, []);

  const { recompensas, avances, ...passportData } = data;

  return (
    <>
      <AdminPassport {...passportData} />
      {recompensas && <EarnedRewards recompensas={recompensas} />}
      {avances && <PassportUsers {...avances} />}
    </>
  );
}

export default AdminPassportPage;
