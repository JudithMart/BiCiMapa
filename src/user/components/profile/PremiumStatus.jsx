// src/user/components/profile/PremiumStatus.jsx
import { MdOutlineDirections } from "react-icons/md";
import { getDaysLeft } from "../../../services/user_premium.service";
import { formatDate } from "../../utils/profileData";

// Vigencia del Premium, o invitación a ir a BiCitas si no está activo
function PremiumStatus({ esPremium, fechaExpiracion, onGoToBicitas }) {
  if (esPremium) {
    const dias = getDaysLeft(fechaExpiracion);

    return (
      <p className="px-4 py-3 rounded-xl bg-white/90 shadow-md text-sm text-texto text-center">
        Tu Premium vence el {formatDate(fechaExpiracion)}.{" "}
        <span className="text-primary font-bold">
          {dias === 1 ? "Te queda 1 día" : `Te quedan ${dias} días`}
        </span>
      </p>
    );
  }

  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/90 shadow-md">
      <img
        src="/Logos/logoB2.png"
        alt=""
        className="w-12 h-12 object-cover shrink-0 rounded-lg"
      />
      <div className="min-w-0">
        <p className="text-texto text-base font-bold leading-snug">
          Vive la experiencia BiCitas
        </p>
        <p className="text-gray-600 text-xs">
          Activa tu Premium en BiCitas y desbloquea promociones.
        </p>
        <button
          type="button"
          onClick={onGoToBicitas}
          className="flex items-center gap-1 min-h-11 text-sm font-medium text-primary"
        >
          <MdOutlineDirections className="w-5 h-5 shrink-0" />
          Ir a BiCitas
        </button>
      </div>
    </div>
  );
}

export default PremiumStatus;
