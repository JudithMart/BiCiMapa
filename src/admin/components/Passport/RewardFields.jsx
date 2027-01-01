// src/admin/components/Passport/RewardFields.jsx
import { INPUT_CLASS } from "./inputClass";

// Recompensa opcional de una colección o de un logro
function RewardFields({ item, onChange }) {
  return (
    <div className="mt-4 flex flex-col gap-2">
      <label className="text-sm font-semibold text-texto">
        Recompensa (opcional)
        <input
          type="text"
          placeholder="Ej. Café de cortesía"
          value={item.recompensa}
          maxLength={100}
          onChange={(e) => onChange({ recompensa: e.target.value })}
          className={INPUT_CLASS}
        />
      </label>

      {item.recompensa && (
        <>
          <label className="text-sm font-semibold text-texto">
            Mensaje para quien la gana
            <input
              type="text"
              placeholder="Ej. Muestra esta pantalla en BiCitas"
              value={item.recompensa_detalle}
              maxLength={200}
              onChange={(e) => onChange({ recompensa_detalle: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>

          <label className="text-sm font-semibold text-texto">
            Cómo se recibe
            <select
              value={String(item.recompensa_se_entrega)}
              onChange={(e) =>
                onChange({ recompensa_se_entrega: e.target.value === "true" })
              }
              className={INPUT_CLASS}
            >
              <option value="true">Se entrega en BiCitas</option>
              <option value="false">Solo se ve en la app, como insignia</option>
            </select>
          </label>
        </>
      )}
    </div>
  );
}

export default RewardFields;
