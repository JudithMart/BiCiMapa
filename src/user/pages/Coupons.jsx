import React, { useEffect, useState } from "react";
import CouponsC from "../components/CouponsC";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getPromocionesPorLugar } from "../../services/promotion.service";
import { getVisitedLugares } from "../../services/visita.service";
import { getVisitStatus } from "../utils/visitStatus";

function Coupons() {
  const [promociones, setPromociones] = useState([]);
  // null mientras se cargan
  const [visitas, setVisitas] = useState(null);
  const { slug } = useParams();
  const { userData } = useAuth();
  const idUsuario = userData?.id;

  useEffect(() => {
    if (!idUsuario) return;

    const fetchVisitas = async () => {
      const { data, error } = await getVisitedLugares(idUsuario);

      if (error) {
        console.error(error);
        return;
      }

      setVisitas(data);
    };

    fetchVisitas();
  }, [idUsuario]);

 useEffect(() => {
  const fetchPlaces = async () => {
    const { promociones, error } = await getPromocionesPorLugar(slug);

    if (error) {
      console.error(error);
      return;
    }

    setPromociones(promociones);
  };

  if (slug) fetchPlaces();
}, [slug]);

  return (
    <>
      <CouponsC
        promociones={promociones}
        es_premium={userData?.es_premium}
        isRedeemed={
          getVisitStatus(visitas, promociones[0]?.lugar?.id).isRedeemed
        }
      />
    </>
  );
}

export default Coupons;
