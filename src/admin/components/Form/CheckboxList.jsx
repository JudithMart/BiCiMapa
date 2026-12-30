// src/admin/components/Form/CheckboxList.jsx

// Lista de opciones para elegir varias.
// options: [{ id, label, detail }], selectedIds: ids elegidos.
// detail: contenido opcional a la derecha, fuera de la casilla
function CheckboxList({ options, selectedIds, onChange }) {
  const toggleOption = (id) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((item) => item !== id)
        : [...selectedIds, id],
    );
  };

  return (
    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto">
      {options.map(({ id, label, detail }) => (
        <div
          key={id}
          className="flex items-center gap-2 text-sm bg-gray-200 rounded-lg pr-2"
        >
          <label className="flex items-center gap-2 flex-1 min-w-0 p-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedIds.includes(id)}
              onChange={() => toggleOption(id)}
              className="shrink-0"
            />
            <span className="min-w-0 break-words">{label}</span>
          </label>
          {detail}
        </div>
      ))}
    </div>
  );
}

export default CheckboxList;
