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
  boatOutline,
  trendingUpOutline,
  personOutline,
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

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          <table className="min-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>ID</th>
                <th style={{ width: '28%' }}>Nave / Buque</th>
                <th style={{ width: '24%' }}>Terminal Portuario</th>
                <th style={{ width: '20%' }}>Tipo de Maniobra</th>
                <th style={{ width: '10%' }}>Carga</th>
                <th style={{ width: '10%' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredOperaciones.map((op) => (
                <tr key={op.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{op.id}</span>
                  </td>
                  <td>
                    <strong style={{ color: '#0f172a' }}>{op.nave}</strong>
                  </td>
                  <td>{op.terminal}</td>
                  <td>{op.tipo_mov}</td>
                  <td>
                    <span className="min-badge min-badge-blue">{op.tm}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '4px' }} />
                      {op.estado}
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

export default Operaciones;
