import React from 'react';
import {
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
} from '@ionic/react';
import {
  speedometerOutline,
  businessOutline,
  boatOutline,
  navigateOutline,
  peopleOutline,
  cubeOutline,
  listOutline,
  pricetagsOutline,
  receiptOutline,
  documentTextOutline,
  personCircleOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';
import { useLocation } from 'react-router-dom';
import './Menu.css';

interface MenuItem {
  id: number;
  title: string;
  url: string;
  icon: string;
}

// EXACTAMENTE LOS 11 MENÚS DEL SISTEMA SIGEP-ENAPU
const menuItems: MenuItem[] = [
  { id: 1, title: 'Dashboard Gerencial', url: '/dashboard', icon: speedometerOutline },
  { id: 2, title: 'Terminales Portuarios', url: '/terminales', icon: businessOutline },
  { id: 3, title: 'Operaciones Portuarias', url: '/operaciones', icon: boatOutline },
  { id: 4, title: 'Control de Naves', url: '/naves', icon: navigateOutline },
  { id: 5, title: 'Clientes y Navieras', url: '/clientes', icon: peopleOutline },
  { id: 6, title: 'Tipos de Carga', url: '/tipo_carga', icon: cubeOutline },
  { id: 7, title: 'Estados de Operación', url: '/estado_operacion', icon: listOutline },
  { id: 8, title: 'Servicios y Tarifas', url: '/servicios', icon: pricetagsOutline },
  { id: 9, title: 'Facturación', url: '/facturas', icon: receiptOutline },
  { id: 10, title: 'Detalle de Facturas', url: '/detalle_factura', icon: documentTextOutline },
  { id: 11, title: 'Usuarios y Roles', url: '/usuarios', icon: personCircleOutline },
];

const Menu: React.FC = () => {
  const location = useLocation();

  return (
    <IonMenu contentId="main" type="overlay">
      <IonContent>
        {/* Encabezado Minimalista de la Barra Lateral */}
        <div className="min-sidebar-header">
          <div className="min-brand-avatar">
            <IonIcon icon={boatOutline} style={{ fontSize: '20px' }} />
          </div>
          <div className="min-brand-info">
            <h2 className="min-brand-title">SIGEP - ENAPU</h2>
            <p className="min-brand-subtitle">Empresa Nacional de Puertos S.A.</p>
          </div>
        </div>

        {/* LISTA CON EXACTAMENTE LOS 11 MENÚS */}
        <div className="min-menu-container">
          <div className="min-menu-caption">MODULOS DEL SISTEMA ({menuItems.length})</div>
          <IonList className="min-nav-list">
            {menuItems.map((item) => {
              const isSelected = location.pathname === item.url;
              return (
                <IonMenuToggle key={item.id} autoHide={false}>
                  <IonItem
                    className={`min-nav-item ${isSelected ? 'selected' : ''}`}
                    routerLink={item.url}
                    routerDirection="none"
                    lines="none"
                    detail={false}
                  >
                    <IonIcon aria-hidden="true" slot="start" icon={item.icon} className="min-nav-icon" />
                    <IonLabel className="min-nav-label">{item.title}</IonLabel>
                  </IonItem>
                </IonMenuToggle>
              );
            })}
          </IonList>
        </div>

        {/* Footer Minimalista con IonIcon */}
        <div className="min-sidebar-footer">
          <div className="min-footer-status">
            <IonIcon icon={checkmarkCircleOutline} style={{ color: '#10b981', fontSize: '14px', marginRight: '4px' }} />
            SIGEP ENAPU - Sistema Operativo
          </div>
        </div>
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
