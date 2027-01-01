// src/user/components/plan/PlanQuestions.jsx
import { LuSparkles } from "react-icons/lu";
import {
  defaultExperienceIcon,
  experienceIcons,
} from "../../../config/experienceIcons";
import { formatMinutes } from "../../../lib/tiempo";
import { sandButtonClass } from "../../../config/cardStyles";
import PlanActions from "./PlanActions";

// Opción que se puede marcar, con ícono opcional
function AnswerChip({ icon, label, isSelected, onClick }) {
  const Icon = icon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={`flex items-center justify-center gap-2 min-h-11 px-2 py-2 rounded-xl text-sm transition-colors duration-300 ${
        isSelected
          ? `${sandButtonClass} font-medium`
          : "bg-white border border-texto/20 text-texto"
      }`}
    >
      {Icon && <Icon className="shrink-0 text-base" />}
      {label}
    </button>
  );
}

// Segundo paso: intereses (si el plan los pide) y tiempo disponible
function PlanQuestions({ plan, interests, answers, onChange, onSubmit }) {
  const { interestIds, minutes } = answers;

  const toggleInterest = (id) =>
    onChange({
      ...answers,
      interestIds: interestIds.includes(id)
        ? interestIds.filter((item) => item !== id)
        : [...interestIds, id],
    });

  return (
    <div className="px-5">
      {interests.length > 1 && (
        <section className="mb-5">
          <h3 className="text-base font-semibold text-texto">¿Qué te gusta?</h3>
          <p className="text-sm text-gray-600">
            Elige los que quieras, o ninguno para ver de todo.
          </p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {interests.map(({ id, slug, nombre_corto }) => (
              <AnswerChip
                key={id}
                icon={experienceIcons[slug] || defaultExperienceIcon}
                label={nombre_corto}
                isSelected={interestIds.includes(id)}
                onClick={() => toggleInterest(id)}
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h3 className="text-base font-semibold text-texto">
          ¿Cuánto tiempo tienes?
        </h3>
        <div className="grid grid-cols-3 gap-2 mt-3">
          {plan.tiempos.map((tiempo) => (
            <AnswerChip
              key={tiempo}
              label={formatMinutes(tiempo)}
              isSelected={minutes === tiempo}
              onClick={() => onChange({ ...answers, minutes: tiempo })}
            />
          ))}
        </div>
      </section>

      <PlanActions
        icon={<LuSparkles />}
        label="Armar mi plan"
        disabled={!minutes}
        onClick={onSubmit}
      />
    </div>
  );
}

export default PlanQuestions;
