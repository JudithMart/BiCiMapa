// src/user/components/ReactivatePremium.jsx
import { MdOutlineDirections } from "react-icons/md";
import ButtonPink from "../../shared/components/ButtonPink";
import { cardBackground } from "../../config/cardStyles";

// Aviso para quien ya fue Premium y se le terminó
function ReactivatePremium({ vecesPremium, onGoToBicitas, children }) {
  return (
    <div
      className="w-full max-w-[420px] px-6 py-7 rounded-3xl shadow-xl bg-cover bg-center text-center"
      style={cardBackground}
    >
      <img
        src="/Logos/logoB2.png"
        alt="BiCitas Históricas"
        className="w-16 h-16 mx-auto object-cover rounded-lg"
      />
      <h2 className="mt-4 text-xl font-bold text-texto">Tu Premium terminó</h2>
      <p className="mt-2 text-sm text-texto leading-relaxed">
        Ven a <span className="text-primary font-semibold">BiCitas</span> para
        reactivarlo y volver a usar tu pasaporte, retos, visitas y
        promociones. Tu avance y tus recompensas siguen guardados.
      </p>
      {vecesPremium > 0 && (
        <p className="mt-3 text-sm font-medium text-primary">
          Has sido Premium {vecesPremium} {vecesPremium === 1 ? "vez" : "veces"}
        </p>
      )}
      <ButtonPink
        texto={
          <span className="flex items-center justify-center gap-2">
            <MdOutlineDirections className="w-5 h-5" />
            Ir a BiCitas
          </span>
        }
        px="px-7"
        className="!mt-5 min-h-11"
        onClick={onGoToBicitas}
      />
      {children}
    </div>
  );
}

export default ReactivatePremium;
