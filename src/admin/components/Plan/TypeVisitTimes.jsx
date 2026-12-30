// src/admin/components/Plan/TypeVisitTimes.jsx
import { useState } from "react";
import { showMessage } from "../../../lib/dialogs";
import { isValidVisitMinutes, parseVisitMinutes } from "../../../lib/visitTime";
import { updateTypeVisitMinutes } from "../../../services/admin_place_types.service";

// Tiempo de visita de cada tipo de lugar. Lo usan los lugares sin tiempo propio
function TypeVisitTimes({ tipos }) {
  // Solo lo que se cambió, por id de tipo
  const [changes, setChanges] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const changedTypes = tipos
    .filter(({ id }) => id in changes)
    .map(({ id, minutos_visita }) => ({
      id,
      anterior: minutos_visita,
      minutos: parseVisitMinutes(changes[id]),
    }))
    .filter(({ anterior, minutos }) => anterior !== minutos);

  const handleSave = async () => {
    if (changedTypes.some(({ minutos }) => !isValidVisitMinutes(minutos))) {
      await showMessage("Cada tiempo debe estar entre 5 y 480 minutos.");
      return;
    }

    setIsSaving(true);

    const results = await Promise.all(
      changedTypes.map(({ id, minutos }) =>
        updateTypeVisitMinutes(id, minutos),
      ),
    );

    if (results.some(({ error }) => error)) {
      await showMessage("No se guardaron todos los tiempos, intenta de nuevo.");
    }

    window.location.reload();
  };

  if (tipos.length === 0) return null;

  return (
    <section className="mt-10 rounded-3xl bg-white/75 border-2 border-primary shadow-md p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-texto text-xl">
            Tiempo de visita por tipo
          </h2>
          <p className="text-xs text-gray-600">
            Se usa en los lugares que no tienen un tiempo propio.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={changedTypes.length === 0 || isSaving}
          className="min-h-10 px-4 rounded-xl bg-primary text-white font-semibold disabled:opacity-40"
        >
          Guardar tiempos
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {tipos.map(({ id, nombre, minutos_visita }) => (
          <label
            key={id}
            className="flex items-center justify-between gap-3 rounded-2xl bg-white border p-3 text-sm text-texto"
          >
            {nombre}
            <span className="flex items-center gap-1 shrink-0 text-xs">
              <input
                type="number"
                min="5"
                max="480"
                value={changes[id] ?? minutos_visita}
                onChange={(e) =>
                  setChanges({ ...changes, [id]: e.target.value })
                }
                className="font-sans w-16 px-2 py-1 rounded-lg border bg-gray-300 border-colorAdmin_gray text-center focus:outline-none focus:ring-2 focus:ring-primary"
              />
              min
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}

export default TypeVisitTimes;
