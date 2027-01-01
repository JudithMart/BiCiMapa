/* auth.service.js
Funciones para:
- Registro de usuarios
- Inicio de sesión
- Cierre de sesión
- Obtener usuario actual
*/

import { supabase } from "../lib/supabase";

// codigoVisita: visita registrada sin cuenta que se pasará a la nueva cuenta
export const registerUser = async (
  email,
  password,
  nombre,
  telefono,
  codigoVisita,
) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: "https://www.bicitashistoricas.com/",
      data: {
        nombre,
        telefono,
        visita_pendiente: codigoVisita,
        // Cuándo aceptó los términos y el aviso de privacidad
        acepto_terminos: new Date().toISOString(),
      },
    },
  });
  return {
    user: data?.user,
    error,
  };
};

export const loginUser = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { user: data?.user, error };
};

export const logoutUser = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data, error } = await supabase.auth.getUser();

  return { user: data?.user, error };
};

export const getUsuario = async (id) => {
  const { data, error } = await supabase
    .from("usuario")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return { data, error };
};

export const resetPassword = async (email) => {
  return await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: "https://www.bicitashistoricas.com/editar-contrasena",
  });
};

// Actualizar contraseña del usuario autenticado
export const updatePassword = async (password) => {
  const { error } = await supabase.auth.updateUser({ password });
  return { error };
};
