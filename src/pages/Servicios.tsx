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
} from 'ionicons/icons';

const Servicios: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const serviciosDemo = [
    { id: 1, codigo: 'SERV-01', nombre: 'Uso de Muelle por Eslora', tarifa: 'USD 0.85 / metro / hora', aplicacion: 'Por Nave', estado: 'Vigente' },
    { id: 2, codigo: 'SERV-02', nombre: 'Servicio de Remolcaje Portuario', tarifa: 'USD 450.00 / maniobra', aplicacion: 'Por Maniobra', estado: 'Vigente' },
    { id: 3, codigo: 'SERV-03', nombre: 'Servicio de Prácticos de Puerto', tarifa: 'USD 280.00 / maniobra', aplicacion: 'Por Maniobra', estado: 'Vigente' },
    { id: 4, codigo: 'SERV-04', nombre: 'Estiba y Desestiba de Granel', tarifa: 'USD 4.20 / TM', aplicacion: 'Por Carga', estado: 'Vigente' },
    { id: 5, codigo: 'SERV-05', nombre: 'Almacenamiento Temporal de TEUs', tarifa: 'USD 12.00 / día', aplicacion: 'Por Contenedor', estado: 'Vigente' },
  ];

  const filteredServicios = serviciosDemo.filter((s) =>
    s.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        {/* 2. Hero de Página Minimalista con IonButton */}
        <div className="min-page-hero">
          <div className="min-hero-title-group">
            <div className="min-hero-badge">
              <IonIcon icon={pricetagsOutline} style={{ marginRight: '4px' }} />
              Finanzas SIA - Tarifario
            </div>
            <h1 className="min-hero-title">Servicios y Tarifas</h1>
            <p className="min-hero-subtitle">
              Catálogo oficial de tarifas portuarias aprobadas por OSITRAN y APN para ENAPU S.A.
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nuevo Servicio')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo Servicio
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={pricetagsOutline} /> Tarifas Aprobadas
            </div>
            <div className="min-kpi-value">{serviciosDemo.length} Servicios</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tarifario Vigente 2026
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Regulación
            </div>
            <div className="min-kpi-value">OSITRAN / APN</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Normativa Oficial
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personOutline} /> Encargada de Módulo
            </div>
            <div className="min-kpi-value">Khareliz Flores</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Asignación Oficial
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar por código o nombre de servicio portuario..."
          debounce={150}
        />

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          <table className="min-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>ID</th>
                <th style={{ width: '14%' }}>Código</th>
                <th style={{ width: '34%' }}>Nombre del Servicio</th>
                <th style={{ width: '24%' }}>Tarifa Oficial</th>
                <th style={{ width: '20%' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredServicios.map((s) => (
                <tr key={s.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{s.id}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-blue">{s.codigo}</span>
                  </td>
                  <td>
                    <strong style={{ color: '#0f172a' }}>{s.nombre}</strong>
                  </td>
                  <td>
                    <span style={{ color: '#38bdf8', fontWeight: 600 }}>{s.tarifa}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '4px' }} />
                      {s.estado}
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

export default Servicios;
