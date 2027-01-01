// src/user/components/passport/PassportRewards.jsx
import { LuCheck, LuGift } from "react-icons/lu";
import { TbLock } from "react-icons/tb";
import { formatDate } from "../../utils/profileData";

// Las que se entregan en BiCitas se reclaman solo con Premium
const isRewardLocked = ({ se_entrega, fecha_entregada }, esPremium) =>
  se_entrega && !fecha_entregada && !esPremium;

// Qué hacer con una recompensa, o cuándo se recibió
const getRewardStatus = (item, esPremium) => {
  const { se_entrega, fecha_ganada, fecha_entregada } = item;

  if (isRewardLocked(item, esPremium)) {
    return "Activa tu Premium en BiCitas para reclamarla. Te la guardamos";
  }
  if (fecha_entregada) return `La recibiste el ${formatDate(fecha_entregada)}`;
  if (se_entrega) return "Recógela en BiCitas";

  return `La ganaste el ${formatDate(fecha_ganada)}`;
};

// Recompensas que ya ganó la persona. Las entregadas se ven más tenues
function PassportRewards({ recompensas, esPremium }) {
  return (
    <div className="flex flex-col gap-3">
      {recompensas.map((item) => (
        <article
          key={item.id}
          className={`flex gap-3 p-4 rounded-xl shadow-md ${
            item.fecha_entregada ? "bg-white/80" : "bg-white"
          }`}
        >
          <span className="flex items-center justify-center w-10 h-10 rounded-full shrink-0 text-lg bg-[#F3D9A7] text-texto">
            {item.fecha_entregada ? (
              <LuCheck />
            ) : isRewardLocked(item, esPremium) ? (
              <TbLock />
            ) : (
              <LuGift />
            )}
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-bold text-texto leading-snug">
              {item.recompensa}
            </h3>
            {item.detalle &&
              !item.fecha_entregada &&
              !isRewardLocked(item, esPremium) && (
                <p className="text-sm text-gray-600 leading-snug">
                  {item.detalle}
                </p>
              )}
            <p className="mt-1 text-xs text-gray-600">
              {item.motivo} · {getRewardStatus(item, esPremium)}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

export default PassportRewards;
