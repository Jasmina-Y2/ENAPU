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
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  listOutline,
  shieldCheckmarkOutline,
  personOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  flagOutline,
  gitCommitOutline,
} from 'ionicons/icons';

const EstadosOperacion: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterOrden, setFilterOrden] = useState('todos');

  const estadosDemo = [
    { id: 1, codigo: 'PROG', nombre: 'Programado', descripcion: 'Nave confirmada con hora estimada de arribo (ETA)', orden: 1, estado: 'Activo' },
    { id: 2, codigo: 'ATR', nombre: 'En Atraque / Amarre', descripcion: 'Maniobra con remolcadores y prácticos en muelle', orden: 2, estado: 'Activo' },
    { id: 3, codigo: 'OPER', nombre: 'En Operación / Estiba', descripcion: 'Carga, descarga o transferencia de contenedores en curso', orden: 3, estado: 'Activo' },
    { id: 4, codigo: 'DES', nombre: 'En Desatraque', descripcion: 'Fin de operaciones y zarpe de muelle asignado', orden: 4, estado: 'Activo' },
    { id: 5, codigo: 'FIN', nombre: 'Completado y Liquidado', descripcion: 'Atención finalizada con registro de tiempos oficiales', orden: 5, estado: 'Activo' },
  ];

  const filteredEstados = estadosDemo.filter((e) => {
    const matchesSearch =
      e.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.descripcion.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterOrden === 'todos' || (filterOrden === 'activos' && e.estado === 'Activo');
    return matchesSearch && matchesFilter;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Estados de Operación</IonTitle>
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
            <h1 className="hub-title">Estados de Operación</h1>
            <span className="hub-title-count">{estadosDemo.length} Fases</span>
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

            <IonButton className="hub-primary-btn" onClick={() => alert('Nuevo Estado de Operación')}>
              <IonIcon slot="start" icon={addOutline} />
              + Nueva Fase
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Filtrar:
          </span>
          <div
            className={`hub-filter-chip ${filterOrden === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterOrden('todos')}
          >
            Todas las Fases ({estadosDemo.length})
          </div>
          <div
            className={`hub-filter-chip ${filterOrden === 'activos' ? 'active' : ''}`}
            onClick={() => setFilterOrden('activos')}
          >
            <IonIcon icon={checkmarkCircleOutline} /> Fases Homologadas SIO
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={listOutline} /> Ciclo de Maniobra
            </div>
            <div className="min-kpi-value">{estadosDemo.length} Fases</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Secuencia Oficial
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Flujo Cronológico SIO
            </div>
            <div className="min-kpi-value">100% Trazable</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tiempos de Atraque
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Control Operativo
            </div>
            <div className="min-kpi-value">Flujo Secuencial</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Bitácora Digital
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Fase Operativa / Descripción</div>
          <div className="hub-col-meta">Orden de Proceso</div>
          <div className="hub-col-status">Estado de Fase</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredEstados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron estados con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredEstados.map((e) => (
              <div className="hub-item-card" key={e.id}>
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={listOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{e.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={gitCommitOutline} style={{ fontSize: '13px' }} />
                      Código: {e.codigo} &bull; {e.descripcion} &bull; ID #{e.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={flagOutline} />
                        Fase {e.orden} de 5
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} />
                        {e.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={() => alert(`Detalles de la fase: ${e.nombre}`)}
                    >
                      <IonIcon icon={ellipsisHorizontalOutline} />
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

export default EstadosOperacion;
