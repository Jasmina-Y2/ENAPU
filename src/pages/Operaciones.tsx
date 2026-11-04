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
  IonAlert,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  boatOutline,
  trendingUpOutline,
  personOutline,
  locationOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  layersOutline,
  timeOutline,
} from 'ionicons/icons';

interface OperacionDemo {
  id: number;
  nave: string;
  terminal: string;
  tipo_mov: string;
  tm: string;
  estado: string;
  fecha: string;
}

const Operaciones: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('todos');
  const [selectedOp, setSelectedOp] = useState<OperacionDemo | null>(null);
  const [showAlert, setShowAlert] = useState<boolean>(false);

  const operacionesDemo: OperacionDemo[] = [
    { id: 101, nave: 'B/M MAERSK DANUBE', terminal: 'Terminal Portuario Callao', tipo_mov: 'Descarga Contenedores', tm: '14,250 TM', estado: 'En Operación', fecha: '2026-11-03' },
    { id: 102, nave: 'B/M CSAV TOCONAO', terminal: 'Terminal Portuario Ilo', tipo_mov: 'Embarque Cobre a Granel', tm: '22,400 TM', estado: 'En Atraque', fecha: '2026-11-03' },
    { id: 103, nave: 'BARCAZA LORETO II', terminal: 'Terminal Portuario Iquitos', tipo_mov: 'Descarga Carga General', tm: '3,800 TM', estado: 'Completado', fecha: '2026-11-02' },
    { id: 104, nave: 'B/M MSC KATIE', terminal: 'Terminal Portuario Callao', tipo_mov: 'Transferencia TEUs', tm: '18,900 TM', estado: 'Programado', fecha: '2026-11-04' },
    { id: 105, nave: 'B/C HUALLAGA V', terminal: 'Terminal Portuario Yurimaguas', tipo_mov: 'Carga Fraccionada', tm: '1,950 TM', estado: 'En Operación', fecha: '2026-11-03' },
  ];

  const abrirDetalle = (op: OperacionDemo) => {
    setSelectedOp(op);
    setShowAlert(true);
  };

  const filteredOperaciones = operacionesDemo.filter((op) => {
    const matchesSearch =
      op.nave.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.terminal.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.tipo_mov.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.estado.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEstado =
      filterEstado === 'todos' || op.estado.toLowerCase() === filterEstado.toLowerCase();
    return matchesSearch && matchesEstado;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Operaciones Portuarias</IonTitle>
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
            <h1 className="hub-title">Operaciones Portuarias</h1>
            <span className="hub-title-count">{operacionesDemo.length} Maniobras</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => alert('Nueva Operación')}>
              <IonIcon slot="start" icon={addOutline} />
              + Nueva Operación
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Filtros:
          </span>
          <div
            className={`hub-filter-chip ${filterEstado === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterEstado('todos')}
          >
            Todas ({operacionesDemo.length})
          </div>
          <div
            className={`hub-filter-chip ${filterEstado === 'en operación' ? 'active' : ''}`}
            onClick={() => setFilterEstado('en operación')}
          >
            <IonIcon icon={timeOutline} /> En Operación
          </div>
          <div
            className={`hub-filter-chip ${filterEstado === 'en atraque' ? 'active' : ''}`}
            onClick={() => setFilterEstado('en atraque')}
          >
            <IonIcon icon={boatOutline} /> En Atraque
          </div>
          <div
            className={`hub-filter-chip ${filterEstado === 'completado' ? 'active' : ''}`}
            onClick={() => setFilterEstado('completado')}
          >
            <IonIcon icon={checkmarkCircleOutline} /> Completado
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={boatOutline} /> Tráfico del Día
            </div>
            <div className="min-kpi-value">{operacionesDemo.length} Maniobras</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> En Monitoreo Activo
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={trendingUpOutline} /> Carga Movilizada
            </div>
            <div className="min-kpi-value">61,300 TM</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Toneladas Métricas
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personOutline} /> Encargado de Módulo
            </div>
            <div className="min-kpi-value">Steven Cañete</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Asignación Oficial
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Nave / Buque y Terminal (Toca para ver detalles)</div>
          <div className="hub-col-meta">Volumen Carga</div>
          <div className="hub-col-status">Estado de Maniobra</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredOperaciones.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron operaciones portuarias con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredOperaciones.map((op) => (
              <div
                className="hub-item-card"
                key={op.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(op)}
                title="Toca para desplegar los datos de la maniobra"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={boatOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{op.nave}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={locationOutline} style={{ fontSize: '13px' }} />
                      {op.terminal} • {op.tipo_mov} • Fecha: {op.fecha} • ID #{op.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <span className="hub-col-meta">
                    <span className="min-chip min-chip-blue">
                      <IonIcon icon={layersOutline} />
                      {op.tm}
                    </span>
                  </span>

                  <span className="hub-col-status">
                    <span className={`min-badge ${op.estado === 'Completado' ? 'min-badge-gray' : 'min-badge-green'}`}>
                      <IonIcon icon={checkmarkCircleOutline} />
                      {op.estado}
                    </span>
                  </span>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirDetalle(op);
                      }}
                      title="Opciones y detalles"
                    >
                      <IonIcon icon={ellipsisHorizontalOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. Alerta Nativa de Detalles de la Operación */}
        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header={selectedOp?.nave || 'Operación Portuaria'}
          subHeader={selectedOp ? `Sede: ${selectedOp.terminal} • SIO ENAPU` : ''}
          message={
            selectedOp
              ? `• ID Maniobra: #${selectedOp.id}\n• Tipo de Movimiento: ${selectedOp.tipo_mov}\n• Volumen de Carga: ${selectedOp.tm}\n• Estado Actual: ${selectedOp.estado}\n• Fecha de Operación: ${selectedOp.fecha}\n• Supervisor: Steven Cañete (ENAPU S.A.)`
              : ''
          }
          buttons={['Cerrar']}
        />
      </IonContent>
    </IonPage>
  );
};

export default Operaciones;
