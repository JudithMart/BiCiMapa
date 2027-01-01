// src/admin/components/BicitasRoute/RouteAccess.jsx
import ImageInput from "../Form/ImageInput";

const SELECT_CLASS =
  "font-sans w-full rounded-xl bg-gray-200 border border-colorAdmin_gray px-4 py-3 focus:ring-2 focus:ring-primary outline-none";

// Foto de la ruta, quién puede hacerla y la experiencia donde también aparece
function RouteAccess({ form, setForm, experiencias }) {
  return (
    <div>
      <div className="mb-5">
        <label
          htmlFor="ruta-foto"
          className="block font-semibold text-texto mb-2"
        >
          Foto
        </label>
        <ImageInput
          id="ruta-foto"
          url={form.imagen_url}
          onChange={(imagen, imagen_url) =>
            setForm({ ...form, imagen, imagen_url })
          }
        />
        <p className="text-xs text-gray-600 mt-1">
          Sin foto se usa la de su primera parada.
        </p>
      </div>

      <div className="mb-5">
        <label
          htmlFor="ruta-acceso"
          className="block font-semibold text-texto mb-2"
        >
          Acceso
        </label>

        <select
          id="ruta-acceso"
          value={String(form.solo_premium)}
          onChange={(e) =>
            setForm({ ...form, solo_premium: e.target.value === "true" })
          }
          className={SELECT_CLASS}
        >
          <option value="false">Para todos</option>
          <option value="true">Solo Premium</option>
        </select>

        <p className="text-xs text-gray-600 mt-1">
          Con "Solo Premium", los demás la ven con candado y sin sus paradas.
          Los lugares siguen en el mapa.
        </p>
      </div>

      <div className="mb-5">
        <label
          htmlFor="ruta-experiencia"
          className="block font-semibold text-texto mb-2"
        >
          Mostrar también como experiencia (opcional)
        </label>

        <select
          id="ruta-experiencia"
          value={form.id_experiencia ?? ""}
          onChange={(e) =>
            setForm({
              ...form,
              id_experiencia: e.target.value ? Number(e.target.value) : null,
            })
          }
          className={SELECT_CLASS}
        >
          <option value="">No</option>
          {experiencias.map(({ id, nombre }) => (
            <option key={id} value={id}>
              {nombre}
            </option>
          ))}
        </select>

        <p className="text-xs text-gray-600 mt-1">
          Al elegir esa experiencia en el mapa se ven las paradas de esta ruta,
          en su orden, y el botón para iniciarla.
        </p>
      </div>
    </div>
  );
}

export default RouteAccess;
