// src/user/components/passport/RewardLabel.jsx
import { LuGift } from "react-icons/lu";
import { TbLock } from "react-icons/tb";

// Recompensa que se gana al completar una colección o un logro.
// needsPremium: la persona aún no puede reclamarla
function RewardLabel({ recompensa, isEarned, needsPremium }) {
  return (
    <p
      className={`flex items-start gap-2 mt-3 px-3 py-2 rounded-lg text-sm leading-snug text-texto ${
        isEarned ? "bg-[#F6B4B7]/40" : "bg-white border border-[#F6B4B7]/60"
      }`}
    >
      {needsPremium ? (
        <TbLock className="shrink-0 mt-0.5" />
      ) : (
        <LuGift className="shrink-0 mt-0.5" />
      )}
      <span>
        {isEarned ? "Ganaste: " : "Gana: "}
        <span className="font-semibold">{recompensa}</span>
        {needsPremium && (
          <span className="block text-xs text-gray-600">
            Se reclama con Premium
          </span>
        )}
      </span>
    </p>
  );
}

export default RewardLabel;
