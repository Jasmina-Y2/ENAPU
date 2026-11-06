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
  logOutOutline,
} from 'ionicons/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Menu.css';

interface MenuItem {
  id: number;
  title: string;
  url: string;
  icon: string;
}

// Catálogo maestro de módulos del sistema SIGEP-ENAPU
const allMenuItems: MenuItem[] = [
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
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, hasAccessToRoute } = useAuth();

  // Filtrado de módulos según el rol en PostgreSQL
  const visibleMenuItems = allMenuItems.filter((item) => hasAccessToRoute(item.url));

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Si no está autenticado o está en la pantalla de login, no mostrar contenido del menú
  if (!isAuthenticated || location.pathname === '/login') {
    return null;
  }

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

        {/* Tarjeta de Perfil del Usuario Autenticado con Rol de Postgres */}
        {user && (
          <div
            style={{
              padding: '12px 14px',
              margin: '0 12px 14px 12px',
              background: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  background: '#0c66e4',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  flexShrink: 0,
                }}
              >
                {user.nombres_apellidos.charAt(0)}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div
                  style={{
                    fontSize: '0.84rem',
                    fontWeight: 700,
                    color: '#0f172a',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                  }}
                  title={user.nombres_apellidos}
                >
                  {user.nombres_apellidos}
                </div>
                <div style={{ fontSize: '0.74rem', color: '#0c66e4', fontWeight: 600 }}>
                  {user.rol}
                </div>
              </div>
            </div>
            {user.terminal_nombre && (
              <div
                style={{
                  marginTop: '8px',
                  fontSize: '0.72rem',
                  color: '#64748b',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <IonIcon icon={businessOutline} />
                {user.terminal_nombre}
              </div>
            )}
          </div>
        )}

        {/* LISTA DE MÓDULOS PERMITIDOS SEGÚN EL ROL DE POSTGRES */}
        <div className="min-menu-container">
          <div className="min-menu-caption">
            MÓDULOS HABILITADOS ({visibleMenuItems.length} DE {allMenuItems.length})
          </div>
          <IonList className="min-nav-list">
            {visibleMenuItems.map((item) => {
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

        {/* Footer Minimalista con Cierre de Sesión */}
        <div className="min-sidebar-footer">
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '9px 14px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              color: '#ef4444',
              fontWeight: 600,
              fontSize: '0.84rem',
              cursor: 'pointer',
              marginBottom: '10px',
            }}
          >
            <IonIcon icon={logOutOutline} style={{ fontSize: '16px' }} />
            Cerrar Sesión
          </button>

          <div className="min-footer-status">
            <IonIcon icon={checkmarkCircleOutline} style={{ color: '#10b981', fontSize: '14px', marginRight: '4px' }} />
            Rol: {user?.rol || 'Sesión Segura'}
          </div>
        </div>
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
