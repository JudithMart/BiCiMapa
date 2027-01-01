// src/admin/components/BicitasProfile/BicitasProfileForm.jsx
import { useState } from "react";
import { LuX } from "react-icons/lu";
import { getInstagramUser } from "../../../lib/contacto";
import { showMessage } from "../../../lib/dialogs";
import { updateBicitasPerfil } from "../../../services/admin_bicitas_perfil.service";
import { uploadPlaceImage } from "../../../services/admin_places.service";
import ImageInput from "../Form/ImageInput";

const MAX_FOTOS = 8;

const INPUT_CLASS =
  "font-sans w-full mt-1 px-3 py-2 rounded-lg border bg-white border-colorAdmin_gray font-normal focus:outline-none focus:ring-2 focus:ring-primary";

// Campos de texto, en el orden en que se ven en la tarjeta
const TEXT_FIELDS = [
  { name: "frase", label: "Frase", maxLength: 120 },
  {
    name: "whatsapp",
    label: "WhatsApp",
    placeholder: "10 dígitos",
    maxLength: 20,
  },
  {
    name: "instagram",
    label: "Instagram",
    placeholder: "Usuario, sin @",
    maxLength: 60,
  },
  {
    name: "horario",
    label: "Horario",
    placeholder: "Días y horas en que abre el local",
    rows: 3,
  },
  {
    name: "historia",
    label: "Historia",
    placeholder: "Quiénes son y cómo empezó BiCitas",
    rows: 6,
  },
  {
    name: "tipos_bici",
    label: "Tipos de bici",
    placeholder: "Qué bicis rentan",
    rows: 3,
  },
];

const toForm = (perfil) => ({
  ...Object.fromEntries(
    TEXT_FIELDS.map(({ name }) => [name, perfil[name] || ""]),
  ),
  // Cada foto es { url, file }; file solo si falta subirla
  portada: { url: perfil.foto_url, file: null },
  fotos: perfil.fotos.map((url) => ({ url, file: null })),
});

const uploadIfNew = ({ url, file }) => (file ? uploadPlaceImage(file) : url);

// Formulario con el contenido de la tarjeta de BiCitas
function BicitasProfileForm({ perfil }) {
  const [form, setForm] = useState(() => toForm(perfil));
  const [isSaving, setIsSaving] = useState(false);

  const handleAddPhotos = (event) => {
    const nuevas = [...event.target.files].map((file) => ({
      url: URL.createObjectURL(file),
      file,
    }));

    setForm({ ...form, fotos: [...form.fotos, ...nuevas].slice(0, MAX_FOTOS) });
    event.target.value = "";
  };

  const handleSave = async () => {
    const digitos = form.whatsapp.replace(/\D/g, "");

    if (digitos && (digitos.length < 10 || digitos.length > 15)) {
      await showMessage("Escribe el WhatsApp con sus 10 dígitos.");
      return;
    }

    setIsSaving(true);

    try {
      const values = Object.fromEntries(
        TEXT_FIELDS.map(({ name }) => [name, form[name].trim() || null]),
      );

      values.whatsapp = digitos || null;
      values.instagram = getInstagramUser(form.instagram) || null;
      values.foto_url = (await uploadIfNew(form.portada)) || null;
      values.fotos = await Promise.all(form.fotos.map(uploadIfNew));

      const { data, error } = await updateBicitasPerfil(values);

      if (error) throw error;

      setForm(toForm(data));
      await showMessage("Tarjeta guardada. Ya se ve en la app.");
    } catch (error) {
      console.error(error);
      await showMessage("No se pudo guardar la tarjeta, intenta de nuevo.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="max-w-5xl mt-6 p-5 md:p-6 rounded-3xl bg-white/75 shadow-md">
      <div className="grid lg:grid-cols-2 gap-x-10 gap-y-5">
        <div className="space-y-4">
          {TEXT_FIELDS.map(({ name, label, rows, ...props }) => {
            const Field = rows ? "textarea" : "input";

            return (
              <label
                key={name}
                className="block text-sm font-semibold text-texto"
              >
                {label}
                <Field
                  {...props}
                  rows={rows}
                  value={form[name]}
                  onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                  className={INPUT_CLASS}
                />
              </label>
            );
          })}
        </div>

        <div className="space-y-6">
          <div>
            <label
              htmlFor="foto-portada"
              className="block mb-2 text-sm font-semibold text-texto"
            >
              Foto de portada
            </label>
            <ImageInput
              id="foto-portada"
              url={form.portada.url}
              onChange={(file, url) =>
                setForm({ ...form, portada: { file, url } })
              }
            />
            <p className="mt-1 text-xs text-gray-600">
              Horizontal, del local o de un recorrido. Mínimo 1200 px de ancho.
            </p>
          </div>

          <div>
            <label
              htmlFor="fotos-conocenos"
              className="block mb-2 text-sm font-semibold text-texto"
            >
              Fotos de "Conócenos" ({form.fotos.length} de {MAX_FOTOS})
            </label>
            <input
              id="fotos-conocenos"
              type="file"
              accept="image/*"
              multiple
              disabled={form.fotos.length >= MAX_FOTOS}
              onChange={handleAddPhotos}
              className="max-w-full text-sm"
            />
            <div className="grid grid-cols-3 gap-2 mt-3">
              {form.fotos.map(({ url }, index) => (
                <div key={url} className="relative">
                  <img
                    src={url}
                    alt={`Foto ${index + 1}`}
                    className="w-full aspect-square object-cover rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        fotos: form.fotos.filter((foto) => foto.url !== url),
                      })
                    }
                    aria-label={`Quitar foto ${index + 1}`}
                    className="absolute top-1 right-1 flex items-center justify-center w-8 h-8 rounded-full bg-white/90 text-primary shadow"
                  >
                    <LuX />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="min-h-11 px-6 rounded-xl bg-primary text-white font-semibold disabled:opacity-40"
        >
          {isSaving ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </section>
  );
}

export default BicitasProfileForm;
