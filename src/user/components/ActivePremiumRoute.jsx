// src/user/components/ActivePremiumRoute.jsx
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { logoutUser } from "../../services/auth.service";
import { markReactivationSeen } from "../utils/seenNotices";
import ReactivatePremium from "./ReactivatePremium";

// Bloquea una página a quien ya fue Premium y se le terminó. Quien nunca lo ha
// sido, o no ha iniciado sesión, entra como siempre
function ActivePremiumRoute({ children }) {
  const { userData, setUserAuth, setUserData } = useAuth();
  const navigate = useNavigate();

  if (!userData?.premium_vencido) return children;

  const handleGoToBicitas = () => {
    // Ya lo leyó aquí: no debe tapar el mapa al llegar
    markReactivationSeen();
    navigate("/mapa?goto=allende");
  };

  const handleLogout = async () => {
    await logoutUser();
    setUserAuth(null);
    setUserData(null);
    navigate("/");
  };

  return (
    <div
      className="flex items-center justify-center w-full h-dvh px-4 pt-4 pb-28 overflow-y-auto bg-cover bg-center"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
      <ReactivatePremium
        vecesPremium={userData.veces_premium}
        onGoToBicitas={handleGoToBicitas}
      >
        <button
          type="button"
          onClick={handleLogout}
          className="min-h-11 mt-2 text-sm text-gray-500"
        >
          Cerrar sesión
        </button>
      </ReactivatePremium>
    </div>
  );
}

export default ActivePremiumRoute;
