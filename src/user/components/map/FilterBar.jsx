// src/user/components/map/FilterBar.jsx
import { useState } from "react";
import { LuLayoutGrid, LuSparkles } from "react-icons/lu";
import { sandButtonClass } from "../../../config/cardStyles";
import MoreFilters from "./MoreFilters";

// Botón redondeado de la barra de filtros
function FilterChip({ icon, label, color, isSelected, onClick }) {
  const Icon = icon;

  return (
    <button
      onClick={onClick}
      aria-pressed={isSelected}
      className="flex items-center gap-2 px-5 py-2 rounded-full"
      style={{
        backgroundColor: isSelected ? color : "rgba(255,255,255,.95)",
        color: isSelected ? "#fff" : "#555",
        border: `1px solid ${color}30`,
      }}
    >
      <Icon />
      <span className="text-xs font-medium whitespace-nowrap">{label}</span>
    </button>
  );
}

// Filtros del mapa: experiencias, "Para tu bici" y el resto dentro de "Más".
// filters: ver buildMapFilters
// onOpenRoute: muestra la ruta de una experiencia que tiene candado
// onOpenPlans: abre "¿Qué te gustaría hacer?"; sin planes no se muestra
function FilterBar({
  filters,
  selectedId,
  onSelect,
  onOpenRoute,
  onOpenPlans,
}) {
  const [showMore, setShowMore] = useState(false);
  const { principales, experiencias, servicios } = filters;

  // Filtro elegido dentro de "Más"; su nombre reemplaza al del botón
  const selectedInMore = [...experiencias, ...servicios].find(
    ({ id }) => id === selectedId,
  );

  // Tocar el filtro elegido lo quita
  const handleSelect = (id) => {
    setShowMore(false);

    const locked = experiencias.find(
      (filter) => filter.id === id && filter.isLocked,
    );

    if (locked) {
      onOpenRoute(locked.ruta);
      return;
    }

    onSelect(id === selectedId ? null : id);
  };

  return (
    <>
      <div className="fixed top-28 z-40 overflow-x-auto scrollbar-hide left-4 right-4 md:items-center flex md:justify-center">
        <div className="flex gap-2 w-max">
          {onOpenPlans && (
            <button
              type="button"
              onClick={onOpenPlans}
              className={`flex items-center gap-2 px-5 py-2 rounded-full ${sandButtonClass}`}
            >
              <LuSparkles className="text-primary" />
              <span className="text-xs font-medium whitespace-nowrap">
                ¿Qué hacemos?
              </span>
            </button>
          )}

          {principales.map((filter) => (
            <FilterChip
              key={filter.id}
              icon={filter.icon}
              label={filter.label}
              color={filter.color}
              isSelected={selectedId === filter.id}
              onClick={() => handleSelect(filter.id)}
            />
          ))}

          <FilterChip
            icon={selectedInMore?.icon || LuLayoutGrid}
            label={selectedInMore?.label || "Más"}
            color={selectedInMore?.color || "#B57A86"}
            isSelected={!!selectedInMore}
            onClick={() => setShowMore(true)}
          />
        </div>
      </div>

      {showMore && (
        <MoreFilters
          experiencias={experiencias}
          servicios={servicios}
          selectedId={selectedId}
          onSelect={handleSelect}
          onClose={() => setShowMore(false)}
        />
      )}
    </>
  );
}

export default FilterBar;
