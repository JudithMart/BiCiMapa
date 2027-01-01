// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  getUsuario,
  logoutUser,
} from "../services/auth.service";
import {
  getVecesPremium,
  validatePremiumStatus,
} from "../services/user_premium.service";
import { recoverPendingVisit } from "../lib/recuperarVisita";
import { supabase } from "../lib/supabase";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userAuth, setUserAuth] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = userData?.rol === "admin";

  // Actualiza la sesión sin volver a mostrar la pantalla de carga: así el mapa
  // no se reinicia (ni cuenta otra carga en Mapbox) al regresar a la pestaña
  const refreshUser = async () => {
    try {
      const { user } = await getCurrentUser();

      if (!user) {
        setUserAuth(null);
        setUserData(null);
        return;
      }

      const { data } = await getUsuario(user.id);

      // Una cuenta desactivada no puede conservar la sesión abierta
      if (data?.activo === false) {
        await logoutUser();
        setUserAuth(null);
        setUserData(null);
        return;
      }

      setUserAuth(user);

      // VALIDAR PREMIUM
      const [premiumActivo, vecesPremium] = await Promise.all([
        validatePremiumStatus(data),
        getVecesPremium(user.id),
      ]);

      // Antes de mostrar sus datos, para que ya incluyan la visita
      if (data) await recoverPendingVisit(user);

      // ACTUALIZAR userData
      setUserData({
        ...data,
        es_premium: premiumActivo,
        veces_premium: vecesPremium,
        // Ya fue Premium y se le terminó: debe reactivarlo en BiCitas
        premium_vencido:
          !premiumActivo &&
          data?.rol !== "admin" &&
          (vecesPremium > 0 || !!data?.fecha_expiracion),
      });
    } catch (error) {
      console.error(error);
      setUserAuth(null);
      setUserData(null);
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
    refreshUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {

      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
    
        setTimeout(() => {
          refreshUser();
        }, 0);
      }

      if (event === "SIGNED_OUT") {
        setUserAuth(null);
        setUserData(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);
  return (
    <AuthContext.Provider
      value={{
        userAuth,
        userData,
        setUserAuth,
        setUserData,
        refreshUser,
        isAdmin,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
