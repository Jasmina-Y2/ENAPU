import React from 'react';
import { IonApp, IonRouterOutlet, IonSplitPane, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Navigate, Route } from 'react-router-dom';

import Menu from './components/Menu';
import { AuthProvider, ENAPU_SIDEBAR_MENUS, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FleetProvider } from './context/FleetContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';

// Importación de las páginas creadas para el sistema SIGEP-ENAPU
import Login from './pages/Login';
import Registro from './pages/Registro';
import Dashboard from './pages/Dashboard';
import Terminales from './pages/Terminales';
import Operaciones from './pages/Operaciones';
import Clientes from './pages/Clientes';
import EstadosOperacion from './pages/EstadosOperacion';
import TiposCarga from './pages/TiposCarga';
import Servicios from './pages/Servicios';
import Facturas from './pages/Facturas';
import DetalleFacturas from './pages/DetalleFacturas';
import Usuarios from './pages/Usuarios';
import Perfil from './pages/Perfil';
import DocumentoFlota from './pages/DocumentoFlota';
import QrFlota from './pages/QrFlota';
import ValidacionEmpresa from './pages/ValidacionEmpresa';
import Tienda from './pages/Tienda';
import Carrito from './pages/Carrito';
import MisPedidos from './pages/MisPedidos';
import SolicitudesFlota from './pages/SolicitudesFlota';
import MisFlotas from './pages/MisFlotas';
import IaAsistente from './pages/IaAsistente';
import Configuracion from './pages/Configuracion';
import RutasFlotas from './pages/RutasFlotas';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/* Theme variables: Postman White & Blue + Dark Mode */
import './theme/variables.css';
import './theme/dark-theme.css';

// Configuración global de Ionic en modo iOS
setupIonicReact({
  mode: "ios",
});

interface ProtectedRouteProps {
  children: React.ReactElement;
  path: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, path }) => {
  const { isAuthenticated, hasAccessToRoute, homeRoute } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!hasAccessToRoute(path)) {
    const firstAllowed =
      hasAccessToRoute(homeRoute)
        ? homeRoute
        : ENAPU_SIDEBAR_MENUS.find((m) => hasAccessToRoute(m.ruta))?.ruta || '/perfil';
    if (firstAllowed === path) {
      return children;
    }
    return <Navigate to={firstAllowed} replace />;
  }

  return children;
};

const AppContent: React.FC = () => {
  const { isAuthenticated, homeRoute } = useAuth();

  return (
    <IonSplitPane contentId="main" when={isAuthenticated ? 'lg' : false}>
      <Menu />
      <IonRouterOutlet id="main">
        {/* Ruta de Login y Registro público */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to={homeRoute} replace /> : <Login />}
        />
        <Route
          path="/registro"
          element={isAuthenticated ? <Navigate to={homeRoute} replace /> : <Registro />}
        />

        {/* Redirección raíz */}
        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? homeRoute : '/login'} replace />}
        />

        {/* Rutas Principales protegidas por Rol de Postgres */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute path="/dashboard">
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/terminales"
          element={
            <ProtectedRoute path="/terminales">
              <Terminales />
            </ProtectedRoute>
          }
        />
        <Route
          path="/operaciones"
          element={
            <ProtectedRoute path="/operaciones">
              <Operaciones />
            </ProtectedRoute>
          }
        />
        <Route
          path="/naves"
          element={<Navigate to="/clientes" replace />}
        />
        <Route
          path="/solicitudes-flota"
          element={
            <ProtectedRoute path="/solicitudes-flota">
              <SolicitudesFlota />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mis-flotas"
          element={
            <ProtectedRoute path="/mis-flotas">
              <MisFlotas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clientes"
          element={
            <ProtectedRoute path="/clientes">
              <Clientes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/estado_operacion"
          element={
            <ProtectedRoute path="/estado_operacion">
              <EstadosOperacion />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tipo_carga"
          element={
            <ProtectedRoute path="/tipo_carga">
              <TiposCarga />
            </ProtectedRoute>
          }
        />
        <Route
          path="/servicios"
          element={
            <ProtectedRoute path="/servicios">
              <Servicios />
            </ProtectedRoute>
          }
        />
        <Route
          path="/facturas"
          element={
            <ProtectedRoute path="/facturas">
              <Facturas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/detalle_factura"
          element={
            <ProtectedRoute path="/detalle_factura">
              <DetalleFacturas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/usuarios"
          element={
            <ProtectedRoute path="/usuarios">
              <Usuarios />
            </ProtectedRoute>
          }
        />
        <Route
          path="/perfil"
          element={
            <ProtectedRoute path="/perfil">
              <Perfil />
            </ProtectedRoute>
          }
        />
        <Route
          path="/documento-flota"
          element={
            <ProtectedRoute path="/documento-flota">
              <DocumentoFlota />
            </ProtectedRoute>
          }
        />
        <Route
          path="/qr-flota"
          element={
            <ProtectedRoute path="/qr-flota">
              <QrFlota />
            </ProtectedRoute>
          }
        />
        <Route
          path="/validacion-empresa"
          element={
            <ProtectedRoute path="/validacion-empresa">
              <ValidacionEmpresa />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tienda"
          element={
            <ProtectedRoute path="/tienda">
              <Tienda />
            </ProtectedRoute>
          }
        />
        <Route
          path="/carrito"
          element={
            <ProtectedRoute path="/carrito">
              <Carrito />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pedidos"
          element={
            <ProtectedRoute path="/pedidos">
              <MisPedidos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ia"
          element={
            <ProtectedRoute path="/ia">
              <IaAsistente />
            </ProtectedRoute>
          }
        />
        <Route
          path="/configuracion"
          element={
            <ProtectedRoute path="/configuracion">
              <Configuracion />
            </ProtectedRoute>
          }
        />
        <Route
          path="/rutas-flotas"
          element={
            <ProtectedRoute path="/rutas-flotas">
              <RutasFlotas />
            </ProtectedRoute>
          }
        />

        {/* Captura de rutas no coincidentes */}
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? homeRoute : '/login'} replace />}
        />
      </IonRouterOutlet>
    </IonSplitPane>
  );
};

const App: React.FC = () => {
  return (
    <IonApp>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <FleetProvider>
              <CartProvider>
                <IonReactRouter>
                  <AppContent />
                </IonReactRouter>
              </CartProvider>
            </FleetProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </IonApp>
  );
};

export default App;
