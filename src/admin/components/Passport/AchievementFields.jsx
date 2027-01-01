// src/admin/components/Passport/AchievementFields.jsx
import { achievementTypes } from "../../../config/achievementTypes";
import FormItemCard from "./FormItemCard";
import { INPUT_CLASS } from "./inputClass";
import RewardFields from "./RewardFields";

// Datos de un logro: cómo se gana y su recompensa
function AchievementFields({ logro, number, onChange, onRemove }) {
  const { unidad } = achievementTypes[logro.tipo];

  return (
    <FormItemCard title={`Logro ${number}`} onRemove={onRemove}>
      <label className="text-sm font-semibold text-texto">
        Nombre
        <input
          type="text"
          placeholder="Ej. Explorador completo"
          value={logro.nombre}
          maxLength={100}
          onChange={(e) => onChange({ nombre: e.target.value })}
          className={INPUT_CLASS}
        />
      </label>

      <label className="block mt-3 text-sm font-semibold text-texto">
        Descripción
        <input
          type="text"
          placeholder="Ej. Consigue tus primeros 3 sellos"
          value={logro.descripcion}
          maxLength={200}
          onChange={(e) => onChange({ descripcion: e.target.value })}
          className={INPUT_CLASS}
        />
      </label>

      <div className="mt-3 flex flex-col sm:flex-row gap-3">
        <label className="flex-1 text-sm font-semibold text-texto">
          Cómo se gana
          <select
            value={logro.tipo}
            onChange={(e) => onChange({ tipo: e.target.value })}
            className={INPUT_CLASS}
          >
            {Object.entries(achievementTypes).map(([tipo, { label }]) => (
              <option key={tipo} value={tipo}>
                {label}
              </option>
            ))}
          </select>
        </label>

        {unidad && (
          <label className="sm:w-40 text-sm font-semibold text-texto">
            Cantidad de {unidad}
            <input
              type="number"
              min="1"
              step="1"
              value={logro.cantidad}
              onChange={(e) => onChange({ cantidad: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
        )}
      </div>

      <RewardFields item={logro} onChange={onChange} />
    </FormItemCard>
  );
}

export default AchievementFields;
