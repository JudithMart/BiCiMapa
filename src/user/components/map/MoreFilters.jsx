// src/user/components/map/MoreFilters.jsx
import { TbLock } from "react-icons/tb";
import SheetOverlay from "./SheetOverlay";

// Grupo de filtros con su título. Una experiencia con candado solo se puede
// tocar si tiene ruta, para mostrar cómo conseguirla
function FilterGroup({ title, filters, selectedId, onSelect }) {
  if (filters.length === 0) return null;

  return (
    <section className="px-5 pb-5">
      <h3 className="text-texto font-semibold text-base">{title}</h3>

      <div className="grid grid-cols-2 gap-2 mt-2">
        {filters.map(({ id, label, nombre, icon, color, isLocked, ruta }) => {
          const Icon = isLocked ? TbLock : icon;
          const isSelected = id === selectedId;

          return (
            <button
              key={id}
              onClick={() => onSelect(id)}
              disabled={isLocked && !ruta}
              aria-pressed={isSelected}
              className={`flex items-center gap-2 px-3 py-3 rounded-xl text-left text-sm ${
                isLocked ? "opacity-60" : ""
              } ${isLocked && !ruta ? "cursor-not-allowed" : ""}`}
              style={{
                backgroundColor: isSelected ? color : `${color}20`,
                color: isSelected ? "#fff" : "#555",
              }}
            >
              <Icon className="text-lg shrink-0" />
              <span>
                {nombre || label}
                {isLocked && <span className="block text-xs">Premium</span>}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// Lista de "Más": las otras experiencias y los servicios
function MoreFilters({
  experiencias,
  servicios,
  selectedId,
  onSelect,
  onClose,
}) {
  return (
    <SheetOverlay title="Más para explorar" onClose={onClose}>
      <FilterGroup
        title="Experiencias"
        filters={experiencias}
        selectedId={selectedId}
        onSelect={onSelect}
      />
      <FilterGroup
        title="Servicios"
        filters={servicios}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    </SheetOverlay>
  );
}

export default MoreFilters;
