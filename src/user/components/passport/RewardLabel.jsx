// src/user/components/passport/RewardLabel.jsx
import { LuGift } from "react-icons/lu";

// Recompensa que se gana al completar una colección o un logro
function RewardLabel({ recompensa, isEarned }) {
  return (
    <p
      className={`flex items-start gap-2 mt-3 px-3 py-2 rounded-lg text-sm leading-snug text-texto ${
        isEarned ? "bg-[#F3D9A7]" : "bg-[#F3D9A7]/35"
      }`}
    >
      <LuGift className="shrink-0 mt-0.5" />
      <span>
        {isEarned ? "Ganaste: " : "Gana: "}
        <span className="font-semibold">{recompensa}</span>
      </span>
    </p>
  );
}

export default RewardLabel;
