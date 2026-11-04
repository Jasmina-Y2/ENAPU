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
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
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
  calendarOutline,
  layersOutline,
} from 'ionicons/icons';

const Operaciones: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const operacionesDemo = [
    { id: 101, nave: 'B/M MAERSK DANUBE', terminal: 'Terminal Portuario Callao', tipo_mov: 'Descarga Contenedores', tm: '14,250 TM', estado: 'En Operación', fecha: '2026-11-03' },
    { id: 102, nave: 'B/M CSAV TOCONAO', terminal: 'Terminal Portuario Ilo', tipo_mov: 'Embarque Cobre a Granel', tm: '22,400 TM', estado: 'En Atraque', fecha: '2026-11-03' },
    { id: 103, nave: 'BARCAZA LORETO II', terminal: 'Terminal Portuario Iquitos', tipo_mov: 'Descarga Carga General', tm: '3,800 TM', estado: 'Completado', fecha: '2026-11-02' },
    { id: 104, nave: 'B/M MSC KATIE', terminal: 'Terminal Portuario Callao', tipo_mov: 'Transferencia TEUs', tm: '18,900 TM', estado: 'Programado', fecha: '2026-11-04' },
    { id: 105, nave: 'B/C HUALLAGA V', terminal: 'Terminal Portuario Yurimaguas', tipo_mov: 'Carga Fraccionada', tm: '1,950 TM', estado: 'En Operación', fecha: '2026-11-03' },
  ];

  const filteredOperaciones = operacionesDemo.filter((op) =>
    op.nave.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.terminal.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.tipo_mov.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.estado.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        {/* 2. Hero de Página Minimalista con IonButton */}
        <div className="min-page-hero">
          <div className="min-hero-title-group">
            <div className="min-hero-badge">
              <IonIcon icon={boatOutline} style={{ marginRight: '4px' }} />
              Núcleo SIO - Movimientos
            </div>
            <h1 className="min-hero-title">Operaciones Portuarias</h1>
            <p className="min-hero-subtitle">
              Registro del ciclo de maniobras, atraque, desatraque, estiba y movimiento de carga en muelles
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nueva Operación')}>
              <IonIcon slot="start" icon={addOutline} />
              Nueva Operación
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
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

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar por nave, terminal o tipo de maniobra..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            {filteredOperaciones.map((op) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={op.id} style={{ padding: '8px' }}>
                <IonCard className="min-terminal-card">
                  <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                    <div className="min-card-header-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="min-card-avatar">
                          <IonIcon icon={boatOutline} />
                        </div>
                        <div>
                          <IonCardTitle
                            style={{
                              fontSize: '1.05rem',
                              fontWeight: 700,
                              color: '#0f172a',
                              letterSpacing: '-0.2px',
                              margin: 0,
                            }}
                          >
                            {op.nave}
                          </IonCardTitle>
                          <IonCardSubtitle
                            style={{
                              fontSize: '0.8rem',
                              color: '#64748b',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              marginTop: '3px',
                            }}
                          >
                            <IonIcon icon={locationOutline} style={{ fontSize: '13px' }} />
                            {op.terminal}
                          </IonCardSubtitle>
                        </div>
                      </div>

                      {/* Estado */}
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                        {op.estado}
                      </span>
                    </div>
                  </IonCardHeader>

                  <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                    {/* Maniobra y Fecha */}
                    <div style={{ fontSize: '0.82rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <IonIcon icon={calendarOutline} style={{ color: '#0c66e4' }} />
                      Fecha: {op.fecha} &bull; <strong style={{ color: '#0f172a' }}>{op.tipo_mov}</strong>
                    </div>

                    <div className="min-card-meta-chips">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={layersOutline} />
                        Carga: {op.tm}
                      </span>
                      <span className="min-chip" style={{ marginLeft: 'auto' }}>
                        Operación #{op.id}
                      </span>
                    </div>

                    {/* Botón Táctil */}
                    <IonButton
                      fill="clear"
                      color="primary"
                      expand="block"
                      style={{
                        marginTop: '12px',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        '--padding-start': '0',
                        '--padding-end': '0',
                      }}
                      onClick={() => alert(`Bitácora de maniobra para ${op.nave}`)}
                    >
                      Monitorear Maniobra
                      <IonIcon slot="end" icon={chevronForwardOutline} />
                    </IonButton>
                  </IonCardContent>
                </IonCard>
              </IonCol>
            ))}
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Operaciones;
