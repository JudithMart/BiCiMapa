// src/admin/components/Form/PlaceCheckboxList.jsx
import { useState } from "react";
import { LuSearch } from "react-icons/lu";
import { matchesSearch } from "../../../lib/texto";
import CheckboxList from "./CheckboxList";

// Lista para elegir varios lugares, con buscador y filtro de elegidos.
// renderDetail(lugar): contenido opcional junto a cada lugar elegido
function PlaceCheckboxList({ lugares, selectedIds, onChange, renderDetail }) {
  const [search, setSearch] = useState("");
  const [onlySelected, setOnlySelected] = useState(false);

  const visibleOptions = lugares
    .filter(
      ({ id, nombre }) =>
        matchesSearch(nombre, search) &&
        (!onlySelected || selectedIds.includes(id)),
    )
    .map((lugar) => ({
      id: lugar.id,
      label: lugar.nombre,
      detail:
        renderDetail && selectedIds.includes(lugar.id)
          ? renderDetail(lugar)
          : null,
    }));

  return (
    <div className="mt-2">
      <div className="relative">
        <LuSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar lugar..."
          aria-label="Buscar lugar"
          className="font-sans w-full pl-9 pr-3 py-2 rounded-lg border bg-white border-colorAdmin_gray focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="flex items-center justify-between gap-3 mt-2 text-sm text-texto">
        <span>
          {selectedIds.length} de {lugares.length} elegidos
        </span>
        <label className="flex items-center gap-2 py-1 cursor-pointer">
          <input
            type="checkbox"
            checked={onlySelected}
            onChange={(e) => setOnlySelected(e.target.checked)}
          />
          Ver solo elegidos
        </label>
      </div>

      {visibleOptions.length > 0 ? (
        <CheckboxList
          options={visibleOptions}
          selectedIds={selectedIds}
          onChange={onChange}
        />
      ) : (
        <p className="py-4 text-center text-sm text-gray-600">
          No hay lugares que coincidan.
        </p>
      )}
    </div>
  );
}

export default PlaceCheckboxList;
