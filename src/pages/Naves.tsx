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
  navigateOutline,
  speedometerOutline,
  personOutline,
  flagOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  boatOutline,
  barcodeOutline,
} from 'ionicons/icons';

interface NaveDemo {
  id: number;
  imo: string;
  nombre: string;
  bandera: string;
  tipo: string;
  trb: string;
  estado: string;
}

const Naves: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('todos');
  const [selectedNave, setSelectedNave] = useState<NaveDemo | null>(null);
  const [showAlert, setShowAlert] = useState<boolean>(false);

  const navesDemo: NaveDemo[] = [
    { id: 1, imo: 'IMO 9632064', nombre: 'MAERSK DANUBE', bandera: 'Dinamarca', tipo: 'Portacontenedores', trb: '95,000 TRB', estado: 'Operativo' },
    { id: 2, imo: 'IMO 9529243', nombre: 'CSAV TOCONAO', bandera: 'Liberia', tipo: 'Granelero', trb: '82,500 TRB', estado: 'Operativo' },
    { id: 3, imo: 'IMO 9235282', nombre: 'MSC KATIE', bandera: 'Panamá', tipo: 'Portacontenedores', trb: '110,000 TRB', estado: 'Operativo' },
    { id: 4, imo: 'MAT-IQ-0492', nombre: 'BARCAZA LORETO II', bandera: 'Perú', tipo: 'Barcaza Fluvial', trb: '2,800 TRB', estado: 'Operativo' },
    { id: 5, imo: 'MAT-YU-1092', nombre: 'B/C HUALLAGA V', bandera: 'Perú', tipo: 'Carga General Fluvial', trb: '1,500 TRB', estado: 'Mantenimiento' },
  ];

  const abrirDetalle = (n: NaveDemo) => {
    setSelectedNave(n);
    setShowAlert(true);
  };

  const filteredNaves = navesDemo.filter((n) => {
    const matchesSearch =
      n.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.imo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.tipo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTipo =
      filterTipo === 'todos' || n.tipo.toLowerCase().includes(filterTipo.toLowerCase());
    return matchesSearch && matchesTipo;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Control de Naves</IonTitle>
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
            <h1 className="hub-title">Control de Naves</h1>
            <span className="hub-title-count">{navesDemo.length} Buques</span>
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

            <IonButton className="hub-primary-btn" onClick={() => alert('Registrar Nueva Nave')}>
              <IonIcon slot="start" icon={addOutline} />
              + Nueva Nave
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Tipo de Buque:
          </span>
          <div
            className={`hub-filter-chip ${filterTipo === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterTipo('todos')}
          >
            Todos ({navesDemo.length})
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'portacontenedores' ? 'active' : ''}`}
            onClick={() => setFilterTipo('portacontenedores')}
          >
            <IonIcon icon={boatOutline} /> Portacontenedores
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'granelero' ? 'active' : ''}`}
            onClick={() => setFilterTipo('granelero')}
          >
            <IonIcon icon={speedometerOutline} /> Granelero
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'fluvial' ? 'active' : ''}`}
            onClick={() => setFilterTipo('fluvial')}
          >
            <IonIcon icon={navigateOutline} /> Fluviales
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={navigateOutline} /> Padrón de Naves
            </div>
            <div className="min-kpi-value">{navesDemo.length} Buques</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Registro Autorizado
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={speedometerOutline} /> Flota Mayor TRB
            </div>
            <div className="min-kpi-value">110,000 TRB</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tonelaje Registro Bruto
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
          <div className="hub-col-name">Nave / Buque y Matrícula (Toca para ver detalles)</div>
          <div className="hub-col-meta">Bandera / Capacidad</div>
          <div className="hub-col-status">Estado Operativo</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredNaves.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron naves con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredNaves.map((n) => (
              <div
                className="hub-item-card"
                key={n.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(n)}
                title="Toca para desplegar los datos técnicos de la nave"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={boatOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{n.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={barcodeOutline} style={{ fontSize: '13px' }} />
                      {n.imo} &bull; Bandera: {n.bandera} &bull; Capacidad: {n.trb} &bull; ID #{n.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <span className="hub-col-meta">
                    <span className="min-chip min-chip-blue">
                      <IonIcon icon={flagOutline} />
                      {n.tipo}
                    </span>
                  </span>

                  <span className="hub-col-status">
                    <span className={`min-badge ${n.estado === 'Operativo' ? 'min-badge-green' : 'min-badge-gray'}`}>
                      <IonIcon icon={checkmarkCircleOutline} />
                      {n.estado}
                    </span>
                  </span>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirDetalle(n);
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

        {/* 7. Alerta Nativa de Detalles de la Nave */}
        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header={selectedNave?.nombre || 'Ficha de Nave'}
          subHeader={selectedNave ? `Matrícula: ${selectedNave.imo} • Bandera: ${selectedNave.bandera}` : ''}
          message={
            selectedNave
              ? `• ID Registro: #${selectedNave.id}\n• Tipo de Nave: ${selectedNave.tipo}\n• Capacidad de Carga: ${selectedNave.trb}\n• Estado Operativo: ${selectedNave.estado}\n• Encargado de Módulo: Steven Cañete (ENAPU S.A.)`
              : ''
          }
          buttons={['Cerrar']}
        />
      </IonContent>
    </IonPage>
  );
};

export default Naves;
