// src/user/pages/LegalDocument.jsx
import { useEffect, useState } from "react";
import { legalDocuments } from "../../config/legalDocuments";
import { getDocumentoLegal } from "../../services/documento_legal.service";
import LegalText from "../../shared/components/LegalText";
import ScreenHeader from "../components/ScreenHeader";

const formatUpdateDate = (fecha) =>
  new Date(fecha).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

// Aviso de privacidad o términos y condiciones, según el slug
function LegalDocument({ slug }) {
  const [documento, setDocumento] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const fetchDocumento = async () => {
      const { data, error } = await getDocumentoLegal(slug);

      if (error) {
        console.error(error);
        setHasError(true);
        return;
      }

      setDocumento(data);
    };

    fetchDocumento();
  }, [slug]);

  return (
    <div
      className="flex flex-col w-full h-dvh bg-cover bg-center overflow-hidden"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
      <ScreenHeader title={legalDocuments[slug].label} />

      <div className="flex-1 min-h-0 px-3 pt-4 pb-28 overflow-y-auto scrollbar-hide">
        <div className="w-full max-w-xl mx-auto">
          {hasError && (
            <p role="alert" className="mt-6 text-center text-sm text-red-500">
              No pudimos cargar el texto. Intenta más tarde.
            </p>
          )}

          {documento && (
            <article className="p-5 rounded-2xl bg-white/95 shadow-md">
              <p className="mb-4 text-xs text-gray-500">
                Última actualización: {formatUpdateDate(documento.updated_at)}
              </p>
              <LegalText contenido={documento.contenido} />
            </article>
          )}
        </div>
      </div>
    </div>
  );
}

export default LegalDocument;
