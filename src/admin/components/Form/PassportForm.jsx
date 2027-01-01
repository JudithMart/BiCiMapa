// src/admin/components/Form/PassportForm.jsx
import { IoMdAddCircleOutline } from "react-icons/io";
import ButtonPink from "../../../shared/components/ButtonPink";
import { askConfirmation } from "../../../lib/dialogs";
import { createAchievement, createCollection } from "../../utils/passportForm";
import AchievementFields from "../Passport/AchievementFields";
import CollectionFields from "../Passport/CollectionFields";
import { INPUT_CLASS } from "../Passport/inputClass";
import FormField from "./FormField";

// Botón para agregar otra colección o logro
function AddButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2 min-h-11 mt-3 rounded-xl border border-primary text-primary text-sm font-semibold"
    >
      <IoMdAddCircleOutline className="w-5 h-5" />
      {label}
    </button>
  );
}

// Formulario para crear o editar un pasaporte con sus colecciones y logros
function PassportForm({
  form,
  setForm,
  experiencias,
  lugares,
  isSaving,
  onSave,
}) {
  // lista: "colecciones" o "logros"
  const addItem = (lista, item) =>
    setForm({ ...form, [lista]: [...form[lista], item] });

  const updateItem = (lista, key, cambios) =>
    setForm({
      ...form,
      [lista]: form[lista].map((item) =>
        item.key === key ? { ...item, ...cambios } : item,
      ),
    });

  // Lo que ya estaba guardado se confirma antes de quitarlo
  const removeItem = async (lista, { key, id, nombre }) => {
    if (id) {
      const confirmacion = await askConfirmation(
        `¿Quitar "${nombre}"? Se elimina al guardar los cambios. Quien ya ganó su recompensa la conserva.`,
        { confirmLabel: "Quitar" },
      );

      if (!confirmacion) return;
    }

    setForm({
      ...form,
      [lista]: form[lista].filter((item) => item.key !== key),
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // Vista previa local: la imagen se sube al guardar
    setForm({ ...form, imagen: file, imagen_url: URL.createObjectURL(file) });
  };

  return (
    <div className="w-full flex flex-col justify-start px-1 sm:pl-6 sm:px-5 pb-6">
      <FormField title="Nombre">
        <input
          type="text"
          placeholder="Ej. Sabores de Morelia"
          value={form.nombre}
          maxLength={100}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className={INPUT_CLASS}
        />
      </FormField>

      <FormField title="Descripción">
        <textarea
          rows={3}
          placeholder="De qué trata este pasaporte"
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
          className={`${INPUT_CLASS} resize-none`}
        />
      </FormField>

      <FormField
        title="Portada"
        help="Si no eliges una, se usa la foto de uno de sus lugares."
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="mt-2 max-w-full text-sm"
        />
        {form.imagen_url && (
          <img
            src={form.imagen_url}
            alt="Portada del pasaporte"
            className="w-48 rounded-xl mt-4"
          />
        )}
      </FormField>

      <FormField
        title="Vigencia"
        help="Solo se ganan sellos entre estas fechas. Sin fecha de fin, sigue abierto."
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex-1 text-sm text-texto">
            Inicio
            <input
              type="date"
              value={form.fecha_inicio}
              onChange={(e) =>
                setForm({ ...form, fecha_inicio: e.target.value })
              }
              className={INPUT_CLASS}
            />
          </label>
          <label className="flex-1 text-sm text-texto">
            Fin (opcional)
            <input
              type="date"
              value={form.fecha_fin}
              onChange={(e) => setForm({ ...form, fecha_fin: e.target.value })}
              className={INPUT_CLASS}
            />
          </label>
        </div>
      </FormField>

      <FormField
        title="Colecciones"
        help="Cada una se completa al juntar los sellos de todos sus lugares."
      >
        {form.colecciones.map((coleccion, index) => (
          <CollectionFields
            key={coleccion.key}
            coleccion={coleccion}
            number={index + 1}
            experiencias={experiencias}
            lugares={lugares}
            onChange={(cambios) =>
              updateItem("colecciones", coleccion.key, cambios)
            }
            onRemove={() => removeItem("colecciones", coleccion)}
          />
        ))}
        <AddButton
          label="Agregar colección"
          onClick={() => addItem("colecciones", createCollection())}
        />
      </FormField>

      <FormField
        title="Logros"
        help="Metas especiales, como juntar 3 sellos o completar todo."
      >
        {form.logros.map((logro, index) => (
          <AchievementFields
            key={logro.key}
            logro={logro}
            number={index + 1}
            onChange={(cambios) => updateItem("logros", logro.key, cambios)}
            onRemove={() => removeItem("logros", logro)}
          />
        ))}
        <AddButton
          label="Agregar logro"
          onClick={() => addItem("logros", createAchievement())}
        />
      </FormField>

      <FormField title="Orden" help="El primero vigente es el que se abre.">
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
          texto={isSaving ? "Guardando..." : "Guardar cambios"}
          px="px-4"
          disabled={isSaving}
          onClick={onSave}
        />
      </div>
    </div>
  );
}

export default PassportForm;
