import React, { useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonBadge,
  IonSearchbar,
  IonButton,
  IonIcon,
} from '@ionic/react';
import {
  refreshOutline,
  arrowForwardOutline,
  checkmarkCircleOutline,
  gridOutline,
  businessOutline,
  layersOutline,
  personOutline,
  chevronForwardOutline,
  folderOpenOutline,
  funnelOutline,
  boatOutline,
  receiptOutline,
  shieldCheckmarkOutline,
  optionsOutline,
  logOutOutline,
  lockClosedOutline,
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { user, logout, hasAccessToRoute } = useAuth();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterArea, setFilterArea] = useState('todos');

  const todosLosModulos = [
    { id: 1, modulo: 'Terminales Portuarios', area: 'Operaciones (SIO)', ruta: '/terminales', registros: '5 Sedes Activas', estado: 'Activo' },
    { id: 2, modulo: 'Operaciones Portuarias', area: 'Operaciones (SIO)', ruta: '/operaciones', registros: 'SIO Tráfico Marítimo', estado: 'Activo' },
    { id: 3, modulo: 'Control de Naves', area: 'Operaciones (SIO)', ruta: '/naves', registros: 'Padrón de Buques IMO', estado: 'Activo' },
    { id: 4, modulo: 'Clientes y Navieras', area: 'Comercial y Seguridad', ruta: '/clientes', registros: 'Cartera Comercial', estado: 'Activo' },
    { id: 5, modulo: 'Tipos de Carga', area: 'Operaciones (SIO)', ruta: '/tipo_carga', registros: 'Clasificación de Carga', estado: 'Activo' },
    { id: 6, modulo: 'Estados de Operación', area: 'Operaciones (SIO)', ruta: '/estado_operacion', registros: 'Etapas de Maniobra', estado: 'Activo' },
    { id: 7, modulo: 'Servicios y Tarifas', area: 'Finanzas y Tarifas (SIA)', ruta: '/servicios', registros: 'Catálogo SIA Oficial', estado: 'Activo' },
    { id: 8, modulo: 'Facturación Portuaria', area: 'Finanzas y Tarifas (SIA)', ruta: '/facturas', registros: 'Comprobantes SUNAT', estado: 'Activo' },
    { id: 9, modulo: 'Detalle de Facturas', area: 'Finanzas y Tarifas (SIA)', ruta: '/detalle_factura', registros: 'Ítems Liquidados', estado: 'Activo' },
    { id: 10, modulo: 'Usuarios y Roles', area: 'Comercial y Seguridad', ruta: '/usuarios', registros: 'Seguridad y Accesos', estado: 'Activo' },
  ];

  // Filtrado según permisos del rol en Postgres
  const modulosAutorizados = todosLosModulos.filter((m) => hasAccessToRoute(m.ruta));

  const filteredModulos = modulosAutorizados.filter((m) => {
    const matchesSearch =
      m.modulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.registros.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesArea =
      filterArea === 'todos' || m.area.toLowerCase().includes(filterArea.toLowerCase());
    return matchesSearch && matchesArea;
  });

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Dashboard Gerencial</IonTitle>
          <IonButtons slot="end">
            <IonBadge color="primary" style={{ marginRight: '8px', padding: '6px 12px', borderRadius: '6px' }}>
              Rol: {user?.rol || 'Usuario'}
            </IonBadge>
            <IonButton fill="clear" color="danger" onClick={handleLogout} title="Cerrar Sesión">
              <IonIcon icon={logOutOutline} style={{ fontSize: '20px' }} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        {/* Banner de Bienvenida Personalizado con Rol de PostgreSQL */}
        {user && (
          <div
            style={{
              background: 'linear-gradient(135deg, #eff6ff 0%, #ffffff 100%)',
              border: '1px solid #bfdbfe',
              borderRadius: '14px',
              padding: '18px 20px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: '#0c66e4',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  flexShrink: 0,
                  boxShadow: '0 4px 10px rgba(12, 102, 228, 0.2)',
                }}
              >
                <IonIcon icon={boatOutline} />
              </div>
              <div>
                <div style={{ fontSize: '0.74rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>
                  Sesión Iniciada en SIGEP ENAPU
                </div>
                <h2 style={{ margin: '2px 0', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                  {user.nombres_apellidos}
                </h2>
                <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span>Usuario: <strong>@{user.nombre_usuario}</strong></span>
                  <span>&bull;</span>
                  <span>Rol: <strong>{user.rol}</strong></span>
                  {user.terminal_nombre && (
                    <>
                      <span>&bull;</span>
                      <span>Sede: <strong>{user.terminal_nombre}</strong></span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  color: '#065f46',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                }}
              >
                <IonIcon icon={shieldCheckmarkOutline} style={{ color: '#10b981' }} />
                Acceso RBAC Postgres Activo
              </span>
            </div>
          </div>
        )}

        {/* 2. Encabezado de Página estilo Unity Hub (Projects Header) */}
        <div className="hub-page-header">
          <div className="hub-title-group">
            <h1 className="hub-title">Panel de Módulos</h1>
            <span className="hub-title-count">
              {filteredModulos.length} Módulos Habilitados para {user?.rol}
            </span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar módulo..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            {hasAccessToRoute('/operaciones') && (
              <IonButton className="hub-primary-btn" onClick={() => navigate('/operaciones')}>
                <IonIcon slot="start" icon={arrowForwardOutline} />
                Ver Operaciones
              </IonButton>
            )}
          </div>
        </div>

        {/* 3. Filtros por Área Funcional */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Área:
          </span>
          <div
            className={`hub-filter-chip ${filterArea === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterArea('todos')}
          >
            Todos ({modulosAutorizados.length})
          </div>
          <div
            className={`hub-filter-chip ${filterArea === 'operaciones' ? 'active' : ''}`}
            onClick={() => setFilterArea('operaciones')}
          >
            <IonIcon icon={boatOutline} /> Operaciones (SIO)
          </div>
          <div
            className={`hub-filter-chip ${filterArea === 'comercial' ? 'active' : ''}`}
            onClick={() => setFilterArea('comercial')}
          >
            <IonIcon icon={businessOutline} /> Comercial y Seguridad
          </div>
          <div
            className={`hub-filter-chip ${filterArea === 'finanzas' ? 'active' : ''}`}
            onClick={() => setFilterArea('finanzas')}
          >
            <IonIcon icon={receiptOutline} /> Finanzas y SIA
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={gridOutline} /> Módulos Habilitados
            </div>
            <div className="min-kpi-value">{modulosAutorizados.length} de 10</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Perfil {user?.rol}
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={businessOutline} /> Sedes Portuarias
            </div>
            <div className="min-kpi-value">5 Terminales</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cobertura Nacional
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={layersOutline} /> Gestión Portuaria
            </div>
            <div className="min-kpi-value">SIO y SIA</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Operaciones y Finanzas
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Módulo Autorizado para tu Perfil</div>
          <div className="hub-col-meta">Registros / Estado</div>
          <div className="hub-col-status">Acceso</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredModulos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron módulos autorizados con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredModulos.map((m) => (
              <div
                className="hub-item-card"
                key={m.id}
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(m.ruta)}
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={folderOpenOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{m.modulo}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={optionsOutline} style={{ fontSize: '13px' }} />
                      Área: {m.area} &bull; Ruta: {m.ruta} &bull; ID #{m.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={gridOutline} />
                        {m.registros}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} />
                        {m.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(m.ruta);
                      }}
                      title="Abrir módulo"
                    >
                      <IonIcon icon={chevronForwardOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
