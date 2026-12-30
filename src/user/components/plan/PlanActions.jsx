// src/user/components/plan/PlanActions.jsx

// Botones al pie de la hoja de planes: siempre visibles aunque haya más texto.
// secondary: [{ label, onClick }]
function PlanActions({ label, icon, disabled, onClick, secondary = [] }) {
  return (
    <div className="sticky -bottom-2 pt-3 pb-2 bg-white">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="flex items-center justify-center gap-2 w-full min-h-11 px-4 py-2 rounded-xl shadow-md bg-primary text-white text-sm font-medium disabled:opacity-50"
      >
        <span className="text-lg shrink-0">{icon}</span>
        <span className="min-w-0 truncate">{label}</span>
      </button>

      {secondary.length > 0 && (
        <div className="flex justify-center gap-6 mt-1">
          {secondary.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className="min-h-11 text-sm font-medium text-texto"
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default PlanActions;
