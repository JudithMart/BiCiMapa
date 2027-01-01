// src/user/components/TravelModeSelector.jsx
import { travelModes } from "../../config/travelModes";
import { formatMinutes } from "../../lib/tiempo";

// Elegir entre ir en bici o a pie.
// minutes: { bici, pie } con el tiempo de cada uno; es opcional.
// Los botones se ven bajos, pero su área táctil es más alta (before)
function TravelModeSelector({ value, onChange, minutes }) {
  return (
    <div
      role="group"
      aria-label="Cómo te vas a mover"
      className="flex w-fit max-w-full gap-1 p-0.5 rounded-full bg-white/90 border border-[#F6B4B7]/60"
    >
      {Object.entries(travelModes).map(([id, { label, icon }]) => {
        const Icon = icon;
        const isSelected = id === value;
        // Con el tiempo basta el ícono para saber cuál es
        const time = minutes?.[id] && formatMinutes(minutes[id]);

        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-pressed={isSelected}
            aria-label={time ? `${label}, ${time}` : label}
            className={`relative flex items-center justify-center gap-1.5 min-w-0 min-h-8 px-3 rounded-full text-xs transition-colors duration-300 before:absolute before:inset-x-0 before:-inset-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isSelected ? "bg-secundary text-primary font-medium" : "text-texto/80"
            }`}
          >
            <Icon className="shrink-0 text-base" />
            <span className="whitespace-nowrap">{time || label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default TravelModeSelector;
