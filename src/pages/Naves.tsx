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
  navigateOutline,
  speedometerOutline,
  personOutline,
  flagOutline,
  chevronForwardOutline,
  barcodeOutline,
  boatOutline,
} from 'ionicons/icons';

const Naves: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const navesDemo = [
    { id: 1, imo: 'IMO 9632064', nombre: 'MAERSK DANUBE', bandera: 'Dinamarca', tipo: 'Portacontenedores', trb: '95,000 TRB', estado: 'Operativo' },
    { id: 2, imo: 'IMO 9529243', nombre: 'CSAV TOCONAO', bandera: 'Liberia', tipo: 'Granelero', trb: '82,500 TRB', estado: 'Operativo' },
    { id: 3, imo: 'IMO 9235282', nombre: 'MSC KATIE', bandera: 'Panamá', tipo: 'Portacontenedores', trb: '110,000 TRB', estado: 'Operativo' },
    { id: 4, imo: 'MAT-IQ-0492', nombre: 'BARCAZA LORETO II', bandera: 'Perú', tipo: 'Barcaza Fluvial', trb: '2,800 TRB', estado: 'Operativo' },
    { id: 5, imo: 'MAT-YU-1092', nombre: 'B/C HUALLAGA V', bandera: 'Perú', tipo: 'Carga General Fluvial', trb: '1,500 TRB', estado: 'Mantenimiento' },
  ];

  const filteredNaves = navesDemo.filter((n) =>
    n.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.imo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    n.tipo.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        {/* 2. Hero de Página Minimalista con IonButton */}
        <div className="min-page-hero">
          <div className="min-hero-title-group">
            <div className="min-hero-badge">
              <IonIcon icon={navigateOutline} style={{ marginRight: '4px' }} />
              Núcleo SIO - Flota
            </div>
            <h1 className="min-hero-title">Control de Naves</h1>
            <p className="min-hero-subtitle">
              Padrón de buques mercantes, portacontenedores, barcazas fluviales y números de matrícula IMO
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Registrar Nueva Nave')}>
              <IonIcon slot="start" icon={addOutline} />
              Registrar Nave
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={navigateOutline} /> Flota Registrada
            </div>
            <div className="min-kpi-value">{navesDemo.length} Naves</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Marítimas y Fluviales
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={speedometerOutline} /> Capacidad Total
            </div>
            <div className="min-kpi-value">291,800 TRB</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tonelaje Bruto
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
          placeholder="Buscar por nombre de nave, número IMO o bandera..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            {filteredNaves.map((n) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={n.id} style={{ padding: '8px' }}>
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
                            {n.nombre}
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
                            <IonIcon icon={flagOutline} style={{ fontSize: '13px' }} />
                            Bandera: {n.bandera}
                          </IonCardSubtitle>
                        </div>
                      </div>

                      {/* Estado */}
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                        {n.estado}
                      </span>
                    </div>
                  </IonCardHeader>

                  <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                    {/* Matrícula y Tipo */}
                    <div style={{ fontSize: '0.82rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <IonIcon icon={barcodeOutline} style={{ color: '#0c66e4' }} />
                      Matrícula: <strong style={{ color: '#0f172a' }}>{n.imo}</strong>
                    </div>

                    <div className="min-card-meta-chips">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={navigateOutline} />
                        {n.tipo}
                      </span>
                      <span className="min-chip">
                        <IonIcon icon={speedometerOutline} />
                        {n.trb}
                      </span>
                      <span className="min-chip" style={{ marginLeft: 'auto' }}>
                        ID #{n.id}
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
                      onClick={() => alert(`Ficha técnica de ${n.nombre}`)}
                    >
                      Ver Ficha de Nave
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

export default Naves;
