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
  IonModal,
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
  closeOutline,
  calendarOutline,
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
  const [showModal, setShowModal] = useState<boolean>(false);

  const operacionesDemo: OperacionDemo[] = [
    { id: 101, nave: 'B/M MAERSK DANUBE', terminal: 'Terminal Portuario Callao', tipo_mov: 'Descarga Contenedores', tm: '14,250 TM', estado: 'En Operación', fecha: '2026-11-03' },
    { id: 102, nave: 'B/M CSAV TOCONAO', terminal: 'Terminal Portuario Ilo', tipo_mov: 'Embarque Cobre a Granel', tm: '22,400 TM', estado: 'En Atraque', fecha: '2026-11-03' },
    { id: 103, nave: 'BARCAZA LORETO II', terminal: 'Terminal Portuario Iquitos', tipo_mov: 'Descarga Carga General', tm: '3,800 TM', estado: 'Completado', fecha: '2026-11-02' },
    { id: 104, nave: 'B/M MSC KATIE', terminal: 'Terminal Portuario Callao', tipo_mov: 'Transferencia TEUs', tm: '18,900 TM', estado: 'Programado', fecha: '2026-11-04' },
    { id: 105, nave: 'B/C HUALLAGA V', terminal: 'Terminal Portuario Yurimaguas', tipo_mov: 'Carga Fraccionada', tm: '1,950 TM', estado: 'En Operación', fecha: '2026-11-03' },
  ];

  const abrirDetalle = (op: OperacionDemo) => {
    setSelectedOp(op);
    setShowModal(true);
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
          <div className="hub-col-name">Nave / Buque y Terminal (Toca para abrir detalles)</div>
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
                title="Toca para abrir la ficha de maniobra"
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
                      title="Abrir ficha detallada"
                    >
                      <IonIcon icon={ellipsisHorizontalOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL ELEGANTE DE DETALLES DE OPERACIÓN PORTUARIA */}
        <IonModal
          isOpen={showModal}
          onDidDismiss={() => setShowModal(false)}
          initialBreakpoint={0.75}
          breakpoints={[0, 0.5, 0.75, 1]}
          style={{
            '--border-radius': '18px',
          }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            {/* Header del Modal */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '16px',
                borderBottom: '1px solid #e2e8f0',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    color: '#0c66e4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    flexShrink: 0,
                  }}
                >
                  <IonIcon icon={boatOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    Bitácora de Maniobra SIO
                  </div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' }}>
                    {selectedOp?.nave}
                  </h2>
                </div>
              </div>

              <IonButton fill="clear" color="medium" onClick={() => setShowModal(false)} style={{ '--padding-start': '6px', '--padding-end': '6px' }}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedOp && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Terminal Asignado
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                      {selectedOp.terminal}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Tipo de Movimiento
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0c66e4' }}>
                      {selectedOp.tipo_mov}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Carga Movilizada
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
                      {selectedOp.tm}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Estado de Maniobra
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <IonIcon icon={checkmarkCircleOutline} />
                      {selectedOp.estado}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={personOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>
                      Supervisor de Muelle
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                      Steven Cañete &bull; ENAPU S.A.
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      Fecha programada: {selectedOp.fecha} &bull; Operación #{selectedOp.id}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowModal(false)} style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    Cerrar
                  </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }} onClick={() => alert(`Bitácora de tiempos generada para ${selectedOp.nave}`)}>
                    Generar Bitácora SIO
                  </IonButton>
                </div>
              </div>
            )}
          </div>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Operaciones;
