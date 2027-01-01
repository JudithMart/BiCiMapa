// src/admin/components/Passport/EarnedRewards.jsx
import { useState } from "react";
import { LuSearch } from "react-icons/lu";
import { TbLock } from "react-icons/tb";
import { askConfirmation, showMessage } from "../../../lib/dialogs";
import { parseDbDate } from "../../../lib/fechas";
import { matchesSearch } from "../../../lib/texto";
import { deliverReward } from "../../../services/admin_passport.service";

const formatDay = (fecha) =>
  parseDbDate(fecha).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Recompensas que ya ganaron los usuarios, para marcarlas al entregarlas. Solo
// se entregan a quien tiene Premium activo
function EarnedRewards({ recompensas: iniciales }) {
  const [recompensas, setRecompensas] = useState(iniciales);
  const [search, setSearch] = useState("");
  const [showDelivered, setShowDelivered] = useState(false);

  const pendientes = recompensas.filter(
    ({ fecha_entregada }) => !fecha_entregada,
  ).length;

  const visibles = recompensas.filter(
    ({ usuario, recompensa, fecha_entregada }) =>
      !!fecha_entregada === showDelivered &&
      matchesSearch(
        `${usuario?.nombre} ${usuario?.email} ${recompensa}`,
        search,
      ),
  );

  const handleDeliver = async ({ id, usuario, recompensa }) => {
    const confirmacion = await askConfirmation(
      `¿Entregaste "${recompensa}" a ${usuario?.nombre}? No se puede deshacer.`,
      { confirmLabel: "Sí, la entregué" },
    );

    if (!confirmacion) return;

    const { data, error } = await deliverReward(id);

    if (error) {
      console.error(error);
      await showMessage(
        "No se pudo marcar. Recarga la página: puede que ya se haya entregado o que su Premium haya terminado.",
      );
      return;
    }

    setRecompensas((actuales) =>
      actuales.map((item) => (item.id === id ? { ...item, ...data } : item)),
    );
  };

  return (
    <section className="mt-10 rounded-3xl bg-white/75 border-2 border-primary shadow-md p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-texto text-xl">
            Recompensas por entregar ({pendientes})
          </h2>
          <p className="text-xs text-gray-600">
            Márcalas al entregarlas: cada una se recibe una sola vez y solo con
            Premium activo.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative">
            <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar persona..."
              aria-label="Buscar persona o recompensa"
              className="font-sans w-full pl-9 pr-3 py-2 rounded-lg border bg-white border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-texto cursor-pointer">
            <input
              type="checkbox"
              checked={showDelivered}
              onChange={(e) => setShowDelivered(e.target.checked)}
            />
            Ver entregadas
          </label>
        </div>
      </div>

      {visibles.length === 0 ? (
        <p className="mt-4 text-sm text-gray-500">
          {search
            ? "No hay resultados."
            : showDelivered
              ? "Aún no has entregado recompensas."
              : "No hay recompensas por entregar."}
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3 max-h-80 overflow-y-auto">
          {visibles.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-white border p-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-texto">
                  {item.recompensa}
                </p>
                <p className="text-sm text-texto truncate">
                  {item.usuario?.nombre} · {item.usuario?.email}
                </p>
                <p className="text-xs text-gray-500">
                  {item.pasaporte?.nombre} · {item.motivo} ·{" "}
                  {formatDay(item.fecha_ganada)}
                </p>
              </div>
              {item.fecha_entregada ? (
                <span className="shrink-0 text-xs text-gray-500">
                  Entregada el {formatDay(item.fecha_entregada)}
                </span>
              ) : !item.puedeRecibirla ? (
                <span className="flex items-center gap-1 shrink-0 text-xs text-gray-500">
                  <TbLock className="text-base" />
                  Sin Premium activo
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleDeliver(item)}
                  className="shrink-0 min-h-10 px-4 rounded-xl bg-primary text-white text-sm font-semibold"
                >
                  Entregar
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default EarnedRewards;
