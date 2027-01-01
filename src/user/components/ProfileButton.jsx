// src/user/components/ProfileButton.jsx
import { User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLoginModal } from "../../context/loginModalContext";

// Círculo del perfil, arriba a la derecha del mapa. Sin sesión, abre el inicio
// de sesión
function ProfileButton() {
  const { userAuth } = useAuth();
  const openLogin = useLoginModal();
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => (userAuth ? navigate("/perfil") : openLogin())}
      aria-label={userAuth ? "Mi perfil" : "Iniciar sesión"}
      className="flex items-center justify-center w-11 h-11 shrink-0 rounded-full bg-[#AC687D] text-white shadow-md"
    >
      <User className="w-6 h-6" />
    </button>
  );
}

export default ProfileButton;
