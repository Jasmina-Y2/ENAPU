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
  pricetagsOutline,
  shieldCheckmarkOutline,
  personOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  cashOutline,
  optionsOutline,
} from 'ionicons/icons';

const Servicios: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAplicacion, setFilterAplicacion] = useState('todos');

  const serviciosDemo = [
    { id: 1, codigo: 'SERV-01', nombre: 'Uso de Muelle por Eslora', tarifa: 'USD 0.85 / metro / hora', aplicacion: 'Por Nave', estado: 'Vigente' },
    { id: 2, codigo: 'SERV-02', nombre: 'Servicio de Remolcaje Portuario', tarifa: 'USD 450.00 / maniobra', aplicacion: 'Por Maniobra', estado: 'Vigente' },
    { id: 3, codigo: 'SERV-03', nombre: 'Servicio de Prácticos de Puerto', tarifa: 'USD 280.00 / maniobra', aplicacion: 'Por Maniobra', estado: 'Vigente' },
    { id: 4, codigo: 'SERV-04', nombre: 'Estiba y Desestiba de Granel', tarifa: 'USD 4.20 / TM', aplicacion: 'Por Carga', estado: 'Vigente' },
    { id: 5, codigo: 'SERV-05', nombre: 'Almacenamiento Temporal de TEUs', tarifa: 'USD 12.00 / día', aplicacion: 'Por Contenedor', estado: 'Vigente' },
  ];

  const filteredServicios = serviciosDemo.filter((s) => {
    const matchesSearch =
      s.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.aplicacion.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAplicacion =
      filterAplicacion === 'todos' || s.aplicacion.toLowerCase().includes(filterAplicacion.toLowerCase());
    return matchesSearch && matchesAplicacion;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Servicios y Tarifas</IonTitle>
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
            <h1 className="hub-title">Servicios y Tarifas</h1>
            <span className="hub-title-count">{serviciosDemo.length} Servicios</span>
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

            <IonButton className="hub-primary-btn" onClick={() => alert('Nuevo Servicio')}>
              <IonIcon slot="start" icon={addOutline} />
              + Nuevo Servicio
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Aplicación:
          </span>
          <div
            className={`hub-filter-chip ${filterAplicacion === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterAplicacion('todos')}
          >
            Todos ({serviciosDemo.length})
          </div>
          <div
            className={`hub-filter-chip ${filterAplicacion === 'nave' ? 'active' : ''}`}
            onClick={() => setFilterAplicacion('nave')}
          >
            <IonIcon icon={optionsOutline} /> Por Nave
          </div>
          <div
            className={`hub-filter-chip ${filterAplicacion === 'maniobra' ? 'active' : ''}`}
            onClick={() => setFilterAplicacion('maniobra')}
          >
            <IonIcon icon={optionsOutline} /> Por Maniobra
          </div>
          <div
            className={`hub-filter-chip ${filterAplicacion === 'carga' ? 'active' : ''}`}
            onClick={() => setFilterAplicacion('carga')}
          >
            <IonIcon icon={optionsOutline} /> Por Carga
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={pricetagsOutline} /> Tarifario Oficial SIA
            </div>
            <div className="min-kpi-value">{serviciosDemo.length} Servicios</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tarifas Vigentes
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Homologación
            </div>
            <div className="min-kpi-value">Moneda USD</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tarifa Base Portuaria
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Regulación Portuaria
            </div>
            <div className="min-kpi-value">Tarifas Aprobadas</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Normativa Vigente
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Servicio Portuario / Código</div>
          <div className="hub-col-meta">Tarifa Oficial</div>
          <div className="hub-col-status">Estado de Tarifa</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredServicios.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron servicios con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredServicios.map((s) => (
              <div className="hub-item-card" key={s.id}>
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={pricetagsOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{s.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={optionsOutline} style={{ fontSize: '13px' }} />
                      Código: {s.codigo} &bull; Aplicación: {s.aplicacion} &bull; ID #{s.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={cashOutline} />
                        {s.tarifa}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} />
                        {s.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={() => alert(`Tarifario del servicio: ${s.nombre}`)}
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

export default Servicios;
