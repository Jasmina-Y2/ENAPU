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
} from 'ionicons/icons';

const Dashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterArea, setFilterArea] = useState('todos');

  const resumenModulos = [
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

  const filteredModulos = resumenModulos.filter((m) => {
    const matchesSearch =
      m.modulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.area.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.registros.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesArea =
      filterArea === 'todos' || m.area.toLowerCase().includes(filterArea.toLowerCase());
    return matchesSearch && matchesArea;
  });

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
            <IonBadge color="primary" style={{ marginRight: '16px', padding: '6px 12px', borderRadius: '6px' }}>
              SIGEP ENAPU
            </IonBadge>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        {/* 2. Encabezado de Página estilo Unity Hub (Projects Header) */}
        <div className="hub-page-header">
          <div className="hub-title-group">
            <h1 className="hub-title">Dashboard Gerencial</h1>
            <span className="hub-title-count">{resumenModulos.length} Módulos Activos</span>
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

            <IonButton className="hub-primary-btn" onClick={() => (window.location.href = '/operaciones')}>
              <IonIcon slot="start" icon={arrowForwardOutline} />
              Ver Operaciones
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Área:
          </span>
          <div
            className={`hub-filter-chip ${filterArea === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterArea('todos')}
          >
            Todos ({resumenModulos.length})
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
              <IonIcon icon={gridOutline} /> Módulos Conectados
            </div>
            <div className="min-kpi-value">{resumenModulos.length} Módulos</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> 100% Funcionales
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
          <div className="hub-col-name">Módulo del Sistema</div>
          <div className="hub-col-meta">Registro / Sub-Sistema</div>
          <div className="hub-col-status">Estado Operativo</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredModulos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron módulos con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredModulos.map((m) => (
              <div
                className="hub-item-card"
                key={m.id}
                style={{ cursor: 'pointer' }}
                onClick={() => (window.location.href = m.ruta)}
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
                        window.location.href = m.ruta;
                      }}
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
