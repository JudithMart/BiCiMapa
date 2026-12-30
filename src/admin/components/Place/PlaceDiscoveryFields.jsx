// src/admin/components/Place/PlaceDiscoveryFields.jsx
import CheckboxList from "../Form/CheckboxList";
import FormField from "../Form/FormField";

const FIELD_CLASS =
  "font-sans w-full px-3 py-2 rounded-lg mt-1 border bg-gray-300 border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary";

// Datos de descubrimiento de un lugar: experiencias, pista, acción para el
// sello y siguiente lugar sugerido
function PlaceDiscoveryFields({ form, setForm, experiencias, lugares }) {
  return (
    <>
      <FormField
        title="Experiencias"
        help="Un lugar puede estar en varias. Define en qué filtros del mapa aparece."
      >
        <CheckboxList
          options={experiencias.map(({ id, nombre, es_premium }) => ({
            id,
            label: es_premium ? `${nombre} (Premium)` : nombre,
          }))}
          selectedIds={form.experiencias}
          onChange={(ids) => setForm({ ...form, experiencias: ids })}
        />
      </FormField>

      <FormField title="Pista">
        <input
          type="text"
          placeholder="Detalle que el visitante debe buscar"
          value={form.pista}
          onChange={(e) => setForm({ ...form, pista: e.target.value })}
          className={FIELD_CLASS}
        />
      </FormField>

      <FormField
        title="Acción para el sello"
        help="Se mostrará en la app cuando esté listo el Pasaporte."
      >
        <input
          type="text"
          placeholder="Qué debe hacer la persona para ganarlo"
          value={form.accion_sello}
          onChange={(e) => setForm({ ...form, accion_sello: e.target.value })}
          className={FIELD_CLASS}
        />
      </FormField>

      <FormField title="Siguiente lugar sugerido">
        <select
          value={form.id_siguiente_lugar}
          onChange={(e) =>
            setForm({ ...form, id_siguiente_lugar: e.target.value })
          }
          className={FIELD_CLASS}
        >
          <option value="">Automático: el más cercano de su experiencia</option>
          {lugares.map(({ id, nombre }) => (
            <option key={id} value={id}>
              {nombre}
            </option>
          ))}
        </select>
      </FormField>
    </>
  );
}

export default PlaceDiscoveryFields;
