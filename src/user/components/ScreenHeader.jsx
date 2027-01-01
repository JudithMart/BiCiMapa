// src/user/components/ScreenHeader.jsx

// Encabezado de las pantallas de la app: ilustración, título y una segunda
// línea opcional en rosa. children: contenido extra, como el botón de salir
function ScreenHeader({ title, highlight, children }) {
  return (
    <header className="relative shrink-0 flex items-center w-full mt-1 py-8 pr-4 bg-[#ffffff]/75 rounded-b-2xl shadow-lg">
      <img
        src="/Avatar/Avatar.png"
        alt=""
        className="w-40 h-[85px] shrink-0 max-[359px]:-ml-5"
      />
      <h1 className="-ml-5 min-w-0 flex-1 text-2xl font-bold tracking-wider max-[359px]:tracking-normal text-texto break-words">
        {title}
        {highlight && (
          <span className="block font-light text-primary">{highlight}</span>
        )}
      </h1>
      {children}
    </header>
  );
}

export default ScreenHeader;
