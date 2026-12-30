// src/admin/components/Form/PlanForm.jsx
import ButtonPink from "../../../shared/components/ButtonPink";
import { PLAN_TIMES, planTypes } from "../../../config/planTypes";
import { formatMinutes } from "../../../lib/tiempo";
import { getVisitMinutes, parseVisitMinutes } from "../../../lib/visitTime";
import CheckboxList from "./CheckboxList";
import FormField from "./FormField";
import PlaceCheckboxList from "./PlaceCheckboxList";
import PlanTimeSummary from "../Plan/PlanTimeSummary";

const INPUT_CLASS =
  "font-sans w-full px-3 py-2 rounded-lg mt-1 border bg-gray-300 border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary";

// Formulario para crear o editar un plan
function PlanForm({ form, setForm, lugares, onSave }) {
  // Los tiempos de visita que se cambian aquí se guardan junto con el plan.
  // Vacío significa que el lugar usa el tiempo de su tipo
  const getOwnMinutes = ({ id, minutos_visita }) =>
    form.minutosVisita[id] ?? minutos_visita ?? "";

  const selectedPlaces = lugares
    .filter(({ id }) => form.lugares.includes(id))
    .map((lugar) => ({
      ...lugar,
      minutos_visita: getVisitMinutes({
        ...lugar,
        minutos_visita: parseVisitMinutes(getOwnMinutes(lugar)),
      }),
    }));

  return (
    <div className="w-full flex flex-col justify-start pl-6 px-5 pb-6">
      <FormField title="Nombre">
        <input
          type="text"
          placeholder="Ej. Quiero un plan"
          value={form.nombre}
          maxLength={40}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className={INPUT_CLASS}
        />
      </FormField>

      <FormField title="Descripción" help="Una frase corta que invite a usarlo.">
        <input
          type="text"
          placeholder="Ej. Elige qué te gusta y cuánto tiempo tienes."
          value={form.descripcion}
          maxLength={100}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          className={INPUT_CLASS}
        />
      </FormField>

      <FormField title="Cómo funciona">
        <select
          value={form.tipo}
          onChange={(e) => setForm({ ...form, tipo: e.target.value })}
          className={INPUT_CLASS}
        >
          {Object.entries(planTypes).map(([tipo, { label }]) => (
            <option key={tipo} value={tipo}>
              {label}
            </option>
          ))}
        </select>
      </FormField>

      {form.tipo !== "sorpresa" && (
        <FormField
          title="Tiempos"
          help="Opciones que verá la persona. Se recomiendan tres."
        >
          <CheckboxList
            options={PLAN_TIMES.map((minutos) => ({
              id: minutos,
              label: formatMinutes(minutos),
            }))}
            selectedIds={form.tiempos}
            onChange={(tiempos) => setForm({ ...form, tiempos })}
          />
        </FormField>
      )}

      <FormField
        title="Lugares que participan"
        help="El plan solo recomienda estos lugares. Los minutos en gris son los de su tipo; escribe otros si ese lugar toma más o menos. Aplican a todos los planes."
      >
        <PlaceCheckboxList
          lugares={lugares}
          selectedIds={form.lugares}
          onChange={(ids) => setForm({ ...form, lugares: ids })}
          renderDetail={(lugar) => (
            <span className="flex items-center gap-1 shrink-0 text-xs">
              <input
                type="number"
                min="5"
                max="480"
                aria-label={`Minutos de visita en ${lugar.nombre}`}
                value={getOwnMinutes(lugar)}
                placeholder={getVisitMinutes({ tipo: lugar.tipo })}
                onChange={(e) =>
                  setForm({
                    ...form,
                    minutosVisita: {
                      ...form.minutosVisita,
                      [lugar.id]: e.target.value,
                    },
                  })
                }
                className="font-sans w-14 px-1 py-1 rounded border border-colorAdmin_gray bg-white text-center"
              />
              min
            </span>
          )}
        />
      </FormField>

      <FormField title="Cuántos lugares caben">
        <div className="mt-2">
          <PlanTimeSummary
            tipo={form.tipo}
            tiempos={form.tiempos}
            lugares={selectedPlaces}
          />
        </div>
      </FormField>

      <FormField title="Orden">
        <input
          type="number"
          min="1"
          step="1"
          value={form.orden}
          onChange={(e) => setForm({ ...form, orden: e.target.value })}
          className={INPUT_CLASS}
        />
      </FormField>

      <FormField title="Estado">
        <select
          value={String(form.activo)}
          onChange={(e) =>
            setForm({ ...form, activo: e.target.value === "true" })
          }
          className={INPUT_CLASS}
        >
          <option value="true">Activo</option>
          <option value="false">Inactivo</option>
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

export default PlanForm;
