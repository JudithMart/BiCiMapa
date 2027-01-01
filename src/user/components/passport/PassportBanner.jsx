// src/user/components/passport/PassportBanner.jsx
import { ChevronRight } from "lucide-react";
import { LuStamp } from "react-icons/lu";

// Acceso al pasaporte desde el perfil, con los sellos del que está vigente
function PassportBanner({ passports, onOpen }) {
  const vigente = passports.find(({ estado }) => estado === "vigente");
  const porRecoger = passports
    .flatMap(({ recompensas }) => recompensas)
    .filter(
      ({ se_entrega, fecha_entregada }) => se_entrega && !fecha_entregada,
    ).length;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex items-center gap-3 w-full mt-3 px-4 py-3 rounded-xl bg-white/95 shadow-md text-left"
    >
      <span className="flex items-center justify-center w-11 h-11 rounded-full shrink-0 bg-[#F6B4B7]/40 text-xl text-primary">
        <LuStamp />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-base font-bold text-texto leading-snug">
          Mi pasaporte
        </span>
        <span className="block text-xs text-gray-600">
          {vigente
            ? `${vigente.nombre} · ${vigente.obtenidos} de ${vigente.total} sellos`
            : "Ve tus sellos y recompensas"}
        </span>
        {porRecoger > 0 && (
          <span className="block mt-0.5 text-xs font-medium text-primary">
            {porRecoger === 1
              ? "Tienes 1 recompensa por recoger"
              : `Tienes ${porRecoger} recompensas por recoger`}
          </span>
        )}
      </span>
      <ChevronRight className="w-5 h-5 text-texto shrink-0" />
    </button>
  );
}

export default PassportBanner;
