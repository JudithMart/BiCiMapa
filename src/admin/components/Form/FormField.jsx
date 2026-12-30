// src/admin/components/Form/FormField.jsx

// Título, ayuda opcional y contenido de un campo del panel
function FormField({ title, help, children }) {
  return (
    <div className="mt-5 w-full flex flex-col justify-start pl-6 px-5">
      <p className="text-texto font-semibold text-base md:text-lg lg:text-xl">
        {title}
      </p>
      {help && <p className="text-xs text-gray-600">{help}</p>}
      {children}
    </div>
  );
}

export default FormField;
