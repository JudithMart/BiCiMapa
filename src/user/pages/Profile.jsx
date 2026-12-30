import React from "react";
import ProfileC from "../components/ProfileC";
import { useAuth } from "../../context/AuthContext";
import { useProfileData } from "../hooks/useProfileData";

function Profile() {
  const { userAuth, userData } = useAuth();
  const profileData = useProfileData(userAuth?.id);

  return (
    <ProfileC
      nombre={userData?.nombre}
      es_premium={userData?.es_premium}
      fecha_expiracion={userData?.fecha_expiracion}
      {...profileData}
    />
  );
}

export default Profile;
