// src/admin/components/Passport/PassportUsers.jsx
import { useMemo, useState } from "react";
import { LuCheck, LuChevronDown, LuSearch } from "react-icons/lu";
import { parseDbDate } from "../../../lib/fechas";
import { matchesSearch } from "../../../lib/texto";
import ProgressBar from "../../../user/components/ProgressBar";
import { buildPassportUsers } from "../../utils/passportUsers";

// Personas que se muestran cada vez que se toca "Ver más"
const PERSONAS_POR_PAGINA = 20;

const formatDay = (fecha) =>
  parseDbDate(fecha).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Avance de una persona en un pasaporte. Al abrirla muestra cada colección con
// los lugares que ya tiene y los que le faltan
function PassportUser({ usuario, pasaporte, ultimoSello }) {
  const [isOpen, setIsOpen] = useState(false);
  const { nombre, colecciones, obtenidos, total, completo } = pasaporte;
  const completas = colecciones.filter(({ completa }) => completa).length;

  return (
    <li className="rounded-2xl bg-white border">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full p-3 text-left"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-texto truncate">
              {usuario?.nombre}
            </span>
            <span className="block text-xs text-gray-500 truncate">
              {usuario?.email}
            </span>
          </span>
          <LuChevronDown
            className={`shrink-0 mt-1 text-primary transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </span>

        <span className="flex items-center justify-between gap-3 mt-2 text-sm text-texto">
          <span className="truncate">{nombre}</span>
          <span className="shrink-0 font-semibold">
            {completo ? "Completo" : `${obtenidos} de ${total} sellos`}
          </span>
        </span>
        <ProgressBar
          value={obtenidos}
          total={total}
          label={`Avance de ${usuario?.nombre}`}
        />
        <span className="block mt-2 text-xs text-gray-500">
          {completas} de {colecciones.length}{" "}
          {colecciones.length === 1 ? "colección" : "colecciones"} · Último
          sello: {formatDay(ultimoSello)}
        </span>
      </button>

      {isOpen && (
        <div className="px-3 pb-3 space-y-3">
          {colecciones.map((coleccion) => (
            <div key={coleccion.id} className="pt-3 border-t">
              <p className="text-sm font-semibold text-texto">
                {coleccion.nombre} ({coleccion.obtenidos} de {coleccion.total})
              </p>
              <ul className="mt-1 space-y-1">
                {coleccion.lugares.map((lugar) => (
                  <li
                    key={lugar.id}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="flex items-center gap-1.5 min-w-0 text-gray-600">
                      {lugar.fecha_sello && (
                        <LuCheck className="shrink-0 text-primary" />
                      )}
                      <span className="truncate">{lugar.nombre}</span>
                    </span>
                    <span className="shrink-0 text-xs text-gray-500">
                      {lugar.fecha_sello
                        ? formatDay(lugar.fecha_sello)
                        : "Le falta"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

// Cuánto lleva cada persona en los pasaportes
function PassportUsers({ pasaportes, sellos }) {
  const [search, setSearch] = useState("");
  const [passportId, setPassportId] = useState("");
  const [limit, setLimit] = useState(PERSONAS_POR_PAGINA);

  const avances = useMemo(
    () => buildPassportUsers(pasaportes, sellos),
    [pasaportes, sellos],
  );
  const filtrados = avances.filter(
    ({ usuario, pasaporte }) =>
      (!passportId || String(pasaporte.id) === passportId) &&
      matchesSearch(`${usuario?.nombre} ${usuario?.email}`, search),
  );
  const personas = new Set(sellos.map(({ id_usuario }) => id_usuario)).size;

  return (
    <section className="mt-10 rounded-3xl bg-white/75 border-2 border-primary shadow-md p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-texto text-xl">
            Avance por persona ({personas})
          </h2>
          <p className="text-xs text-gray-600">
            Quienes ya ganaron al menos un sello. Toca a una persona para ver
            qué lugares le faltan.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar persona..."
              aria-label="Buscar persona en los pasaportes"
              className="font-sans w-full pl-9 pr-3 py-2 rounded-lg border bg-white border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <select
            value={passportId}
            onChange={(e) => setPassportId(e.target.value)}
            aria-label="Elegir pasaporte"
            className="font-sans px-3 py-2 rounded-lg border bg-white border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Todos los pasaportes</option>
            {pasaportes.map(({ id, nombre }) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtrados.length === 0 ? (
        <p className="mt-4 text-sm text-gray-500">
          {avances.length === 0
            ? "Aún nadie ha ganado sellos."
            : "No hay resultados."}
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
          {filtrados.slice(0, limit).map((avance) => (
            <PassportUser key={avance.id} {...avance} />
          ))}
        </ul>
      )}

      {filtrados.length > limit && (
        <button
          type="button"
          onClick={() => setLimit(limit + PERSONAS_POR_PAGINA)}
          className="block min-h-11 mt-3 mx-auto px-4 text-sm font-semibold text-primary"
        >
          Ver más ({filtrados.length - limit})
        </button>
      )}
    </section>
  );
}

export default PassportUsers;
