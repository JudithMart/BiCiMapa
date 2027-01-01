// src/user/components/plan/PlanOptions.jsx
import { ChevronRight } from "lucide-react";
import { LuMap } from "react-icons/lu";
import { planTypes } from "../../../config/planTypes";

// Renglón con ícono, nombre y descripción
function PlanOption({ icon, title, description, onClick }) {
  const Icon = icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 w-full min-h-16 px-4 py-3 rounded-xl bg-white border border-texto/20 text-left"
    >
      <span className="flex items-center justify-center w-10 h-10 rounded-full shrink-0 bg-[#F6B4B7]/30 text-primary text-xl">
        <Icon />
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-base font-medium text-texto">{title}</span>
        {description && (
          <span className="block text-sm text-gray-600 leading-snug">
            {description}
          </span>
        )}
      </span>
      <ChevronRight className="w-4 h-4 shrink-0 text-gray-400" />
    </button>
  );
}

// Primer paso: elegir un plan o explorar el mapa por su cuenta
function PlanOptions({ plans, onSelect, onExplore }) {
  return (
    <div className="flex flex-col gap-2 px-5 pb-4">
      {plans.map((plan) => (
        <PlanOption
          key={plan.id}
          icon={planTypes[plan.tipo].icon}
          title={plan.nombre}
          description={plan.descripcion}
          onClick={() => onSelect(plan)}
        />
      ))}

      <PlanOption
        icon={LuMap}
        title="Quiero explorar"
        description="Descubre los lugares del mapa a tu ritmo."
        onClick={onExplore}
      />
    </div>
  );
}

export default PlanOptions;
