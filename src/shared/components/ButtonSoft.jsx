import React from "react";

// Botón secundario en rosa claro, para acompañar a ButtonPink
function ButtonSoft({ texto, onClick, px, disabled = false }) {
  return (
    <div>
      <button
        onClick={onClick}
        disabled={disabled}
        className={`mt-10 w-full shadow-md font-playfair font-medium py-2 ${px} rounded-lg transition-colors duration-300
          bg-secundary text-primary border border-[#F6B4B7]
          ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-[#F6D6D6]"}`}
      >
        {texto}
      </button>
    </div>
  );
}

export default ButtonSoft;
