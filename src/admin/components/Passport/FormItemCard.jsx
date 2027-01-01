// src/admin/components/Passport/FormItemCard.jsx
import { LuTrash2 } from "react-icons/lu";

// Recuadro de una colección o un logro dentro del formulario
function FormItemCard({ title, onRemove, children }) {
  return (
    <div className="mt-3 rounded-2xl bg-white/60 border p-4">
      <div className="flex items-center justify-between gap-3 mb-2">
        <p className="font-semibold text-primary">{title}</p>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Quitar ${title}`}
          className="flex items-center justify-center w-10 h-10 text-red-500"
        >
          <LuTrash2 size={18} />
        </button>
      </div>
      {children}
    </div>
  );
}

export default FormItemCard;
