// src/user/components/ActionTile.jsx

// Botón de la tarjeta del lugar: ícono a la izquierda y texto a la derecha.
// detail: dato breve debajo del texto, como los minutos
function ActionTile({
  icon,
  label,
  detail,
  onClick,
  ariaLabel,
  principal = false,
  disabled = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel || label}
      className={`flex flex-1 min-w-0 items-center justify-center gap-2 min-[360px]:gap-3 min-h-14 px-2 py-2 rounded-xl shadow-md transition-colors duration-300
        ${
          principal
            ? "bg-primary text-white hover:bg-[#D5B3BD]"
            : "bg-white text-texto border border-texto/40"
        }
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <span className="text-xl min-[360px]:text-2xl shrink-0">{icon}</span>
      <span className="min-w-0 text-left leading-tight">
        <span className="block text-xs min-[360px]:text-sm font-medium">
          {label}
        </span>
        {detail && <span className="block mt-0.5 text-xs">{detail}</span>}
      </span>
    </button>
  );
}

export default ActionTile;
