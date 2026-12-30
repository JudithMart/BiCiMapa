// src/admin/components/Form/CheckboxList.jsx

// Lista de opciones para elegir varias.
// options: [{ id, label }], selectedIds: ids elegidos
function CheckboxList({ options, selectedIds, onChange }) {
  const toggleOption = (id) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((item) => item !== id)
        : [...selectedIds, id],
    );
  };

  return (
    <div className="mt-2 grid grid-cols-2 gap-2 max-h-52 overflow-y-auto">
      {options.map(({ id, label }) => (
        <label
          key={id}
          className="flex items-center gap-2 text-sm bg-gray-200 rounded-lg p-2 cursor-pointer"
        >
          <input
            type="checkbox"
            checked={selectedIds.includes(id)}
            onChange={() => toggleOption(id)}
          />
          {label}
        </label>
      ))}
    </div>
  );
}

export default CheckboxList;
