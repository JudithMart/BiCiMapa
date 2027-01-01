// src/admin/components/Passport/CollectionFields.jsx
import PlaceCheckboxList from "../Form/PlaceCheckboxList";
import FormItemCard from "./FormItemCard";
import { INPUT_CLASS } from "./inputClass";
import RewardFields from "./RewardFields";

// Sin pregunta ni promoción no hay forma de registrar la visita en un lugar
const canRegisterVisit = ({ pregunta_lugar, promocion }) =>
  [pregunta_lugar].flat().some(Boolean) ||
  !!promocion?.some(({ activa }) => activa);

const renderPlaceWarning = (lugar) =>
  canRegisterVisit(lugar) ? null : (
    <span
      className="shrink-0 text-xs text-red-600"
      title="Agrégale una pregunta en Lugares o una promoción activa"
    >
      Sin forma de sellar
    </span>
  );

// Datos de una colección: experiencia, lugares y recompensa
function CollectionFields({
  coleccion,
  number,
  experiencias,
  lugares,
  onChange,
  onRemove,
}) {
  const experiencia = experiencias.find(
    ({ id }) => id === Number(coleccion.id_experiencia),
  );

  // Al elegir una experiencia se proponen su nombre y sus lugares, sin
  // reemplazar lo que ya se había llenado
  const handleExperienceChange = (idExperiencia) => {
    const elegida = experiencias.find(({ id }) => id === Number(idExperiencia));

    onChange({
      id_experiencia: idExperiencia,
      nombre: coleccion.nombre || elegida?.nombre || "",
      lugares:
        coleccion.lugares.length > 0 || !elegida
          ? coleccion.lugares
          : elegida.lugar_experiencia.map(({ id_lugar }) => id_lugar),
    });
  };

  return (
    <FormItemCard title={`Colección ${number}`} onRemove={onRemove}>
      <label className="text-sm font-semibold text-texto">
        Experiencia
        <select
          value={coleccion.id_experiencia}
          onChange={(e) => handleExperienceChange(e.target.value)}
          className={INPUT_CLASS}
        >
          <option value="">Ninguna</option>
          {experiencias.map(({ id, nombre }) => (
            <option key={id} value={id}>
              {nombre}
            </option>
          ))}
        </select>
      </label>

      <label className="block mt-3 text-sm font-semibold text-texto">
        Nombre
        <input
          type="text"
          placeholder={experiencia?.nombre || "Ej. Ruta del café"}
          value={coleccion.nombre}
          maxLength={100}
          onChange={(e) => onChange({ nombre: e.target.value })}
          className={INPUT_CLASS}
        />
      </label>

      <p className="mt-3 text-sm font-semibold text-texto">
        Lugares que dan un sello
      </p>
      <PlaceCheckboxList
        lugares={lugares}
        selectedIds={coleccion.lugares}
        onChange={(ids) => onChange({ lugares: ids })}
        renderDetail={renderPlaceWarning}
      />

      <RewardFields item={coleccion} onChange={onChange} />
    </FormItemCard>
  );
}

export default CollectionFields;
