// src/user/components/map/VisitQuestion.jsx
import { useState } from "react";

// Pregunta del lugar con sus opciones
function VisitQuestion({ pregunta, opciones, isSending, onChange, onSubmit }) {
  const [answer, setAnswer] = useState("");

  return (
    <>
      <fieldset disabled={isSending}>
        <legend className="text-texto text-base leading-snug">{pregunta}</legend>

        <div className="flex flex-col gap-2 mt-3">
          {opciones.map((opcion) => (
            <label
              key={opcion}
              className={`flex items-center gap-3 min-h-11 px-4 py-2 rounded-xl border text-sm cursor-pointer ${
                answer === opcion
                  ? "bg-secundary border-primary text-primary font-medium"
                  : "bg-white border-[#F6B4B7] text-gray-600"
              }`}
            >
              <input
                type="radio"
                name="respuesta"
                value={opcion}
                checked={answer === opcion}
                onChange={() => {
                  setAnswer(opcion);
                  onChange();
                }}
                className="accent-primary shrink-0"
              />
              {opcion}
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={() => onSubmit(answer)}
        disabled={!answer || isSending}
        className="w-full min-h-11 mt-4 px-4 py-2 rounded-xl shadow-md bg-primary text-white text-sm font-medium disabled:opacity-60"
      >
        {isSending ? "Revisando tu ubicación..." : "Registrar mi visita"}
      </button>
    </>
  );
}

export default VisitQuestion;
