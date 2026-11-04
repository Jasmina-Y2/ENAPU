import React from 'react';
import {
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
} from '@ionic/react';
import {
  flameOutline,
  folderOutline,
  folderSharp,
  gridOutline,
  cloudDownloadOutline,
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
  isSpecial?: boolean;
}

// Accesos Rápidos estilo Unity Hub
const unityHubQuickLinks: AppPage[] = [
  {
    title: 'Get set up',
    url: '/dashboard',
    iosIcon: flameOutline,
    mdIcon: flameOutline,
    isSpecial: true,
  },
  {
    title: 'Projects',
    url: '/terminales',
    iosIcon: folderOutline,
    mdIcon: folderSharp,
  },
  {
    title: 'Templates',
    url: '/operaciones',
    iosIcon: gridOutline,
    mdIcon: gridOutline,
  },
  {
    title: 'Installs (Deno)',
    url: '/usuarios',
    iosIcon: cloudDownloadOutline,
    mdIcon: cloudDownloadOutline,
  },
];

// 1. Núcleo Operativo (SIO y Sedes)
const operacionesPages: AppPage[] = [
  {
    title: 'Dashboard Gerencial',
    url: '/dashboard',
    iosIcon: speedometerOutline,
    mdIcon: speedometerSharp,
  },
  {
    title: 'Terminales Portuarios',
    url: '/terminales',
    iosIcon: businessOutline,
    mdIcon: businessSharp,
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
    return pages.map((appPage, index) => {
      const isSelected = location.pathname === appPage.url;
      return (
        <IonMenuToggle key={index} autoHide={false}>
          <IonItem
            className={isSelected ? 'selected' : ''}
            routerLink={appPage.url}
            routerDirection="none"
            lines="none"
            detail={false}
          >
            <IonIcon
              aria-hidden="true"
              slot="start"
              ios={appPage.iosIcon}
              md={appPage.mdIcon}
              className={appPage.isSpecial ? 'unity-icon-flame' : ''}
            />
            <IonLabel>{appPage.title}</IonLabel>
          </IonItem>
        </IonMenuToggle>
      );
    });
  };

  return (
    <IonMenu contentId="main" type="overlay">
      <IonContent>
        {/* Encabezado Unity Hub Brand */}
        <div className="unity-hub-brand">
          <div className="unity-hub-logo-box">
            <span>⬡</span>
          </div>
          <div>
            <div className="unity-hub-title">Hub</div>
            <div className="unity-hub-subtitle">ENAPU S.A. • SIGEP</div>
          </div>
        </div>

        {/* Sección Principal Unity Hub */}
        <IonList id="unity-hub-quick">
          {renderNavItems(unityHubQuickLinks)}
        </IonList>

        {/* 1. Módulos Operativos */}
        <IonList id="operaciones-list">
          <IonListHeader>Operaciones Portuarias</IonListHeader>
          {renderNavItems(operacionesPages)}
        </IonList>

        {/* 2. Catálogos */}
        <IonList id="catalogos-list">
          <IonListHeader>Catálogos y Registro</IonListHeader>
          {renderNavItems(catalogosPages)}
        </IonList>

        {/* 3. Finanzas */}
        <IonList id="finanzas-list">
          <IonListHeader>Finanzas y Tarifas</IonListHeader>
          {renderNavItems(finanzasPages)}
        </IonList>

        {/* 4. Seguridad */}
        <IonList id="admin-list">
          <IonListHeader>Administración</IonListHeader>
          {renderNavItems(adminPages)}
        </IonList>
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
