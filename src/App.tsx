import { IonApp, IonRouterOutlet, IonSplitPane, setupIonicReact } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Navigate, Route } from 'react-router-dom';

import Menu from './components/Menu';

// Importación de las páginas creadas para el sistema SIGEP-ENAPU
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

/**
 * Ionic Dark Mode
 */
import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';

// Configuración global de Ionic en modo iOS
setupIonicReact({
  mode: "ios",
});

const App: React.FC = () => {
  return (
    <IonApp>
      <IonReactRouter>
        <IonSplitPane contentId="main">
          <Menu />
          <IonRouterOutlet id="main">
            {/* Redirección inicial */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            {/* Rutas Principales del Sistema */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/terminales" element={<Terminales />} />
            <Route path="/operaciones" element={<Operaciones />} />
            <Route path="/naves" element={<Naves />} />
            <Route path="/clientes" element={<Clientes />} />
            <Route path="/estado_operacion" element={<EstadosOperacion />} />
            <Route path="/tipo_carga" element={<TiposCarga />} />
            <Route path="/servicios" element={<Servicios />} />
            <Route path="/facturas" element={<Facturas />} />
            <Route path="/detalle_factura" element={<DetalleFacturas />} />
            <Route path="/usuarios" element={<Usuarios />} />
          </IonRouterOutlet>
        </IonSplitPane>
      </IonReactRouter>
    </IonApp>
  );
};

export default App;
