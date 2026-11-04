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
  cubeOutline,
  boatOutline,
  personOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  scaleOutline,
  layersOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';

const TiposCarga: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCodigo, setFilterCodigo] = useState('todos');

  const tiposCargaDemo = [
    { id: 1, codigo: 'CONT', nombre: 'Contenedores (TEUs)', unidad_medida: 'TEU / Unidad', factor_estiba: '1.20', estado: 'Activo' },
    { id: 2, codigo: 'GR-SOL', nombre: 'Granel Sólido (Minerales / Granos)', unidad_medida: 'Tonelada Métrica (TM)', factor_estiba: '0.85', estado: 'Activo' },
    { id: 3, codigo: 'GR-LIQ', nombre: 'Granel Líquido (Hidrocarburos / Aceites)', unidad_medida: 'Barriles / TM', factor_estiba: '1.00', estado: 'Activo' },
    { id: 4, codigo: 'FRAC', nombre: 'Carga General / Fraccionada', unidad_medida: 'Bultos / TM', factor_estiba: '1.45', estado: 'Activo' },
    { id: 5, codigo: 'RO-RO', nombre: 'Carga Rodante (Vehículos / Maquinaria)', unidad_medida: 'Unidad Rodante', factor_estiba: '2.10', estado: 'Activo' },
  ];

  const filteredCargas = tiposCargaDemo.filter((c) => {
    const matchesSearch =
      c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.codigo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCodigo =
      filterCodigo === 'todos' || c.codigo.toLowerCase().includes(filterCodigo.toLowerCase());
    return matchesSearch && matchesCodigo;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Tipos de Carga</IonTitle>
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
            <h1 className="hub-title">Tipos de Carga</h1>
            <span className="hub-title-count">{tiposCargaDemo.length} Categorías</span>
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

            <IonButton className="hub-primary-btn" onClick={() => alert('Nuevo Tipo de Carga')}>
              <IonIcon slot="start" icon={addOutline} />
              + Nueva Carga
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Clasificación:
          </span>
          <div
            className={`hub-filter-chip ${filterCodigo === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('todos')}
          >
            Todas ({tiposCargaDemo.length})
          </div>
          <div
            className={`hub-filter-chip ${filterCodigo === 'cont' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('cont')}
          >
            <IonIcon icon={cubeOutline} /> Contenedores
          </div>
          <div
            className={`hub-filter-chip ${filterCodigo === 'gr' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('gr')}
          >
            <IonIcon icon={layersOutline} /> Graneles
          </div>
          <div
            className={`hub-filter-chip ${filterCodigo === 'ro-ro' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('ro-ro')}
          >
            <IonIcon icon={boatOutline} /> Rodante (Ro-Ro)
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={cubeOutline} /> Clasificación Oficial
            </div>
            <div className="min-kpi-value">{tiposCargaDemo.length} Tipos</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Estándar Portuario
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={boatOutline} /> Maniobras SIO
            </div>
            <div className="min-kpi-value">100% Homologado</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Factor Estiba
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Estándar de Manipuleo
            </div>
            <div className="min-kpi-value">Norma Portuaria</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Carga General y Granel
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Tipo de Carga y Código</div>
          <div className="hub-col-meta">Unidad de Medida</div>
          <div className="hub-col-status">Estado de Catálogo</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredCargas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron tipos de carga con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredCargas.map((c) => (
              <div className="hub-item-card" key={c.id}>
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={cubeOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{c.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={scaleOutline} style={{ fontSize: '13px' }} />
                      Código: {c.codigo} &bull; Factor Estiba: {c.factor_estiba} &bull; ID #{c.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={layersOutline} />
                        {c.unidad_medida}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} />
                        {c.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={() => alert(`Especificación de carga: ${c.nombre}`)}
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

export default TiposCarga;
