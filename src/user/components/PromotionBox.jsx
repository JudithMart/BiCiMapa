// src/user/components/PromotionBox.jsx
import { MdOutlineDiscount } from "react-icons/md";
import { TbLock } from "react-icons/tb";

// Promoción de un lugar. Sin premium se muestra bloqueada
function PromotionBox({ descripcion, es_premium }) {
  return (
    <div className="relative flex items-center gap-3 px-3 py-1 rounded-xl bg-secundary border-2 border-[#F6B4B7]">
      {!es_premium && (
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <span className="flex gap-2 text-gray-100 text-xs bg-opacity-70 py-1.5 rounded-xl bg-black px-6 font-bold mb-1">
            <TbLock className="text-2xl" />¡ Pedalea hasta BiCitas y descubre
            esta sorpresa!
          </span>
        </div>
      )}

      <div className="flex items-center justify-center rounded-full bg-primary/20 h-8 w-8 shrink-0">
        <MdOutlineDiscount className="text-primary text-lg" />
      </div>

      <p className="text-texto font-normal text-base">{descripcion}</p>
    </div>
  );
}

export default PromotionBox;
