// src/user/components/PassportC.jsx
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import OtherPassport from "./passport/OtherPassport";
import PassportAchievement from "./passport/PassportAchievement";
import PassportCollection from "./passport/PassportCollection";
import PassportCover from "./passport/PassportCover";
import PassportRewards from "./passport/PassportRewards";
import ScreenHeader from "./ScreenHeader";

// Parte del pasaporte con su título
function PassportSection({ title, children }) {
  return (
    <section className="mt-6">
      <h2 className="px-1 mb-2 text-base font-semibold text-texto">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

// Pantalla del pasaporte: el que está abierto y los demás para cambiar
function PassportC({
  passports,
  isLoading,
  hasError,
  isLoggedIn,
  esPremium,
  onLoginClick,
}) {
  const navigate = useNavigate();
  const contentRef = useRef(null);
  const [openId, setOpenId] = useState(null);

  const pasaporte = passports.find(({ id }) => id === openId) ?? passports[0];
  const otros = passports.filter(({ id }) => id !== pasaporte?.id);

  const handleOpenPassport = (id) => {
    setOpenId(id);
    contentRef.current?.scrollTo({ top: 0 });
  };

  return (
    <div
      className="flex flex-col w-full h-dvh bg-cover bg-center overflow-hidden"
      style={{ backgroundImage: "url('/Fondos/FondoCafe.png')" }}
    >
      <ScreenHeader
        title={
          <>
            Tu <span className="font-light text-primary">pasaporte</span>
          </>
        }
      />

      <div
        ref={contentRef}
        className="flex-1 min-h-0 px-3 pt-4 pb-28 overflow-y-auto scrollbar-hide"
      >
        <div className="w-full max-w-xl mx-auto">
          {isLoading && (
            <p className="mt-6 text-center text-sm text-gray-500">
              Cargando tu pasaporte...
            </p>
          )}

          {hasError && (
            <p role="alert" className="mt-6 text-center text-sm text-red-500">
              No pudimos cargar tu pasaporte. Intenta más tarde.
            </p>
          )}

          {!isLoading && !hasError && !pasaporte && (
            <p className="mt-6 text-center text-sm text-gray-500">
              Por ahora no hay pasaportes. Vuelve pronto.
            </p>
          )}

          {pasaporte && (
            <>
              <PassportCover pasaporte={pasaporte} />

              {!isLoggedIn && (
                <button
                  type="button"
                  onClick={onLoginClick}
                  className="w-full min-h-11 mt-3 px-4 py-2 rounded-xl shadow-md bg-primary text-white text-sm font-medium"
                >
                  Inicia sesión para juntar sellos
                </button>
              )}

              {pasaporte.recompensas.length > 0 && (
                <PassportSection title="Mis recompensas">
                  <PassportRewards
                    recompensas={pasaporte.recompensas}
                    esPremium={esPremium}
                  />
                </PassportSection>
              )}

              <PassportSection title="Colecciones">
                {pasaporte.colecciones.map((coleccion) => (
                  <PassportCollection
                    key={coleccion.id}
                    coleccion={coleccion}
                    esPremium={esPremium}
                    onOpenPlace={({ slug }) => navigate(`/mapa?place=${slug}`)}
                  />
                ))}
              </PassportSection>

              {pasaporte.logros.length > 0 && (
                <PassportSection title="Logros">
                  {pasaporte.logros.map((logro) => (
                    <PassportAchievement
                      key={logro.id}
                      logro={logro}
                      esPremium={esPremium}
                    />
                  ))}
                </PassportSection>
              )}

              {otros.length > 0 && (
                <PassportSection title="Otros pasaportes">
                  {otros.map((otro) => (
                    <OtherPassport
                      key={otro.id}
                      pasaporte={otro}
                      onOpen={() => handleOpenPassport(otro.id)}
                    />
                  ))}
                </PassportSection>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default PassportC;
