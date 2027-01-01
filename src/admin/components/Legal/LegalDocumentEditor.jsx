// src/admin/components/Legal/LegalDocumentEditor.jsx
import { useState } from "react";
import { legalDocuments } from "../../../config/legalDocuments";
import { showMessage } from "../../../lib/dialogs";
import { updateLegalDocument } from "../../../services/admin_legal.service";

// Datos que faltan por escribir, marcados como [PENDIENTE: ...], sin repetir
const getPendingItems = (contenido) => [
  ...new Set(
    [...contenido.matchAll(/\[PENDIENTE:\s*([^\]]+)\]/g)].map(([, dato]) => dato),
  ),
];

// Editor de un documento legal: lo que falta completar y su texto
function LegalDocumentEditor({ documento }) {
  const { slug, titulo } = documento;
  const [savedText, setSavedText] = useState(documento.contenido);
  const [text, setText] = useState(documento.contenido);
  const [isSaving, setIsSaving] = useState(false);
  const pendingItems = getPendingItems(text);

  const handleSave = async () => {
    if (!text.trim()) {
      await showMessage("El texto no puede quedar vacío.");
      return;
    }

    setIsSaving(true);
    const { error } = await updateLegalDocument(slug, text);
    setIsSaving(false);

    if (error) {
      console.error(error);
      await showMessage("No se pudo guardar el texto, intenta de nuevo.");
      return;
    }

    setSavedText(text);
    await showMessage("Texto guardado. Ya se ve en la app.");
  };

  return (
    <section className="rounded-3xl bg-white/75 shadow-md p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-texto text-xl">{titulo}</h2>
        <a
          href={legalDocuments[slug].path}
          target="_blank"
          rel="noopener"
          className="text-sm text-primary underline underline-offset-2"
        >
          Ver en la app
        </a>
      </div>

      {pendingItems.length > 0 && (
        <div className="mt-4 p-4 rounded-2xl bg-white border border-primary text-sm text-texto">
          <p className="font-semibold">
            Falta completar antes de publicar ({pendingItems.length})
          </p>
          <ul className="mt-2 pl-5 list-disc space-y-1">
            {pendingItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-gray-600">
            Busca [PENDIENTE: ...] en el texto y cámbialo por el dato.
          </p>
        </div>
      )}

      <label
        htmlFor={`texto-${slug}`}
        className="block mt-4 text-sm font-semibold text-texto"
      >
        Texto
      </label>
      <p className="text-xs text-gray-600">
        Empieza un renglón con ## para un título y con - para un punto de lista.
      </p>
      <textarea
        id={`texto-${slug}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="font-sans w-full h-[50vh] mt-2 px-3 py-2 rounded-lg border bg-white border-colorAdmin_gray text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary"
      />

      <div className="flex justify-end mt-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || text === savedText}
          className="min-h-11 px-6 rounded-xl bg-primary text-white font-semibold disabled:opacity-40"
        >
          {isSaving ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </section>
  );
}

export default LegalDocumentEditor;
