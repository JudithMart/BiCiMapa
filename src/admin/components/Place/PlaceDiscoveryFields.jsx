// src/admin/components/Place/PlaceDiscoveryFields.jsx
import CheckboxList from "../Form/CheckboxList";
import FormField from "../Form/FormField";
import AdminLugarSelector from "../Promotion/AdminLugarSelector";

const FIELD_CLASS =
  "font-sans w-full px-3 py-2 rounded-lg mt-1 border bg-gray-300 border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary";

// Datos de descubrimiento de un lugar: experiencias, tiempo de visita, pista, acción para el
// sello y siguiente lugar sugerido
function PlaceDiscoveryFields({ form, setForm, experiencias, lugares }) {
  return (
    <>
      <FormField
        title="Experiencias"
        help="Un lugar puede estar en varias. Define en qué filtros del mapa aparece. Las que muestran una ruta se cambian en Rutas."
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

      <FormField
        title="Tiempo de visita (minutos)"
        help="Déjalo vacío para usar el de su tipo, que se cambia en Planes. Sirve para armar los planes."
      >
        <input
          type="number"
          min="5"
          max="480"
          placeholder="El de su tipo"
          value={form.minutos_visita}
          onChange={(e) =>
            setForm({ ...form, minutos_visita: e.target.value })
          }
          className={FIELD_CLASS}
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
        help="Se muestra en la tarjeta si el lugar participa en un pasaporte."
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
        <div className="mt-1">
          <AdminLugarSelector
            lugares={lugares}
            value={form.id_siguiente_lugar}
            onChange={(lugar) =>
              setForm({ ...form, id_siguiente_lugar: lugar?.id ?? "" })
            }
            emptyLabel="Automático: el más cercano de su experiencia"
          />
        </div>
      </FormField>
    </>
  );
}

export default PlaceDiscoveryFields;
