import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoLogOutOutline } from "react-icons/io5";
import { useAuth } from "../../context/AuthContext";
import { logoutUser } from "../../services/auth.service";
import PremiumStatus from "./profile/PremiumStatus";
import ProfileChallenges from "./profile/ProfileChallenges";
import ProfileTabs from "./profile/ProfileTabs";
import VisitedPlaces from "./profile/VisitedPlaces";

// Perfil del usuario: estado de su Premium, sus retos y lugares visitados
function ProfileC({
  nombre,
  es_premium,
  fecha_expiracion,
  isLoading,
  hasError,
  retos,
  lugares,
}) {
  const navigate = useNavigate();
  const { setUserAuth, setUserData } = useAuth();
  const [activeTab, setActiveTab] = useState("retos");
  // Handler para cerrar sesión
  const handleLogout = async () => {
    await logoutUser();
    setUserAuth(null);
    setUserData(null);
    navigate("/");
  };
  // Procesar el nombre para mostrarlo en partes y el último apellido en color
  const nombreParts = (nombre || "").trim().split(/\s+/);
  let nombre1 = "",
    nombre2 = "",
    apellido1 = "",
    apellido2 = "";
  if (nombreParts.length >= 4) {
    [nombre1, nombre2, apellido1, apellido2] = nombreParts;
  } else if (nombreParts.length === 3) {
    [nombre1, apellido1, apellido2] = nombreParts;
  } else if (nombreParts.length === 2) {
    [nombre1, apellido1] = nombreParts;
  } else if (nombreParts.length === 1) {
    [nombre1] = nombreParts;
  }

  return (
    <div
      className="relative flex flex-col w-full h-dvh bg-cover bg-center overflow-hidden"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
      {/* Botón de cerrar sesión */}
      <button
        className="absolute top-12 right-4 z-50    transition-colors"
        title="Cerrar sesión"
        onClick={handleLogout}
        name="Cerrar sesión"
      >
        <IoLogOutOutline className="text-primary" size={24} />
      </button>
      <div className="py-8  mt-1 w-full bg-[#ffffff]/75 flex items-center rounded-b-2xl shadow-lg ">
        <div className="rounded-full ml-5 w-24 aspect-square overflow-hidden flex items-center justify-center  shadow-md">
          <img
            className="object-cover w-full h-full"
            src="/Avatar/Avatar.png"
            alt="Avatar"
          />
        </div>
        <div>
          <p className="text-texto ml-3 text-2xl font-bold">
            {/* Mostrar nombres y apellidos, el último en color primario */}
            {nombre1} {nombre2} {apellido1}
            {apellido2 && <span className="text-primary"> {apellido2}</span>}
          </p>
        </div>
      </div>
      <div className="px-3 pt-4 pb-28 w-full flex-1 min-h-0 overflow-y-auto scrollbar-hide">
        <div className="w-full max-w-xl mx-auto">
          <PremiumStatus
            esPremium={es_premium}
            fechaExpiracion={fecha_expiracion}
            onGoToBicitas={() => navigate("/mapa?goto=allende")}
          />

          {isLoading && (
            <p className="mt-6 text-center text-sm text-gray-500">
              Cargando tu avance...
            </p>
          )}

          {hasError && (
            <p role="alert" className="mt-6 text-center text-sm text-red-500">
              No pudimos cargar tu avance. Intenta más tarde.
            </p>
          )}

          {retos && lugares && (
            <>
              <ProfileTabs
                tabs={[
                  { id: "retos", label: "Mis retos" },
                  { id: "lugares", label: `Lugares visitados (${lugares.length})` },
                ]}
                activeTab={activeTab}
                onChange={setActiveTab}
              />

              {activeTab === "retos" ? (
                <ProfileChallenges
                  retos={retos}
                  onOpenChallenge={() => navigate("/mapa?reto=1")}
                />
              ) : (
                <VisitedPlaces
                  lugares={lugares}
                  onExplore={() => navigate("/mapa")}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfileC;
