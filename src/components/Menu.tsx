import React, { useState } from 'react';
import {
  IonContent,
  IonIcon,
  IonMenu,
  IonMenuToggle,
  useIonRouter,
} from '@ionic/react';
import { menuController } from '@ionic/core/components';
import {
  boatOutline,
  receiptOutline,
  businessOutline,
  navigateOutline,
  peopleOutline,
  cubeOutline,
  listOutline,
  pricetagsOutline,
  documentTextOutline,
  searchOutline,
  chevronForwardOutline,
  chevronDownOutline,
  swapVerticalOutline,
  logOutOutline,
  pulseOutline,
  shieldCheckmarkOutline,
  settingsOutline,
  storefrontOutline,
  qrCodeOutline,
} from 'ionicons/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useFleet } from '../context/FleetContext';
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
  const ionRouter = useIonRouter();
  const { user, isAuthenticated, logout, hasAccessToRoute } = useAuth();
  const { totalItems } = useCart();
  const { getPendingCountForUser } = useFleet();
  const pendingFleetCount = getPendingCountForUser(user);

  const [searchTerm, setSearchTerm] = useState('');
  const [expandEnapu, setExpandEnapu] = useState(true);
  const [expandNaviera, setExpandNaviera] = useState(true);
  const [expandOperaciones, setExpandOperaciones] = useState(true);
  const [expandFinanzas, setExpandFinanzas] = useState(true);
  const [expandEcommerce, setExpandEcommerce] = useState(true);
  const [expandSeguridad, setExpandSeguridad] = useState(true);
  const [expandConfiguracion, setExpandConfiguracion] = useState(true);

  const isHidden =
    !isAuthenticated ||
    location.pathname === '/login' ||
    location.pathname === '/registro';

  const handleLogout = () => {
    void menuController.close();
    logout();
    navigate('/login', { replace: true });
  };

  const goToRoute = (url: string) => {
    const currentFull = `${location.pathname}${location.search}`;
    void menuController.close();
    if (currentFull === url) return;
    try {
      ionRouter.push(url, 'root', 'replace');
    } catch {
      navigate(url, { replace: true });
    }
  };

  // Módulos organizados por áreas funcionales
  const hasOperacionesAccess = hasAccessToRoute('/operaciones');

  const enapuItems: SubMenuItem[] = [
    { title: 'Dashboard', url: '/dashboard' },
    { title: 'NAPI', url: '/ia', badge: 'IA' },
    { title: 'Mi Perfil', url: '/perfil' },
    {
      title: 'Notificaciones',
      url: '/solicitudes-flota',
      badge: pendingFleetCount > 0 ? String(pendingFleetCount) : undefined,
    },
  ].filter((i) => hasAccessToRoute(i.url));

  const navieraItems: SubMenuItem[] = [
    { title: 'Terminales Portuarios', url: '/terminales' },
    { title: 'Clientes y Flotas', url: '/clientes' },
  ].filter((i) => hasAccessToRoute(i.url));

  const operacionesItems: SubMenuItem[] = [
    { title: 'Operaciones Portuarias', url: '/operaciones' },
  ].filter((i) => hasAccessToRoute(i.url));

  const configuracionItems: SubMenuItem[] = [
    { title: 'Servicios y Tarifas', url: '/servicios' },
    { title: 'Tipos de Carga', url: '/tipo_carga' },
    { title: 'Estados de Operación', url: '/estado_operacion' },
  ].filter((i) => hasAccessToRoute(i.url));

  const finanzasItems: SubMenuItem[] = [
    { title: 'Facturación Portuaria', url: '/facturas' },
  ].filter((i) => hasAccessToRoute(i.url));

  const ecommerceItems: SubMenuItem[] = [
    { title: 'Catálogo de Servicios', url: '/tienda' },
    {
      title: 'Carrito de Compras',
      url: '/carrito',
      badge: totalItems > 0 ? String(totalItems) : undefined,
    },
    { title: 'Mis Pedidos', url: '/pedidos' },
  ].filter((i) => hasAccessToRoute(i.url));

  const hasUsuariosAccess = hasAccessToRoute('/usuarios');
  const currentSearchTipo = new URLSearchParams(location.search).get('tipo');

  const seguridadItems: SubMenuItem[] = hasUsuariosAccess
    ? [
        { title: 'Usuarios de ENAPU', url: '/usuarios?tipo=enapu' },
        { title: 'Empresas', url: '/usuarios?tipo=empresas' },
        { title: 'Flotas', url: '/usuarios?tipo=flotas' },
      ]
    : [];

  const filterItem = (item: SubMenuItem) =>
    !searchTerm.trim() || item.title.toLowerCase().includes(searchTerm.toLowerCase());

  const filteredEnapu = enapuItems.filter(
    (i) => filterItem(i) || 'enapu'.includes(searchTerm.toLowerCase())
  );
  const filteredNaviera = navieraItems.filter(
    (i) => filterItem(i) || 'naviera'.includes(searchTerm.toLowerCase())
  );
  const filteredOperaciones = operacionesItems.filter(filterItem);
  const filteredConfiguracion = configuracionItems.filter(
    (i) =>
      filterItem(i) ||
      'configuración'.includes(searchTerm.toLowerCase()) ||
      'configuracion'.includes(searchTerm.toLowerCase())
  );
  const filteredFinanzas = finanzasItems.filter(filterItem);
  const filteredEcommerce = ecommerceItems.filter(
    (i) =>
      filterItem(i) ||
      'ecommerce'.includes(searchTerm.toLowerCase()) ||
      'e-commerce'.includes(searchTerm.toLowerCase())
  );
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
          <div className="cf-account-header" onClick={() => goToRoute('/perfil')}>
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
                  {user?.tipo_cuenta === 'empresa' || user?.rol === 'Empresa'
                    ? user?.ruc
                      ? `Empresa • RUC ${user.ruc}`
                      : 'Empresa'
                    : user?.tipo_cuenta === 'persona' || user?.rol === 'Flota' || user?.rol === 'Armador'
                      ? user?.rol || 'Flota'
                      : (() => {
                          const nombres =
                            user?.terminales_nombres && user.terminales_nombres.length > 0
                              ? user.terminales_nombres.map((n) =>
                                  n.replace(/^Terminal Portuario (de |del )?/i, '').trim()
                                )
                              : user?.terminal_nombre
                                ? [user.terminal_nombre.replace(/^Terminal Portuario (de |del )?/i, '').trim()]
                                : [];
                          const sedeTxt =
                            user?.acceso_sedes === 'TODAS_SEDES' && nombres.length > 1
                              ? 'Todas las Sedes'
                              : nombres.length > 0
                                ? nombres.join(', ')
                                : 'Sede';
                          return `${user?.rol || 'Administrador'} • ${sedeTxt}`;
                        })()}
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

            {/* SECCIÓN ENAPU */}
            {filteredEnapu.length > 0 && (
              <>
                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandEnapu(!expandEnapu)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={businessOutline} className="cf-item-icon" />
                    <span>ENAPU</span>
                  </div>
                  <div className="cf-nav-item-right">
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandEnapu ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandEnapu && (
                  <div className="cf-tree-sublist">
                    {filteredEnapu.map((sub) => {
                      const isSel = location.pathname === sub.url;
                      return (
                        <IonMenuToggle key={sub.url} autoHide={false}>
                          <div
                            className={`cf-tree-item ${isSel ? 'active' : ''}`}
                            onClick={() => goToRoute(sub.url)}
                          >
                            <span>{sub.title}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {sub.badge && (
                                <span
                                  className="cf-pill-badge"
                                  style={{ background: '#eff6ff', color: '#0c66e4', border: '1px solid #bfdbfe' }}
                                >
                                  {sub.badge}
                                </span>
                              )}
                              <IonIcon icon={chevronForwardOutline} style={{ fontSize: '13px', color: '#94a3b8' }} />
                            </div>
                          </div>
                        </IonMenuToggle>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* Mis Flotas (Visible para Empresas) */}
            {hasAccessToRoute('/mis-flotas') && (!searchTerm.trim() || 'mis flotas'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/mis-flotas' ? 'active' : ''}`}
                  onClick={() => goToRoute('/mis-flotas')}
                  style={{ marginTop: '4px' }}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={boatOutline} className="cf-item-icon" />
                    <span>Mis Flotas</span>
                  </div>
                  {pendingFleetCount > 0 && (
                    <span
                      className="cf-pill-badge"
                      style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
                    >
                      {pendingFleetCount}
                    </span>
                  )}
                </div>
              </IonMenuToggle>
            )}

            {/* Documento de Flota (Pestaña para Flota/Armador) */}
            {hasAccessToRoute('/documento-flota') && (!searchTerm.trim() || 'documento de flota'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/documento-flota' ? 'active' : ''}`}
                  onClick={() => goToRoute('/documento-flota')}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={documentTextOutline} className="cf-item-icon" />
                    <span>Documento de Flota</span>
                  </div>
                </div>
              </IonMenuToggle>
            )}

            {/* QR de Flota (Pestaña directamente debajo de Documento de Flota para Flota/Armador) */}
            {hasAccessToRoute('/qr-flota') && (!searchTerm.trim() || 'qr codigo qr flota'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/qr-flota' ? 'active' : ''}`}
                  onClick={() => goToRoute('/qr-flota')}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={qrCodeOutline} className="cf-item-icon" />
                    <span>Mi Código QR</span>
                  </div>
                </div>
              </IonMenuToggle>
            )}

            {/* Validación de Empresa */}
            {hasAccessToRoute('/validacion-empresa') && (!searchTerm.trim() || 'validacion de empresa'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/validacion-empresa' ? 'active' : ''}`}
                  onClick={() => goToRoute('/validacion-empresa')}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={shieldCheckmarkOutline} className="cf-item-icon" />
                    <span>Validación de Empresa</span>
                  </div>
                  {!(user?.estado === 'Activo' && user?.activado_por_enapu === true) && (
                    <span
                      className="cf-pill-badge"
                      style={{
                        background: user?.verificacion_estado === 'Rechazada' ? '#fef2f2' : '#eff6ff',
                        color: user?.verificacion_estado === 'Rechazada' ? '#dc2626' : '#0c66e4',
                        border: user?.verificacion_estado === 'Rechazada' ? '1px solid #fecaca' : '1px solid #bfdbfe',
                      }}
                    >
                      {user?.verificacion_estado === 'Rechazada'
                        ? 'Rechazada'
                        : user?.verificacion_estado === 'Enviado' || user?.verificacion_estado === 'Revisado'
                          ? user.verificacion_estado
                          : 'Pendiente'}
                    </span>
                  )}
                </div>
              </IonMenuToggle>
            )}

            {/* SECCIÓN NAVIERA: CLIENTES Y FLOTAS */}
            {filteredNaviera.length > 0 && (
              <>
                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandNaviera(!expandNaviera)}
                  style={{ marginTop: '4px' }}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={boatOutline} className="cf-item-icon" />
                    <span>Naviera</span>
                  </div>
                  <div className="cf-nav-item-right">
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandNaviera ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandNaviera && (
                  <div className="cf-tree-sublist">
                    {filteredNaviera.map((sub) => {
                      const isSel = location.pathname === sub.url;
                      return (
                        <IonMenuToggle key={sub.url} autoHide={false}>
                          <div
                            className={`cf-tree-item ${isSel ? 'active' : ''}`}
                            onClick={() => goToRoute(sub.url)}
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

            {/* SECCIÓN 1: OPERACIONES PORTUARIAS (solo para personal interno) o NOTIFICACIONES DE FLOTAS directo */}
            {hasOperacionesAccess && filteredOperaciones.length > 0 && (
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
                            onClick={() => goToRoute(sub.url)}
                          >
                            <span>{sub.title}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {sub.badge && (
                                <span
                                  className="cf-pill-badge"
                                  style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
                                >
                                  {sub.badge}
                                </span>
                              )}
                              <IonIcon icon={chevronForwardOutline} style={{ fontSize: '13px', color: '#94a3b8' }} />
                            </div>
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
                            onClick={() => goToRoute(sub.url)}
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

            {/* SECCIÓN 2B: E-COMMERCE PORTUARIO (CATÁLOGO, CARRITO Y PEDIDOS) */}
            {filteredEcommerce.length > 0 && (
              <>
                <div className="cf-section-label">E-Commerce Portuario</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandEcommerce(!expandEcommerce)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={storefrontOutline} className="cf-item-icon" />
                    <span>Tienda y Pagos</span>
                  </div>
                  <div className="cf-nav-item-right">
                    {hasAccessToRoute('/carrito') && totalItems > 0 && (
                      <span className="cf-pill-badge cf-badge-blue">{totalItems}</span>
                    )}
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandEcommerce ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandEcommerce && (
                  <div className="cf-tree-sublist">
                    {filteredEcommerce.map((sub) => {
                      const isSel = location.pathname === sub.url;
                      return (
                        <IonMenuToggle key={sub.url} autoHide={false}>
                          <div
                            className={`cf-tree-item ${isSel ? 'active' : ''}`}
                            onClick={() => goToRoute(sub.url)}
                          >
                            <span>{sub.title}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {sub.badge && (
                                <span className="cf-pill-badge cf-badge-blue">{sub.badge}</span>
                              )}
                              <IonIcon icon={chevronForwardOutline} style={{ fontSize: '13px', color: '#94a3b8' }} />
                            </div>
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
                    <span>Usuarios</span>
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
                      const subTipo = new URLSearchParams(sub.url.split('?')[1] || '').get('tipo');
                      const isSel =
                        location.pathname === '/usuarios' &&
                        (subTipo ? currentSearchTipo === subTipo : location.pathname === sub.url);
                      return (
                        <IonMenuToggle key={sub.url} autoHide={false}>
                          <div
                            className={`cf-tree-item ${isSel ? 'active' : ''}`}
                            onClick={() => goToRoute(sub.url)}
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
                            onClick={() => goToRoute(sub.url)}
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
