// src/context/loginModalContext.js
import { createContext, useContext } from "react";

// Función que abre la ventana de inicio de sesión desde cualquier pantalla
export const LoginModalContext = createContext(() => {});

export const useLoginModal = () => useContext(LoginModalContext);
