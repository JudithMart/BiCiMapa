// src/admin/components/User/PremiumCandidates.jsx
import { useEffect, useState } from "react";
import {
  getVisitasParaPremium,
  getVisitasRequeridas,
  updateVisitasRequeridas,
} from "../../../services/admin_premium.service";
import { showMessage } from "../../../lib/dialogs";

// Aviso de quién ya reunió las visitas para ser Premium. El administrador
// decide a quién activarlo y cuántas visitas se piden
function PremiumCandidates({ usuarios, onActivate, onOpenVisits }) {
  const [visitas, setVisitas] = useState({});
  const [requeridas, setRequeridas] = useState(null);
  const [nuevoTotal, setNuevoTotal] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const [ajuste, conteo] = await Promise.all([
        getVisitasRequeridas(),
        getVisitasParaPremium(),
      ]);

      if (ajuste.error || conteo.error) {
        console.error(ajuste.error || conteo.error);
        return;
      }

      setVisitas(conteo.visitas);
      setRequeridas(ajuste.requeridas);
      setNuevoTotal(ajuste.requeridas);
    };

    fetchData();
  }, []);

  const handleSaveRequired = async () => {
    const total = Number(nuevoTotal);

    if (!Number.isInteger(total) || total < 1 || total > 100) {
      await showMessage("Escribe un número de visitas entre 1 y 100.");
      return;
    }

    const { error } = await updateVisitasRequeridas(total);

    if (error) {
      console.error(error);
      await showMessage("No se pudo guardar el número de visitas.");
      return;
    }

    setRequeridas(total);
  };

  // Sin los datos no se muestra nada: un aviso vacío parecería real
  if (requeridas === null) return null;

  const candidatos = usuarios.filter(
    ({ id, rol, activo, es_premium }) =>
      rol !== "admin" && activo && !es_premium && visitas[id] >= requeridas,
  );

  return (
    <section className="mt-10 rounded-3xl bg-white/75 border-2 border-primary shadow-md p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-texto text-xl">
            Listos para Premium ({candidatos.length})
          </h2>
          <p className="text-xs text-gray-600">
            Cuentan las visitas hechas desde su último Premium.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-texto">
          <label htmlFor="visitas_requeridas">Visitas necesarias</label>
          <input
            id="visitas_requeridas"
            type="number"
            min="1"
            max="100"
            value={nuevoTotal}
            onChange={(e) => setNuevoTotal(e.target.value)}
            className="font-sans w-20 px-3 py-2 rounded-lg border bg-gray-300 border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="button"
            onClick={handleSaveRequired}
            disabled={Number(nuevoTotal) === requeridas}
            className="min-h-10 px-4 rounded-xl bg-primary text-white font-semibold disabled:opacity-40"
          >
            Guardar
          </button>
        </div>
      </div>

      {candidatos.length === 0 ? (
        <p className="mt-4 text-sm text-gray-500">
          Aquí aparecerá quien llegue a {requeridas}{" "}
          {requeridas === 1 ? "visita" : "visitas"}.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
          {candidatos.map((user) => (
            <li
              key={user.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white border p-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-texto truncate">
                  {user.nombre}
                </p>
                <button
                  type="button"
                  onClick={() => onOpenVisits(user)}
                  className="text-xs text-primary underline underline-offset-2"
                >
                  {visitas[user.id]}{" "}
                  {visitas[user.id] === 1 ? "visita" : "visitas"}
                </button>
              </div>
              <button
                type="button"
                onClick={() => onActivate(user)}
                className="shrink-0 min-h-10 px-4 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Activar Premium
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default PremiumCandidates;
