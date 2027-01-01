// src/admin/components/Form/ExperienceForm.jsx
import ButtonPink from "../../../shared/components/ButtonPink";
import FormField from "./FormField";
import PlaceCheckboxList from "./PlaceCheckboxList";

const INPUT_CLASS =
  "font-sans w-full px-3 py-2 rounded-lg mt-1 border bg-gray-300 border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary";

// Formulario para crear o editar una experiencia.
// ruta: la que muestra, si está ligada a una; sus lugares y acceso son de ella
function ExperienceForm({ form, setForm, lugares, ruta, onSave }) {
  return (
    <div className="w-full flex flex-col justify-start pl-6 px-5 pb-6">
      <FormField title="Nombre">
        <input
          type="text"
          placeholder="Ej. Morelia a Mordidas"
          value={form.nombre}
          maxLength={100}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className={INPUT_CLASS}
        />
      </FormField>

      <FormField
        title="Nombre en el filtro"
        help="Versión corta para el mapa. Si se deja vacío, se usa el nombre."
      >
        <input
          type="text"
          placeholder="Ej. A Mordidas"
          value={form.nombre_corto}
          maxLength={30}
          onChange={(e) => setForm({ ...form, nombre_corto: e.target.value })}
          className={INPUT_CLASS}
        />
      </FormField>

      <FormField
        title="Orden"
        help='Las primeras cuatro se ven en el mapa; las demás van dentro de "Más".'
      >
        <input
          type="number"
          min="1"
          step="1"
          value={form.orden}
          onChange={(e) => setForm({ ...form, orden: e.target.value })}
          className={INPUT_CLASS}
        />
      </FormField>

      {ruta ? (
        <FormField title="Lugares y acceso">
          <p className="mt-1 text-sm text-texto">
            Muestra la ruta <strong>{ruta.nombre}</strong>. Sus paradas, su
            orden y su acceso se cambian en la sección Rutas.
          </p>
        </FormField>
      ) : (
        <>
          <FormField
            title="Lugares"
            help="La experiencia aparece en el mapa cuando tiene al menos un lugar."
          >
            <PlaceCheckboxList
              lugares={lugares}
              selectedIds={form.lugares}
              onChange={(ids) => setForm({ ...form, lugares: ids })}
            />
          </FormField>

          <FormField title="Acceso">
            <select
              value={String(form.es_premium)}
              onChange={(e) =>
                setForm({ ...form, es_premium: e.target.value === "true" })
              }
              className={INPUT_CLASS}
            >
              <option value="false">Para todos</option>
              <option value="true">Solo Premium</option>
            </select>
          </FormField>
        </>
      )}

      <FormField title="Estado">
        <select
          value={String(form.activa)}
          onChange={(e) =>
            setForm({ ...form, activa: e.target.value === "true" })
          }
          className={INPUT_CLASS}
        >
          <option value="true">Activa</option>
          <option value="false">Inactiva</option>
        </select>
      </FormField>

      <div className="mb-8 flex justify-center">
        <ButtonPink
          texto="Guardar cambios"
          px="px-4"
          onClick={() => onSave(form)}
        />
      </div>
    </div>
  );
}

export default ExperienceForm;
