// src/admin/pages/AdminLegalPage.jsx
import { useEffect, useState } from "react";
import LegalDocumentEditor from "../components/Legal/LegalDocumentEditor";
import { getAllLegalDocuments } from "../../services/admin_legal.service";

// Edición del aviso de privacidad y de los términos y condiciones
function AdminLegalPage() {
  const [documentos, setDocumentos] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const { data, error } = await getAllLegalDocuments();

      if (error) console.error(error);
      setDocumentos(data || []);
    };

    loadData();
  }, []);

  return (
    <>
      <h1 className="text-3xl font-bold text-texto">Avisos legales</h1>
      <p className="mt-1 text-sm text-gray-600">
        Son borradores: la persona responsable de BiCitas debe revisarlos y
        aprobarlos.
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
        {documentos.map((documento) => (
          <LegalDocumentEditor key={documento.slug} documento={documento} />
        ))}
      </div>
    </>
  );
}

export default AdminLegalPage;
