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
  peopleOutline,
  globeOutline,
  personOutline,
} from 'ionicons/icons';

const Clientes: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const clientesDemo = [
    { id: 1, ruc: '20100047218', razon_social: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.', pais: 'Perú', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 2, ruc: '20512836201', razon_social: 'MAERSK PERU S.A.', pais: 'Dinamarca', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 3, ruc: '20254053891', razon_social: 'MEDITERRANEAN SHIPPING COMPANY DEL PERU S.A.C.', pais: 'Suiza', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 4, ruc: '20305849204', razon_social: 'MINERA CHINALCO PERU S.A.', pais: 'Perú', tipo: 'Cliente Exportador', estado: 'Activo' },
    { id: 5, ruc: '20504938201', razon_social: 'SOUTHERN PERU COPPER CORPORATION', pais: 'Perú', tipo: 'Cliente Minero', estado: 'Activo' },
  ];

  const filteredClientes = clientesDemo.filter((c) =>
    c.razon_social.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.ruc.includes(searchTerm) ||
    c.tipo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Clientes y Navieras</IonTitle>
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
              <IonIcon icon={peopleOutline} style={{ marginRight: '4px' }} />
              Catálogos - Comercial
            </div>
            <h1 className="min-hero-title">Clientes y Navieras</h1>
            <p className="min-hero-subtitle">
              Padrón oficial de empresas navieras, agencias de aduana y clientes portuarios
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nuevo Cliente')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo Cliente
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={peopleOutline} /> Cartera Registrada
            </div>
            <div className="min-kpi-value">{clientesDemo.length} Empresas</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Clientes Habilitados
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={globeOutline} /> Líneas Navieras
            </div>
            <div className="min-kpi-value">3 Internacionales</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cobertura Global
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personOutline} /> Encargada de Módulo
            </div>
            <div className="min-kpi-value">Yazmin Llacua</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Asignación Oficial
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar cliente por RUC, razón social o tipo..."
          debounce={150}
        />

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          <table className="min-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>ID</th>
                <th style={{ width: '16%' }}>RUC</th>
                <th style={{ width: '38%' }}>Razón Social</th>
                <th style={{ width: '14%' }}>País</th>
                <th style={{ width: '14%' }}>Tipo</th>
                <th style={{ width: '10%' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredClientes.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{c.id}</span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', color: '#38bdf8' }}>{c.ruc}</span>
                  </td>
                  <td>
                    <strong style={{ color: '#0f172a' }}>{c.razon_social}</strong>
                  </td>
                  <td>{c.pais}</td>
                  <td>
                    <span className="min-badge min-badge-blue">{c.tipo}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '4px' }} />
                      {c.estado}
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

export default Clientes;
