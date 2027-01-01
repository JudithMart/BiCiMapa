import React from "react";
import PassportC from "../components/PassportC";
import { useAuth } from "../../context/AuthContext";
import { usePassports } from "../hooks/usePassports";

function Passport({ onLoginClick }) {
  const { userAuth } = useAuth();
  const { passports, isLoading, hasError } = usePassports(userAuth?.id);

  return (
    <PassportC
      passports={passports}
      isLoading={isLoading}
      hasError={hasError}
      isLoggedIn={!!userAuth}
      onLoginClick={onLoginClick}
    />
  );
}

export default Passport;
