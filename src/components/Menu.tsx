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
  qrCodeOutline,
} from 'ionicons/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useFleet } from '../context/FleetContext';
import { useLanguage } from '../context/LanguageContext';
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
  const { getPendingCountForUser } = useFleet();
  const { t } = useLanguage();
  const pendingFleetCount = getPendingCountForUser(user);

  const [searchTerm, setSearchTerm] = useState('');
  const [expandEnapu, setExpandEnapu] = useState(true);
  const [expandNaviera, setExpandNaviera] = useState(true);
  const [expandOperaciones, setExpandOperaciones] = useState(true);
  const [expandFinanzas, setExpandFinanzas] = useState(true);
  const [expandServicios, setExpandServicios] = useState(true);
  const [expandSeguridad, setExpandSeguridad] = useState(true);
  const [expandConfiguracion, setExpandConfiguracion] = useState(true);
  const [expandControlAcceso, setExpandControlAcceso] = useState(true);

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
    { title: 'NAPI', url: '/ia', badge: t('IA', 'AI') },
    { title: t('Mi Perfil', 'My Profile'), url: '/perfil' },
    {
      title: t('Notificaciones', 'Notifications'),
      url: '/solicitudes-flota',
      badge: pendingFleetCount > 0 ? String(pendingFleetCount) : undefined,
    },
  ].filter((i) => hasAccessToRoute(i.url));

  const isEmpresaMenu =
    user?.rol === 'Empresa' || user?.tipo_cuenta === 'empresa' || user?.tipo_persona === 'JURIDICA';
  const isFlotaMenu =
    !isEmpresaMenu &&
    (user?.rol === 'Flota' ||
      user?.rol === 'Armador' ||
      user?.tipo_cuenta === 'persona' ||
      user?.tipo_persona === 'NATURAL');

  const navieraItems: SubMenuItem[] = !isEmpresaMenu && !isFlotaMenu
    ? [
        { title: t('Terminales Portuarios', 'Port Terminals'), url: '/terminales' },
        { title: t('Clientes y Flotas', 'Clients & Fleets'), url: '/clientes' },
        { title: t('Recorridos de Naves', 'Vessel Routes'), url: '/rutas-flotas' },
      ].filter((i) => hasAccessToRoute(i.url))
    : [];

  const operacionesItems: SubMenuItem[] = [
    { title: t('Operaciones Portuarias', 'Port Operations'), url: '/operaciones' },
    { title: t('Control de Visitas', 'Visitor Control'), url: '/operaciones?tab=visitas' },
  ].filter(() => hasAccessToRoute('/operaciones'));

  const configuracionItems: SubMenuItem[] = [
    { title: t('Tipos de Carga', 'Cargo Types'), url: '/tipo_carga' },
    { title: t('Estados de Operación', 'Operation Statuses'), url: '/estado_operacion' },
    { title: t('Tema e Idioma', 'Theme & Language'), url: '/configuracion' },
  ].filter((i) => hasAccessToRoute(i.url));

  const hasServiciosAccess = hasAccessToRoute('/servicios');
  const hasTiendaAccess = hasAccessToRoute('/tienda');
  const currentSearchCategoria = new URLSearchParams(location.search).get('categoria');
  const serviciosBasePath = hasServiciosAccess ? '/servicios' : '/tienda';

  const serviciosItems: SubMenuItem[] =
    hasServiciosAccess || hasTiendaAccess
      ? [
          { title: t('Servicios a la Nave', 'Vessel Services'), url: `${serviciosBasePath}?categoria=nave` },
          { title: t('Servicios a la Carga', 'Cargo Services'), url: `${serviciosBasePath}?categoria=carga` },
          { title: t('Servicios Complementarios', 'Complementary Services'), url: `${serviciosBasePath}?categoria=complementarios` },
        ]
      : [];

  const finanzasItems: SubMenuItem[] = [
    { title: t('Facturación Portuaria', 'Port Billing'), url: '/facturas' },
  ].filter((i) => hasAccessToRoute(i.url));

  const hasUsuariosAccess = hasAccessToRoute('/usuarios');
  const currentSearchTipo = new URLSearchParams(location.search).get('tipo');
  const hasSeguridadControlAccess = hasAccessToRoute('/seguridad');
  const currentSearchTab = new URLSearchParams(location.search).get('tab');

  const controlAccesoItems: SubMenuItem[] = hasSeguridadControlAccess
    ? [
        { title: t('Sanciones y No Gratas', 'Sanctions & Blocklist'), url: '/seguridad?tab=sanciones' },
      ]
    : [];

  const seguridadItems: SubMenuItem[] = hasUsuariosAccess
    ? [
        { title: t('Usuarios de ENAPU', 'ENAPU Users'), url: '/usuarios?tipo=enapu' },
        { title: t('Empresas', 'Companies'), url: '/usuarios?tipo=empresas' },
        { title: t('Flotas', 'Fleets'), url: '/usuarios?tipo=flotas' },
      ]
    : [];

  const filterItem = (item: SubMenuItem) =>
    !searchTerm.trim() || item.title.toLowerCase().includes(searchTerm.toLowerCase());

  const filteredEnapu = enapuItems.filter(
    (i) => filterItem(i) || 'enapu'.includes(searchTerm.toLowerCase())
  );
  const filteredNaviera = navieraItems.filter(
    (i) => filterItem(i) || 'naviera'.includes(searchTerm.toLowerCase()) || 'shipping'.includes(searchTerm.toLowerCase())
  );
  const filteredOperaciones = operacionesItems.filter(filterItem);
  const filteredConfiguracion = configuracionItems.filter(
    (i) =>
      filterItem(i) ||
      'configuración'.includes(searchTerm.toLowerCase()) ||
      'configuracion'.includes(searchTerm.toLowerCase()) ||
      'settings'.includes(searchTerm.toLowerCase()) ||
      (i.url === '/configuracion' &&
        ['tema', 'theme', 'idioma', 'language', 'oscuro', 'dark', 'claro', 'light'].some((kw) =>
          kw.includes(searchTerm.toLowerCase())
        ))
  );
  const filteredFinanzas = finanzasItems.filter(filterItem);
  const filteredServicios = serviciosItems.filter(
    (i) =>
      filterItem(i) ||
      'servicios portuarios'.includes(searchTerm.toLowerCase()) ||
      'services'.includes(searchTerm.toLowerCase()) ||
      'catalogo'.includes(searchTerm.toLowerCase())
  );
  const filteredSeguridad = seguridadItems.filter(filterItem);
  const filteredControlAcceso = controlAccesoItems.filter(
    (i) =>
      filterItem(i) ||
      'seguridad'.includes(searchTerm.toLowerCase()) ||
      'sanciones'.includes(searchTerm.toLowerCase()) ||
      'visitas'.includes(searchTerm.toLowerCase())
  );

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
                      ? `${t('Empresa', 'Company')} • RUC ${user.ruc}`
                      : t('Empresa', 'Company')
                    : user?.tipo_cuenta === 'persona' || user?.rol === 'Flota' || user?.rol === 'Armador'
                      ? user?.rol === 'Flota'
                        ? t('Flota', 'Fleet')
                        : user?.rol || t('Flota', 'Fleet')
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
                              ? t('Todas las Sedes', 'All Branches')
                              : nombres.length > 0
                                ? nombres.join(', ')
                                : t('Sede', 'Branch');
                          return `${user?.rol || t('Administrador', 'Administrator')} • ${sedeTxt}`;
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
                placeholder={t('Búsqueda rápida...', 'Quick search...')}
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
            {hasAccessToRoute('/mis-flotas') && (!searchTerm.trim() || 'mis flotas my fleets'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/mis-flotas' ? 'active' : ''}`}
                  onClick={() => goToRoute('/mis-flotas')}
                  style={{ marginTop: '4px' }}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={boatOutline} className="cf-item-icon" />
                    <span>{t('Mis Flotas', 'My Fleets')}</span>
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
            {hasAccessToRoute('/documento-flota') && (!searchTerm.trim() || 'documento de flota fleet document'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/documento-flota' ? 'active' : ''}`}
                  onClick={() => goToRoute('/documento-flota')}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={documentTextOutline} className="cf-item-icon" />
                    <span>{t('Documento de Flota', 'Fleet Document')}</span>
                  </div>
                </div>
              </IonMenuToggle>
            )}

            {/* QR de Flota (Pestaña directamente debajo de Documento de Flota para Flota/Armador) */}
            {hasAccessToRoute('/qr-flota') && (!searchTerm.trim() || 'qr codigo qr flota my qr code'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/qr-flota' ? 'active' : ''}`}
                  onClick={() => goToRoute('/qr-flota')}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={qrCodeOutline} className="cf-item-icon" />
                    <span>{t('Mi Código QR', 'My QR Code')}</span>
                  </div>
                </div>
              </IonMenuToggle>
            )}

            {/* Recorridos y Empresa (Visible directo en menú para Empresa y Flota) */}
            {(isEmpresaMenu || isFlotaMenu) &&
              hasAccessToRoute('/rutas-flotas') &&
              (!searchTerm.trim() ||
                ['recorrido', 'ruta', 'empresa', 'flota', 'route', 'fleet', 'company'].some((kw) =>
                  kw.includes(searchTerm.toLowerCase())
                )) && (
                <IonMenuToggle autoHide={false}>
                  <div
                    className={`cf-nav-item-root ${location.pathname === '/rutas-flotas' ? 'active' : ''}`}
                    onClick={() => goToRoute('/rutas-flotas')}
                  >
                    <div className="cf-nav-item-left">
                      <IonIcon icon={navigateOutline} className="cf-item-icon" />
                      <span>
                        {isEmpresaMenu
                          ? t('Recorridos de Flotas', 'Fleet Routes')
                          : t('Mi Empresa y Recorrido', 'My Company & Route')}
                      </span>
                    </div>
                  </div>
                </IonMenuToggle>
              )}

            {/* Validación de Empresa */}
            {hasAccessToRoute('/validacion-empresa') && (!searchTerm.trim() || 'validacion de empresa company verification'.includes(searchTerm.toLowerCase())) && (
              <IonMenuToggle autoHide={false}>
                <div
                  className={`cf-nav-item-root ${location.pathname === '/validacion-empresa' ? 'active' : ''}`}
                  onClick={() => goToRoute('/validacion-empresa')}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={shieldCheckmarkOutline} className="cf-item-icon" />
                    <span>{t('Validación de Empresa', 'Company Verification')}</span>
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
                        ? t('Rechazada', 'Rejected')
                        : user?.verificacion_estado === 'Enviado' || user?.verificacion_estado === 'Revisado'
                          ? user.verificacion_estado
                          : t('Pendiente', 'Pending')}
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
                    <span>{t('Naviera', 'Shipping')}</span>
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
                    <span>{t('Operaciones (SIO)', 'Operations (SIO)')}</span>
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
                      const subTab = new URLSearchParams(sub.url.split('?')[1] || '').get('tab');
                      const isSel =
                        location.pathname === '/operaciones' &&
                        (subTab ? currentSearchTab === subTab : !currentSearchTab);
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
                <div className="cf-section-label">{t('Finanzas y Facturación', 'Finance & Billing')}</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandFinanzas(!expandFinanzas)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={receiptOutline} className="cf-item-icon" />
                    <span>{t('Facturación (SIA)', 'Billing (SIA)')}</span>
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

            {/* SECCIÓN 2A: SERVICIOS PORTUARIOS -> SERVICIOS (NAVE Y CARGA) */}
            {filteredServicios.length > 0 && (
              <>
                <div className="cf-section-label">{t('Servicios Portuarios', 'Port Services')}</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandServicios(!expandServicios)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={pricetagsOutline} className="cf-item-icon" />
                    <span>{t('Servicios', 'Services')}</span>
                  </div>
                  <div className="cf-nav-item-right">
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandServicios ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandServicios && (
                  <div className="cf-tree-sublist">
                    {filteredServicios.map((sub) => {
                      const subCat = new URLSearchParams(sub.url.split('?')[1] || '').get('categoria');
                      const isSel =
                        location.pathname === serviciosBasePath &&
                        (subCat ? currentSearchCategoria === subCat : location.pathname === sub.url);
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

            {/* SECCIÓN 3: COMERCIAL Y SEGURIDAD */}
            {filteredSeguridad.length > 0 && (
              <>
                <div className="cf-section-label">{t('Comercial y Seguridad', 'Commercial & Security')}</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandSeguridad(!expandSeguridad)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={shieldCheckmarkOutline} className="cf-item-icon" />
                    <span>{t('Usuarios', 'Users')}</span>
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

            {/* SECCIÓN 3B: SEGURIDAD PORTUARIA PR-002 */}
            {filteredControlAcceso.length > 0 && (
              <>
                <div className="cf-section-label">{t('Seguridad Portuaria', 'Port Security')}</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandControlAcceso(!expandControlAcceso)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={shieldCheckmarkOutline} className="cf-item-icon" />
                    <span>{t('Control de Acceso', 'Access Control')}</span>
                  </div>
                  <div className="cf-nav-item-right">
                    <IonIcon
                      icon={chevronDownOutline}
                      className={`cf-chevron-icon ${expandControlAcceso ? 'expanded' : ''}`}
                    />
                  </div>
                </div>

                {expandControlAcceso && (
                  <div className="cf-tree-sublist">
                    {filteredControlAcceso.map((sub) => {
                      const subTab = new URLSearchParams(sub.url.split('?')[1] || '').get('tab');
                      const isSel =
                        location.pathname === '/seguridad' &&
                        (subTab ? currentSearchTab === subTab : !currentSearchTab && subTab === 'sanciones');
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
                <div className="cf-section-label">{t('Configuración', 'Settings')}</div>

                <div
                  className="cf-nav-item-root"
                  onClick={() => setExpandConfiguracion(!expandConfiguracion)}
                >
                  <div className="cf-nav-item-left">
                    <IonIcon icon={settingsOutline} className="cf-item-icon" />
                    <span>{t('Configuración', 'Settings')}</span>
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

          {/* 4. Footer Minimalista con Cierre de Sesión */}
          <div className="cf-sidebar-footer">
            <button
              type="button"
              className="cf-footer-btn cf-footer-logout-btn"
              onClick={handleLogout}
            >
              <IonIcon icon={logOutOutline} />
              <span>{t('Cerrar Sesión', 'Sign Out')}</span>
            </button>
          </div>

        </div>
        )}
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
