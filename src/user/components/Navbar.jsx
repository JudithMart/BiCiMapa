// src/user/components/Navbar.jsx
import { Heart, Home, LocateFixed, Ticket, User } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const MAP_PATHS = ["/", "/mapa"];

// Secciones de la barra, en orden
const tabs = [
  { id: "guardados", label: "Guardados", icon: Heart },
  { id: "cerca", label: "Cerca de ti", icon: LocateFixed },
  { id: "explorar", label: "Explorar", icon: Home },
  { id: "promociones", label: "Promociones", icon: Ticket },
  { id: "perfil", label: "Perfil", icon: User },
];

// Sección a la que pertenece la pantalla actual
const getActiveTabId = ({ pathname, state }) => {
  if (MAP_PATHS.includes(pathname)) {
    return state?.showNearby ? "cerca" : "explorar";
  }
  if (pathname.startsWith("/guardados")) return "guardados";
  if (
    pathname.startsWith("/promociones") ||
    pathname.startsWith("/validacion")
  ) {
    return "promociones";
  }
  // El pasaporte se abre desde el perfil
  if (pathname.startsWith("/perfil") || pathname === "/pasaporte") {
    return "perfil";
  }

  return null;
};

// Ocupa el lugar de la sección activa y se desliza al cambiar de sección
function ActiveSlot({ index, children }) {
  return (
    <div className="absolute inset-y-0 inset-x-2">
      <div
        className="relative w-1/5 h-full transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `translateX(${index * 100}%)` }}
      >
        {children}
      </div>
    </div>
  );
}

// Fondo de la barra con una curva recortada alrededor del círculo
function NotchedBackground({ index }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl">
      <ActiveSlot index={index}>
        <svg
          viewBox="0 0 84 64"
          className="absolute left-1/2 -translate-x-1/2 w-[84px] h-16 max-w-none fill-[#AC687D]"
          aria-hidden="true"
        >
          <path d="M0 0H5A8 8 0 0 1 13 8A29 29 0 0 0 71 8A8 8 0 0 1 79 0H84V64H0Z" />
        </svg>
        {/* El resto de la barra, a cada lado de la curva */}
        <div className="absolute inset-y-0 right-[calc(50%+41px)] w-[400px] bg-[#AC687D]" />
        <div className="absolute inset-y-0 left-[calc(50%+41px)] w-[400px] bg-[#AC687D]" />
      </ActiveSlot>
    </div>
  );
}

// Barra inferior de la app. El círculo marca la sección activa. El administrador usa su propio panel
function Navbar({ onPerfilClick }) {
  const { userAuth, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname } = location;

  if (isAdmin) return null;

  const activeTabId = getActiveTabId(location);
  // -1 en las pantallas que no son de una sección, como los avisos legales
  const activeIndex = tabs.findIndex(({ id }) => id === activeTabId);

  const handleTabClick = {
    guardados: () => navigate("/guardados"),
    // La lista se abre sobre el mapa, también desde otra pantalla
    cerca: () =>
      navigate(MAP_PATHS.includes(pathname) ? pathname : "/mapa", {
        state: { showNearby: true },
      }),
    explorar: () => navigate(pathname === "/" ? "/mapa?goto=allende" : "/"),
    promociones: () => navigate("/promociones"),
    perfil: () => (userAuth ? navigate("/perfil") : onPerfilClick()),
  };

  return (
    <nav className="fixed bottom-4 left-0 right-0 px-2 min-[360px]:px-4 min-[430px]:px-0 flex justify-center z-50">
      <div className="relative w-full max-w-[400px] h-16 drop-shadow-lg">
        {activeIndex === -1 ? (
          <div className="absolute inset-0 rounded-2xl bg-[#AC687D]" />
        ) : (
          <>
            <NotchedBackground index={activeIndex} />
            <ActiveSlot index={activeIndex}>
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-[#AC687D]" />
            </ActiveSlot>
          </>
        )}

        <div className="relative grid grid-cols-5 h-full px-2">
          {tabs.map(({ id, label, icon }) => {
            const Icon = icon;
            const isActive = id === activeTabId;

            return (
              <button
                key={id}
                type="button"
                onClick={handleTabClick[id]}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center min-w-0 pt-[13px] text-white text-[10px] min-[360px]:text-[11px] min-[400px]:text-xs rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isActive ? "font-bold" : ""
                }`}
              >
                {/* El ícono activo sube al círculo */}
                <Icon
                  className={`w-[22px] h-[22px] shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                    isActive ? "-translate-y-4" : ""
                  }`}
                />
                <span className="mt-auto mb-2 leading-4 whitespace-nowrap">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
