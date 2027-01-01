// App.jsx
import "./App.css";

import Navbar from "./user/components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./user/pages/Profile";
import MapView from "./user/components/map/MapView";
import Coupons from "./user/pages/Coupons";
import PromotionsList from "./user/pages/PromotionsList";

import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "./context/AuthContext";
import { LoginModalContext } from "./context/loginModalContext";
import Validation from "./user/pages/Validation";
import Favorites from "./user/pages/Favorites";
import Passport from "./user/pages/Passport";
import LegalDocument from "./user/pages/LegalDocument";
import ProtectedRoute from "./user/components/ProtectedRoute";
import ActivePremiumRoute from "./user/components/ActivePremiumRoute";
import DialogHost from "./shared/components/DialogHost";
import NotFound from "./shared/components/NotFound";
import ResetPassword from "./user/pages/ResetPassword";

import AdminRoute from "./admin/routes/AdminRoute";
import AdminLayout from "./admin/components/AdminLayout";
import AdminDashboardPage from "./admin/pages/AdminDashboardPage";
import AdminUserPage from "./admin/pages/AdminUserPage";
import AdminPlacePage from "./admin/pages/AdminPlacePage";
import AdminPromotionPage from "./admin/pages/AdminPromotionPage";

import AdminBicitasRoutesPage from "./admin/pages/AdminBicitasRoutesPage";
import AdminBicitasProfilePage from "./admin/pages/AdminBicitasProfilePage";
import AdminChallengePage from "./admin/pages/AdminChallengePage";
import AdminExperiencePage from "./admin/pages/AdminExperiencePage";
import AdminPlanPage from "./admin/pages/AdminPlanPage";
import AdminPassportPage from "./admin/pages/AdminPassportPage";
import AdminFeaturesPage from "./admin/pages/AdminFeaturesPage";
import AdminLegalPage from "./admin/pages/AdminLegalPage";

function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const { refreshUser } = useAuth();
  const { loading } = useAuth();

  // Función para actualizar el estado de login tras login/registro
  const handleAuthSuccess = async () => {
    await refreshUser();

    setShowLogin(false);
    setShowRegister(false);
    return true;
  };

  // Función para mostrar el modal de login
  const handleShowLogin = () => {
    setShowLogin(true);
    setShowRegister(false);
  };

  const handleShowRegister = () => {
    setShowRegister(true);
    setShowLogin(false);
  };
  const handleCloseLogin = () => setShowLogin(false);
  const handleCloseRegister = () => setShowRegister(false);

  return (
    <BrowserRouter>
      <DialogHost />
      {loading ? (
        <ProtectedRoute />
      ) : (
        <LoginModalContext.Provider value={handleShowLogin}>
          <Navbar />
          <Routes>
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MapView
                    onLoginClick={handleShowLogin}
                    onRegisterClick={handleShowRegister}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/mapa"
              element={
                <ProtectedRoute>
                  <MapView
                    onLoginClick={handleShowLogin}
                    onRegisterClick={handleShowRegister}
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/perfil"
              element={
                <ProtectedRoute>
                  <ActivePremiumRoute>
                    <Profile />
                  </ActivePremiumRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/guardados"
              element={
                <ProtectedRoute>
                  <Favorites />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pasaporte"
              element={
                <ProtectedRoute>
                  <ActivePremiumRoute>
                    <Passport onLoginClick={handleShowLogin} />
                  </ActivePremiumRoute>
                </ProtectedRoute>
              }
            />
            {/* Dirección anterior de "Guardados" */}
            <Route
              path="/favoritos"
              element={<Navigate to="/guardados" replace />}
            />
            {/* LISTA GENERAL */}
            <Route
              path="/promociones"
              element={
                <ProtectedRoute>
                  <ActivePremiumRoute>
                    <PromotionsList />
                  </ActivePremiumRoute>
                </ProtectedRoute>
              }
            />
            {/*  DETALLE POR LUGAR (desde navbar o card) */}
            <Route
              path="/promociones/:slug"
              element={
                <ProtectedRoute>
                  <ActivePremiumRoute>
                    <Coupons />
                  </ActivePremiumRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/validacion/:promocionId"
              element={
                <ProtectedRoute>
                  <ActivePremiumRoute>
                    <Validation />
                  </ActivePremiumRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/privacidad"
              element={<LegalDocument key="privacidad" slug="privacidad" />}
            />
            <Route
              path="/terminos"
              element={<LegalDocument key="terminos" slug="terminos" />}
            />
            <Route path="*" element={<NotFound />} />
            <Route
              path="/editar-contrasena"
              element={
                <ProtectedRoute>
                  <ResetPassword />
                </ProtectedRoute>
              }
            />
            <Route
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route
                path="/bicitas_historicas_manager"
                element={<AdminDashboardPage />}
              />

              <Route
                path="/bicitas_historicas_manager/usuarios"
                element={<AdminUserPage />}
              />

              <Route
                path="/bicitas_historicas_manager/lugares"
                element={<AdminPlacePage />}
              />

              <Route
                path="/bicitas_historicas_manager/promociones"
                element={<AdminPromotionPage />}
              />
              <Route
                path="/bicitas_historicas_manager/bicitas/tarjeta"
                element={<AdminBicitasProfilePage />}
              />
              <Route
                path="/bicitas_historicas_manager/bicitas/rutas"
                element={<AdminBicitasRoutesPage />}
              />
              <Route
                path="/bicitas_historicas_manager/bicitas/retos"
                element={<AdminChallengePage />}
              />
              <Route
                path="/bicitas_historicas_manager/bicitas/experiencias"
                element={<AdminExperiencePage />}
              />
              <Route
                path="/bicitas_historicas_manager/bicitas/planes"
                element={<AdminPlanPage />}
              />
              <Route
                path="/bicitas_historicas_manager/bicitas/pasaporte"
                element={<AdminPassportPage />}
              />
               <Route
                path="/bicitas_historicas_manager/bicitas/novedades"
                element={<AdminFeaturesPage />}
              />
              <Route
                path="/bicitas_historicas_manager/bicitas/legales"
                element={<AdminLegalPage />}
              />

            </Route>

          </Routes>
        </LoginModalContext.Provider>
      )}
      {showLogin && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end justify-center">
          <div className="w-full max-w-md bg-transparent rounded-t-3xl  animate-slide-up">
            <Login
              onClose={handleCloseLogin}
              onShowRegister={handleShowRegister}
              onAuthSuccess={handleAuthSuccess}
            />
          </div>
        </div>
      )}
      {showRegister && (
        <div className="fixed  inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-transparent  rounded-xl shadow-lg  min-w-[320px] relative">
            <Register
              onClose={handleCloseRegister}
              onShowLogin={handleShowLogin}
              onAuthSuccess={handleAuthSuccess}
            />
          </div>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
