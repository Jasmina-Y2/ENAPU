import {
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonNote,
  IonButton,
} from '@ionic/react';
import {
  speedometerOutline,
  speedometerSharp,
  boatOutline,
  boatSharp,
  navigateOutline,
  navigateSharp,
  businessOutline,
  businessSharp,
  peopleOutline,
  peopleSharp,
  cubeOutline,
  cubeSharp,
  listOutline,
  listSharp,
  pricetagsOutline,
  pricetagsSharp,
  receiptOutline,
  receiptSharp,
  documentTextOutline,
  documentTextSharp,
  personCircleOutline,
  personCircleSharp,
} from 'ionicons/icons';
import { useLocation } from 'react-router-dom';
import './Menu.css';

interface AppPage {
  url: string;
  iosIcon: string;
  mdIcon: string;
  title: string;
}

// 1. Núcleo Operativo (SIO y Sedes)
const operacionesPages: AppPage[] = [
  {
    title: 'Dashboard Gerencial',
    url: '/dashboard',
    iosIcon: speedometerOutline,
    mdIcon: speedometerSharp,
  },
  {
    title: 'Operaciones Portuarias',
    url: '/operaciones',
    iosIcon: boatOutline,
    mdIcon: boatSharp,
  },
  {
    title: 'Control de Naves',
    url: '/naves',
    iosIcon: navigateOutline,
    mdIcon: navigateSharp,
  },
  {
    title: 'Terminales Portuarios',
    url: '/terminales',
    iosIcon: businessOutline,
    mdIcon: businessSharp,
  },
];

// 2. Catálogos y Logística
const catalogosPages: AppPage[] = [
  {
    title: 'Clientes y Navieras',
    url: '/clientes',
    iosIcon: peopleOutline,
    mdIcon: peopleSharp,
  },
  {
    title: 'Tipos de Carga',
    url: '/tipo_carga',
    iosIcon: cubeOutline,
    mdIcon: cubeSharp,
  },
  {
    title: 'Estados de Operación',
    url: '/estado_operacion',
    iosIcon: listOutline,
    mdIcon: listSharp,
  },
];

// 3. Finanzas y Tarifas (SIA)
const finanzasPages: AppPage[] = [
  {
    title: 'Servicios y Tarifas',
    url: '/servicios',
    iosIcon: pricetagsOutline,
    mdIcon: pricetagsSharp,
  },
  {
    title: 'Facturación',
    url: '/facturas',
    iosIcon: receiptOutline,
    mdIcon: receiptSharp,
  },
  {
    title: 'Detalle de Facturas',
    url: '/detalle_factura',
    iosIcon: documentTextOutline,
    mdIcon: documentTextSharp,
  },
];

// 4. Seguridad y Administración
const adminPages: AppPage[] = [
  {
    title: 'Usuarios y Roles',
    url: '/usuarios',
    iosIcon: personCircleOutline,
    mdIcon: personCircleSharp,
  },
];

const Menu: React.FC = () => {
  const location = useLocation();

  const renderNavItems = (pages: AppPage[]) => {
    return pages.map((appPage, index) => (
      <IonMenuToggle key={index} autoHide={false}>
        <IonItem
          className={location.pathname === appPage.url ? 'selected' : ''}
          routerLink={appPage.url}
          routerDirection="none"
          lines="none"
          detail={false}
        >
          <IonIcon aria-hidden="true" slot="start" ios={appPage.iosIcon} md={appPage.mdIcon} />
          <IonLabel>{appPage.title}</IonLabel>
        </IonItem>
      </IonMenuToggle>
    ));
  };

  return (
    <IonMenu contentId="main" type="overlay">
      <IonContent>
        {/* Cabecera del Menú */}
        <div style={{ padding: '20px 16px 10px 16px', borderBottom: '1px solid #e0e0e0' }}>
          <IonListHeader style={{ padding: 0, fontSize: '1.2rem', fontWeight: 'bold', color: '#0a3d62' }}>
            SIGEP - ENAPU
          </IonListHeader>
          <IonNote style={{ fontSize: '0.82rem', color: '#666' }}>
            Empresa Nacional de Puertos S.A.
          </IonNote>
        </div>

        {/* 1. Módulos Operativos */}
        <IonList id="operaciones-list">
          <IonListHeader style={{ fontSize: '0.85rem', color: '#888', textTransform: 'uppercase' }}>
            Operaciones Portuarias
          </IonListHeader>
          {renderNavItems(operacionesPages)}
        </IonList>

        {/* 2. Catálogos */}
        <IonList id="catalogos-list">
          <IonListHeader style={{ fontSize: '0.85rem', color: '#888', textTransform: 'uppercase' }}>
            Catálogos y Registro
          </IonListHeader>
          {renderNavItems(catalogosPages)}
        </IonList>

        {/* 3. Finanzas */}
        <IonList id="finanzas-list">
          <IonListHeader style={{ fontSize: '0.85rem', color: '#888', textTransform: 'uppercase' }}>
            Finanzas y Facturación
          </IonListHeader>
          {renderNavItems(finanzasPages)}
        </IonList>

        {/* 4. Seguridad */}
        <IonList id="admin-list">
          <IonListHeader style={{ fontSize: '0.85rem', color: '#888', textTransform: 'uppercase' }}>
            Administración
          </IonListHeader>
          {renderNavItems(adminPages)}
        </IonList>
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
