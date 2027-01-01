// src/admin/components/Place/VisitQrModal.jsx
import { useState } from "react";
import { askConfirmation, showMessage } from "../../../lib/dialogs";
import { getVisitUrl } from "../../../lib/visitaQr";
import {
  createVisitToken,
  deactivateVisitToken,
  getVisitToken,
} from "../../../services/admin_places.service";
import AdminModalQR from "../AdminModalQR";

// QR para registrar la visita a un lugar sin promoción ni Premium. Si aún no
// tiene, primero pregunta si se crea
function VisitQrModal({ place, onClose }) {
  const [token, setToken] = useState(() => getVisitToken(place));
  const [isSaving, setIsSaving] = useState(false);

  const handleCreate = async () => {
    setIsSaving(true);

    const { data, error } = await createVisitToken(place.id);

    setIsSaving(false);

    if (error) {
      console.error(error);
      await showMessage("No se pudo crear el QR, intenta de nuevo.");
      return;
    }

    setToken(data);
  };

  const handleGenerateNew = async () => {
    const confirmacion = await askConfirmation(
      `¿Generar un nuevo QR de visita para ${place.nombre}? El anterior dejará de funcionar, aunque siga impreso en el lugar.`,
      { confirmLabel: "Generar" },
    );

    if (confirmacion) await handleCreate();
  };

  const handleDeactivate = async () => {
    const confirmacion = await askConfirmation(
      `¿Desactivar el QR de visita de ${place.nombre}? Dejará de funcionar, aunque siga impreso en el lugar.`,
      { confirmLabel: "Desactivar" },
    );

    if (!confirmacion) return;

    const { error } = await deactivateVisitToken(place.id);

    if (error) {
      console.error(error);
      await showMessage("No se pudo desactivar el QR, intenta de nuevo.");
      return;
    }

    window.location.reload();
  };

  // La tabla se actualiza para mostrar qué lugares ya tienen QR
  const handleClose = () =>
    token === getVisitToken(place) ? onClose() : window.location.reload();

  if (token) {
    return (
      <AdminModalQR
        open
        token={token}
        value={getVisitUrl(place.slug, token.token)}
        nombre={place.nombre}
        detalle="QR de visita"
        instruccion="Escanea y registra tu visita"
        archivo="visita_bicitas"
        onClose={handleClose}
        onGenerateNew={handleGenerateNew}
        onDeactivate={handleDeactivate}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/40">
      <div className="relative w-full max-w-sm p-6 rounded-3xl bg-white shadow-xl text-center">
        <h2 className="text-xl font-bold text-texto">QR de visita</h2>
        <p className="mt-1 text-primary">{place.nombre}</p>
        <p className="mt-3 text-sm text-gray-600">
          Quien lo escanee en el lugar registra su visita, con o sin Premium y
          sin canjear una promoción. Imprímelo y ponlo donde solo se vea
          estando ahí.
        </p>
        <div className="flex flex-col items-center gap-2 mt-5">
          <button
            type="button"
            onClick={handleCreate}
            disabled={isSaving}
            className="min-h-11 px-6 rounded-xl bg-primary text-white font-semibold disabled:opacity-40"
          >
            {isSaving ? "Creando..." : "Crear QR"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-4 text-sm font-medium text-texto"
          >
            Ahora no
          </button>
        </div>
      </div>
    </div>
  );
}

export default VisitQrModal;
