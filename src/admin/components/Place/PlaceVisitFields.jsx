// src/admin/components/Place/PlaceVisitFields.jsx
import FormField from "../Form/FormField";

const FIELD_CLASS =
  "font-sans w-full px-3 py-2 rounded-lg border bg-gray-300 border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary";

// Cómo se registra una visita al lugar: pregunta, opciones y distancia máxima
function PlaceVisitFields({ form, setForm }) {
  const { pregunta, opciones, correcta } = form.visita;

  const updateVisita = (cambios) =>
    setForm({ ...form, visita: { ...form.visita, ...cambios } });

  return (
    <>
      <FormField
        title="Pregunta para registrar la visita"
        help="Algo que solo se sepa estando ahí. Si la dejas vacía, la visita se registra con el QR de visita o con sus promociones."
      >
        <input
          type="text"
          placeholder="Ej. ¿De qué color es la bici pintada en la pared?"
          value={pregunta}
          maxLength={200}
          onChange={(e) => updateVisita({ pregunta: e.target.value })}
          className={`mt-1 ${FIELD_CLASS}`}
        />
      </FormField>

      {pregunta.trim() && (
        <FormField
          title="Respuestas"
          help="Escribe de 2 a 4 opciones y marca la correcta."
        >
          <div className="flex flex-col gap-2 mt-2">
            {opciones.map((opcion, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="respuesta_correcta"
                  aria-label={`Marcar la opción ${index + 1} como correcta`}
                  checked={correcta === index}
                  onChange={() => updateVisita({ correcta: index })}
                  className="accent-primary w-4 h-4 shrink-0"
                />
                <input
                  type="text"
                  placeholder={`Opción ${index + 1}`}
                  value={opcion}
                  maxLength={80}
                  onChange={(e) =>
                    updateVisita({
                      opciones: opciones.map((item, posicion) =>
                        posicion === index ? e.target.value : item,
                      ),
                    })
                  }
                  className={FIELD_CLASS}
                />
              </div>
            ))}
          </div>
        </FormField>
      )}

      <FormField
        title="Distancia para validar (metros)"
        help="Qué tan cerca debe estar la persona, de 20 a 1000. También aplica al canjear promociones."
      >
        <input
          type="number"
          min="20"
          max="1000"
          value={form.radio_visita}
          onChange={(e) => setForm({ ...form, radio_visita: e.target.value })}
          className={`mt-1 ${FIELD_CLASS}`}
        />
      </FormField>
    </>
  );
}

export default PlaceVisitFields;
