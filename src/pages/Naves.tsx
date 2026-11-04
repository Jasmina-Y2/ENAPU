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
} from '@ionic/react';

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
            <IonBadge color="primary" style={{ marginRight: '16px', padding: '6px 10px', borderRadius: '6px' }}>
              SIGEP ENAPU
            </IonBadge>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        {/* 2. Hero de Página Minimalista */}
        <div className="min-page-hero">
          <div className="min-hero-title-group">
            <div className="min-hero-badge">Núcleo SIO • Flota</div>
            <h1 className="min-hero-title">Control de Naves</h1>
            <p className="min-hero-subtitle">
              Padrón de buques mercantes, portacontenedores, barcazas fluviales y números de matrícula IMO
            </p>
          </div>
          <div className="min-hero-actions">
            <button className="min-btn-outline" onClick={() => window.location.reload()}>
              ↻ Actualizar Lista
            </button>
            <button className="min-btn-primary" onClick={() => alert('Registrar Nueva Nave')}>
              + Registrar Nave
            </button>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">Flota Registrada</div>
            <div className="min-kpi-value">{navesDemo.length} Naves</div>
            <div className="min-kpi-sub">● Marítimas y Fluviales</div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">Capacidad Total</div>
            <div className="min-kpi-value">291,800 TRB</div>
            <div className="min-kpi-sub">● Tonelaje Bruto</div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">Encargado de Módulo</div>
            <div className="min-kpi-value">Steven Cañete</div>
            <div className="min-kpi-sub">● Asignación Oficial</div>
          </div>
        </div>

        {/* 4. Barra de Búsqueda Minimalista */}
        <div className="min-search-bar">
          <span className="min-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nombre de nave, número IMO o bandera..."
            className="min-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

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
                    <strong style={{ color: '#ffffff' }}>{n.nombre}</strong>
                  </td>
                  <td>{n.bandera}</td>
                  <td>
                    <span className="min-badge min-badge-blue">{n.tipo}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-green">● {n.estado}</span>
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
