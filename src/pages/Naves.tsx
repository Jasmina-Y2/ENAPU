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
  navigateOutline,
  speedometerOutline,
  personOutline,
} from 'ionicons/icons';

const Naves: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const navesDemo = [
    { id: 1, imo: 'IMO 9632064', nombre: 'MAERSK DANUBE', bandera: 'Dinamarca', tipo: 'Portacontenedores', trb: '95,000 TRB', estado: 'Operativo' },
    { id: 2, imo: 'IMO 9529243', nombre: 'CSAV TOCONAO', bandera: 'Liberia', tipo: 'Granelero', trb: '82,500 TRB', estado: 'Operativo' },
    { id: 3, imo: 'IMO 9235282', nombre: 'MSC KATIE', bandera: 'Panamá', tipo: 'Portacontenedores', trb: '110,000 TRB', estado: 'Operativo' },
    { id: 4, imo: 'MAT-IQ-0492', nombre: 'BARCAZA LORETO II', bandera: 'Perú', tipo: 'Barcaza Fluvial', trb: '2,800 TRB', estado: 'Operativo' },
    { id: 5, imo: 'MAT-YU-1092', nombre: 'B/C HUALLAGA V', bandera: 'Perú', tipo: 'Carga General Fluvial', trb: '1,500 TRB', estado: 'En Mantenimiento' },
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

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          <table className="min-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>ID</th>
                <th style={{ width: '18%' }}>Matrícula IMO</th>
                <th style={{ width: '28%' }}>Nombre de Nave</th>
                <th style={{ width: '16%' }}>Bandera</th>
                <th style={{ width: '18%' }}>Tipo de Buque</th>
                <th style={{ width: '12%' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredNaves.map((n) => (
                <tr key={n.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{n.id}</span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', color: '#38bdf8' }}>{n.imo}</span>
                  </td>
                  <td>
                    <strong style={{ color: '#0f172a' }}>{n.nombre}</strong>
                  </td>
                  <td>{n.bandera}</td>
                  <td>
                    <span className="min-badge min-badge-blue">{n.tipo}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '4px' }} />
                      {n.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Naves;
