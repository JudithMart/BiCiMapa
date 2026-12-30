import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CiSearch } from "react-icons/ci";
import { matchesSearch } from "../../../lib/texto";

// Lista con buscador para elegir un solo lugar.
// emptyLabel: agrega una primera opción sin lugar, que envía null a onChange
function AdminLugarSelector({ lugares, value, onChange, emptyLabel }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = lugares.find((l) => l.id === value);

  const filtered = lugares.filter(
    ({ nombre, slogan }) =>
      matchesSearch(nombre, search) || matchesSearch(slogan, search),
  );

  const handleSelect = (lugar) => {
    onChange(lugar);
    setOpen(false);
    setSearch("");
  };

  return (
    <div className="w-full relative  ">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full bg-gray-200 rounded-xl px-4 py-3 flex justify-between items-center "
      >
        {selected ? (
          <div className="flex items-center gap-3">
            {selected.imagen_url && (
              <img
                src={selected.imagen_url}
                alt=""
                className="w-10 h-10 rounded-full object-cover"
              />
            )}

            <div className="text-left">
              <p className="font-semibold">{selected.nombre}</p>
            </div>
          </div>
        ) : (
          <span className="text-left">{emptyLabel || "Seleccionar lugar"}</span>
        )}
        <ChevronDown
          className={`transition-transform text-texto ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="mt-3 rounded-xl bg-gray-200 shadow-xl border ">
          <div className="relative">
            <CiSearch className="absolute left-3 top-3 text-gray-400 " />
            <input
              placeholder="Buscar lugar"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-10 py-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-primary mb-2"
          />
          </div>

          <div className="max-h-60 overflow-y-auto">
            {emptyLabel && !search && (
              <button
                type="button"
                onClick={() => handleSelect(null)}
                className="w-full p-3 text-left font-sans hover:bg-gray-100"
              >
                {emptyLabel}
              </button>
            )}

            {filtered.map((lugar) => (
              <button
                key={lugar.id}
                type="button"
                onClick={() => handleSelect(lugar)}
                className="flex items-center gap-3 w-full p-3 text-left hover:bg-gray-100"
              >
                {lugar.imagen_url && (
                  <img
                    src={lugar.imagen_url}
                    alt=""
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                  />
                )}
                <span className="font-normal font-sans">{lugar.nombre}</span>
              </button>
            ))}

            {filtered.length === 0 && (
              <p className="p-3 text-center text-sm text-gray-600">
                No hay lugares que coincidan.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminLugarSelector;
