import { IonApp, IonRouterOutlet, IonSplitPane, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Navigate, Route } from 'react-router-dom';

import Menu from './components/Menu';
import { AuthProvider, useAuth } from './context/AuthContext';

// Importación de las páginas creadas para el sistema SIGEP-ENAPU
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Terminales from './pages/Terminales';
import Operaciones from './pages/Operaciones';
import Naves from './pages/Naves';
import Clientes from './pages/Clientes';
import EstadosOperacion from './pages/EstadosOperacion';
import TiposCarga from './pages/TiposCarga';
import Servicios from './pages/Servicios';
import Facturas from './pages/Facturas';
import DetalleFacturas from './pages/DetalleFacturas';
import Usuarios from './pages/Usuarios';
import Perfil from './pages/Perfil';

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

/* Theme variables: Postman White & Blue */
import './theme/variables.css';

// Configuración global de Ionic en modo iOS
setupIonicReact({
  mode: "ios",
});

interface ProtectedRouteProps {
  children: React.ReactElement;
  path: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, path }) => {
  const { isAuthenticated, hasAccessToRoute } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!hasAccessToRoute(path)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <IonSplitPane contentId="main" when={isAuthenticated ? 'lg' : false}>
      <Menu />
      <IonRouterOutlet id="main">
        {/* Ruta de Login: si ya está autenticado redirige automáticamente a /dashboard */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />}
        />

        {/* Redirección raíz */}
        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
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
          element={
            <ProtectedRoute path="/naves">
              <Naves />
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

        {/* Captura de rutas no coincidentes */}
        <Route
          path="*"
          element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />}
        />
      </IonRouterOutlet>
    </IonSplitPane>
  );
};

const App: React.FC = () => {
  return (
    <IonApp>
      <AuthProvider>
        <IonReactRouter>
          <AppContent />
        </IonReactRouter>
      </AuthProvider>
    </IonApp>
  );
};

export default App;
