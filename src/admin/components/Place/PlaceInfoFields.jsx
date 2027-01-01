// src/admin/components/Place/PlaceInfoFields.jsx
import FormField from "../Form/FormField";

const FIELD_CLASS =
  "font-sans w-full px-3 py-2 rounded-lg mt-1 border bg-gray-300 border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary";

// Horario y red social de un lugar. Lo vacío no se ve en la app
function PlaceInfoFields({ form, setForm }) {
  return (
    <>
      <FormField title="Horario">
        <textarea
          rows={3}
          aria-label="Horario"
          placeholder={
            "Lunes a viernes de 9:00 a 18:00\nSábado de 10:00 a 14:00"
          }
          value={form.horario}
          maxLength={300}
          onChange={(e) => setForm({ ...form, horario: e.target.value })}
          className={FIELD_CLASS}
        />
      </FormField>

      <FormField
        title="Red social"
        help="Pega el enlace de su Instagram, Facebook, TikTok u otra página. Se ve al tocar “Conocer más”."
      >
        <input
          type="url"
          aria-label="Enlace de la red social"
          placeholder="https://www.instagram.com/..."
          value={form.red_social}
          onChange={(e) => setForm({ ...form, red_social: e.target.value })}
          className={FIELD_CLASS}
        />
      </FormField>
    </>
  );
}

export default PlaceInfoFields;
