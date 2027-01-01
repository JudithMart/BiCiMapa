// src/user/components/map/VisitMethods.jsx
import { LuChevronRight, LuMessageCircleQuestion, LuTicket } from "react-icons/lu";
import { TbLock } from "react-icons/tb";

// Una forma de registrar la visita
function MethodButton({ icon, title, detail, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center gap-3 w-full min-h-11 px-4 py-2.5 rounded-xl bg-white border border-[#F6B4B7] text-left disabled:opacity-60"
    >
      <span className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-secundary text-primary text-lg">
        {icon}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-medium text-texto">{title}</span>
        <span className="block text-xs text-gray-500 leading-snug">
          {detail}
        </span>
      </span>
      {!disabled && <LuChevronRight className="shrink-0 text-gray-400" />}
    </button>
  );
}

// Elige cómo registrar la visita cuando el lugar tiene promoción y pregunta
function VisitMethods({ esPremium, onRedeem, onAnswer }) {
  return (
    <div className="px-5 pb-4">
      <p className="text-texto text-base leading-snug">
        ¿Cómo quieres registrar tu visita?
      </p>

      <div className="flex flex-col gap-2 mt-3">
        <MethodButton
          icon={esPremium ? <LuTicket /> : <TbLock />}
          title="Canjear promoción"
          detail={
            esPremium
              ? "Escanea el código QR del lugar"
              : "Solo con Premium. Actívalo en BiCitas"
          }
          disabled={!esPremium}
          onClick={onRedeem}
        />
        <MethodButton
          icon={<LuMessageCircleQuestion />}
          title="Responder la pregunta"
          detail={
            esPremium
              ? "Después también puedes canjear tu promoción"
              : "Busca la respuesta en el lugar"
          }
          onClick={onAnswer}
        />
      </div>

      <p className="mt-3 text-xs text-gray-500">
        Con cualquiera de las dos cuenta una visita.
      </p>
    </div>
  );
}

export default VisitMethods;
