// src/user/components/passport/ProgressBar.jsx

// Barra con el avance de un pasaporte, una colección o un logro
function ProgressBar({ value, total, label }) {
  const porcentaje = total > 0 ? Math.round((value * 100) / total) : 0;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={porcentaje}
      className="w-full h-1.5 rounded-full bg-gray-200"
    >
      <div
        className="h-1.5 rounded-full bg-primary"
        style={{ width: `${porcentaje}%` }}
      />
    </div>
  );
}

export default ProgressBar;
