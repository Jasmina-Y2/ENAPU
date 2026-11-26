import React, { useState } from 'react';
import {
  IonContent,
  IonIcon,
  IonMenu,
  IonMenuToggle,
} from '@ionic/react';
import {
  homeOutline,
  boatOutline,
  receiptOutline,
  businessOutline,
  navigateOutline,
  peopleOutline,
  cubeOutline,
  listOutline,
  pricetagsOutline,
  documentTextOutline,
  personCircleOutline,
  searchOutline,
  chevronForwardOutline,
  chevronDownOutline,
  swapVerticalOutline,
  logOutOutline,
  pulseOutline,
  shieldCheckmarkOutline,
  settingsOutline,
} from 'ionicons/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Menu.css';

interface SubMenuItem {
  title: string;
  url: string;
  icon?: string;
  badge?: string;
}

const Menu: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, hasAccessToRoute } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [expandOperaciones, setExpandOperaciones] = useState(true);
  const [expandFinanzas, setExpandFinanzas] = useState(true);
  const [expandSeguridad, setExpandSeguridad] = useState(true);
  const [expandConfiguracion, setExpandConfiguracion] = useState(true);

  const isHidden = !isAuthenticated || location.pathname === '/login';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Módulos organizados por áreas funcionales
  const operacionesItems: SubMenuItem[] = [
    { title: 'Operaciones Portuarias', url: '/operaciones' },
  ].filter((i) => hasAccessToRoute(i.url));

  const configuracionItems: SubMenuItem[] = [
    { title: 'Tipos de Carga', url: '/tipo_carga' },
    { title: 'Estados de Operación', url: '/estado_operacion' },
  ].filter((i) => hasAccessToRoute(i.url));

  const finanzasItems: SubMenuItem[] = [
    { title: 'Servicios y Tarifas', url: '/servicios', badge: 'SIA' },
    { title: 'Facturación Portuaria', url: '/facturas' },
  ].filter((i) => hasAccessToRoute(i.url));

  const seguridadItems: SubMenuItem[] = [
    { title: 'Clientes y Navieras', url: '/clientes' },
    { title: 'Usuarios y Roles', url: '/usuarios' },
  ].filter((i) => hasAccessToRoute(i.url));

  const filterItem = (item: SubMenuItem) =>
    !searchTerm.trim() || item.title.toLowerCase().includes(searchTerm.toLowerCase());

  const filteredOperaciones = operacionesItems.filter(filterItem);
  const filteredConfiguracion = configuracionItems.filter(
    (i) =>
      filterItem(i) ||
      'configuración'.includes(searchTerm.toLowerCase()) ||
      'configuracion'.includes(searchTerm.toLowerCase())
  );
  const filteredFinanzas = finanzasItems.filter(filterItem);
  const filteredSeguridad = seguridadItems.filter(filterItem);

  return (
    <IonMenu 
      contentId="main" 
      type="overlay" 
      disabled={isHidden}
      style={isHidden ? { display: 'none' } : undefined}
    >
      <IonContent>
        {!isHidden && (
          <div className="cf-menu-wrapper">
          
          {/* 1. Cabecera Superior: Usuario y Rol con Avatar (Acceso directo a Perfil) */}
          <div className="cf-account-header" onClick={() => navigate('/perfil')}>
            <div className="cf-account-left">
              <div className="cf-account-avatar">
                {user?.foto_url ? (
                  <img src={user.foto_url} alt={user?.nombres_apellidos || 'Avatar'} className="cf-avatar-img" />
                ) : (
                  <span className="cf-avatar-fallback">
                    {user?.nombres_apellidos?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                )}
              </div>
              <div className="cf-account-name-group">
                <span className="cf-account-name" title={user?.nombres_apellidos}>
                  {user?.nombres_apellidos || 'ENAPU S.A.'}
                </span>
                <span className="cf-account-sub">
                  {user?.rol || 'Administrador'} &bull; {user?.terminal_nombre || 'Sede'}
                </span>
              </div>
            </div>
            <IonIcon icon={swapVerticalOutline} className="cf-account-arrows" />
          </div>

          {/* 2. Barra de Búsqueda Rápida (Quick Search con Ctrl K) */}
          <div className="cf-search-box-wrapper">
            <div className="cf-quick-search-box">
              <IonIcon icon={searchOutline} className="cf-search-icon" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Quick search..."
                className="cf-search-input"
              />
              <span className="cf-kbd-badge">Ctrl K</span>
            </div>
          </div>

          {/* 3. Cuerpo de Navegación Principal */}
          <div className="cf-nav-body">
            
            {/* Dashboard Principal */}
            <IonMenuToggle autoHide={false}>
              <div
                className={`cf-nav-item-root ${location.pathname === '/dashboard' ? 'active' : ''}`}
                onClick={() => navigate('/dashboard')}
              >
                <div className="cf-nav-item-left">
                  <IonIcon icon={homeOutline} className="cf-item-icon" />
                  <span>Dashboard</span>
                </div>
              </div>
            </IonMenuToggle>

            {/* Mi Perfil (Accesible para todos los usuarios) */}
            <IonMenuToggle autoHide={false}>
              <div
                className={`cf-nav-item-root ${location.pathname === '/perfil' ? 'active' : ''}`}
                onClick={() => navigate('/perfil')}
              >
                <div className="cf-nav-item-left">
                  <IonIcon icon={personCircleOutline} className="cf-item-icon" />
                  <span>Mi Perfil</span>
                </div>
              </div>
            </IonMenuToggle>

            {/* Terminales Portuarios (Ubicado directamente debajo de Mi Perfil) */}
            {hasAccessToRoute('/terminales') && (!searchTerm.trim() || 'terminales portuarios'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/terminales' ? 'active' : ''}`}
                  onClick={() => navigate('/terminales')}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={businessOutline} className="cf-item-icon" />
                    <span>Terminales Portuarios</span>
                  </div>
                </div>
              </IonMenuToggle>
            )}

            {/* SECCIÓN 1: OPERACIONES PORTUARIAS (SIO) con sub-lista de árbol */}
            {filteredOperaciones.length > 0 && (
              <>
                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandOperaciones(!expandOperaciones)}
                  style={{ marginTop: '4px' }}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={pulseOutline} className="cf-item-icon" />
                    <span>Operaciones (SIO)</span>
                  </div>
                  <div className="cf-nav-item-right">
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandOperaciones ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandOperaciones && (
                  <div className="cf-tree-sublist">
                    {filteredOperaciones.map((sub) => {
                      const isSel = location.pathname === sub.url;
                      return (
                        <IonMenuToggle key={sub.url} autoHide={false}>
                          <div
                            className={`cf-tree-item ${isSel ? 'active' : ''}`}
                            onClick={() => navigate(sub.url)}
                          >
                            <span>{sub.title}</span>
                            <IonIcon icon={chevronForwardOutline} style={{ fontSize: '13px', color: '#94a3b8' }} />
                          </div>
                        </IonMenuToggle>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* SECCIÓN 2: FINANZAS Y TARIFAS (SIA) */}
            {filteredFinanzas.length > 0 && (
              <>
                <div className="cf-section-label">Finanzas y Facturación</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandFinanzas(!expandFinanzas)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={receiptOutline} className="cf-item-icon" />
                    <span>Facturación (SIA)</span>
                  </div>
                  <div className="cf-nav-item-right">
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandFinanzas ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandFinanzas && (
                  <div className="cf-tree-sublist">
                    {filteredFinanzas.map((sub) => {
                      const isSel = location.pathname === sub.url;
                      return (
                        <IonMenuToggle key={sub.url} autoHide={false}>
                          <div
                            className={`cf-tree-item ${isSel ? 'active' : ''}`}
                            onClick={() => navigate(sub.url)}
                          >
                            <span>{sub.title}</span>
                            <IonIcon icon={chevronForwardOutline} style={{ fontSize: '13px', color: '#94a3b8' }} />
                          </div>
                        </IonMenuToggle>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* SECCIÓN 3: COMERCIAL Y SEGURIDAD */}
            {filteredSeguridad.length > 0 && (
              <>
                <div className="cf-section-label">Comercial y Seguridad</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandSeguridad(!expandSeguridad)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={shieldCheckmarkOutline} className="cf-item-icon" />
                    <span>Seguridad y Roles</span>
                  </div>
                  <div className="cf-nav-item-right">
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandSeguridad ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandSeguridad && (
                  <div className="cf-tree-sublist">
                    {filteredSeguridad.map((sub) => {
                      const isSel = location.pathname === sub.url;
                      return (
                        <IonMenuToggle key={sub.url} autoHide={false}>
                          <div
                            className={`cf-tree-item ${isSel ? 'active' : ''}`}
                            onClick={() => navigate(sub.url)}
                          >
                            <span>{sub.title}</span>
                            <IonIcon icon={chevronForwardOutline} style={{ fontSize: '13px', color: '#94a3b8' }} />
                          </div>
                        </IonMenuToggle>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* SECCIÓN 4: CONFIGURACIÓN (PADRE CON TIPOS DE CARGA Y ESTADOS DE OPERACIÓN) */}
            {filteredConfiguracion.length > 0 && (
              <>
                <div className="cf-section-label">Configuración</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandConfiguracion(!expandConfiguracion)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={settingsOutline} className="cf-item-icon" />
                    <span>Configuración</span>
                  </div>
                  <div className="cf-nav-item-right">
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandConfiguracion ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandConfiguracion && (
                  <div className="cf-tree-sublist">
                    {filteredConfiguracion.map((sub) => {
                      const isSel = location.pathname === sub.url;
                      return (
                        <IonMenuToggle key={sub.url} autoHide={false}>
                          <div
                            className={`cf-tree-item ${isSel ? 'active' : ''}`}
                            onClick={() => navigate(sub.url)}
                          >
                            <span>{sub.title}</span>
                            <IonIcon icon={chevronForwardOutline} style={{ fontSize: '13px', color: '#94a3b8' }} />
                          </div>
                        </IonMenuToggle>
                      );
                    })}
                  </div>
                )}
              </>
            )}

          </div>

          {/* 4. Footer Minimalista con Cierre de Sesión en Rojo */}
          <div className="cf-sidebar-footer">
            <button
              type="button"
              className="cf-footer-btn cf-footer-logout-btn"
              onClick={handleLogout}
            >
              <IonIcon icon={logOutOutline} />
              <span>Cerrar Sesión</span>
            </button>
          </div>

        </div>
        )}
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
