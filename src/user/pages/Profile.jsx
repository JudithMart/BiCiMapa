import React from "react";
import ProfileC from "../components/ProfileC";
import { useAuth } from "../../context/AuthContext";
import { usePassports } from "../hooks/usePassports";
import { useProfileData } from "../hooks/useProfileData";

function Profile() {
  const { userAuth, userData } = useAuth();
  const profileData = useProfileData(userAuth?.id);
  const { passports } = usePassports(userAuth?.id);

  return (
    <ProfileC
      nombre={userData?.nombre}
      es_premium={userData?.es_premium}
      fecha_expiracion={userData?.fecha_expiracion}
      passports={passports}
      {...profileData}
    />
  );
}

export default Profile;
