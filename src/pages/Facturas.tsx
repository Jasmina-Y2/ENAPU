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
  receiptOutline,
  trendingUpOutline,
  personOutline,
} from 'ionicons/icons';

const Facturas: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const facturasDemo = [
    { id: 1, numero: 'F001-0004921', cliente: 'MAERSK PERU S.A.', fecha_emision: '2026-11-02', total: 'USD 42,500.00', moneda: 'USD', estado: 'Cobrada' },
    { id: 2, numero: 'F001-0004922', cliente: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.', fecha_emision: '2026-11-03', total: 'USD 38,200.00', moneda: 'USD', estado: 'Pendiente' },
    { id: 3, numero: 'F002-0001094', cliente: 'SOUTHERN PERU COPPER CORPORATION', fecha_emision: '2026-11-03', total: 'PEN 95,400.00', moneda: 'PEN', estado: 'Cobrada' },
    { id: 4, numero: 'F001-0004923', cliente: 'MEDITERRANEAN SHIPPING COMPANY', fecha_emision: '2026-11-01', total: 'USD 51,800.00', moneda: 'USD', estado: 'Cobrada' },
    { id: 5, numero: 'F003-0000854', cliente: 'MINERA CHINALCO PERU S.A.', fecha_emision: '2026-11-03', total: 'USD 27,600.00', moneda: 'USD', estado: 'Pendiente' },
  ];

  const filteredFacturas = facturasDemo.filter((f) =>
    f.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.estado.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Facturación</IonTitle>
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
              <IonIcon icon={receiptOutline} style={{ marginRight: '4px' }} />
              Finanzas SIA - Facturación
            </div>
            <h1 className="min-hero-title">Facturación</h1>
            <p className="min-hero-subtitle">
              Emisión de comprobantes electrónicos, control de cobranzas e integración con SUNAT
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Emitir Nueva Factura')}>
              <IonIcon slot="start" icon={addOutline} />
              Emitir Factura
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={receiptOutline} /> Facturado del Mes
            </div>
            <div className="min-kpi-value">USD 160.1K</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Total Servicios Liquidados
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={trendingUpOutline} /> Cobranza Efectiva
            </div>
            <div className="min-kpi-value">78.5%</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cumplimiento de Pago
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
          placeholder="Buscar por número de factura, cliente o estado de pago..."
          debounce={150}
        />

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          <table className="min-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>ID</th>
                <th style={{ width: '18%' }}>N° Factura</th>
                <th style={{ width: '34%' }}>Cliente / Razón Social</th>
                <th style={{ width: '14%' }}>Fecha</th>
                <th style={{ width: '14%' }}>Total</th>
                <th style={{ width: '12%' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredFacturas.map((f) => (
                <tr key={f.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{f.id}</span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', color: '#38bdf8', fontWeight: 600 }}>
                      {f.numero}
                    </span>
                  </td>
                  <td>
                    <strong style={{ color: '#0f172a' }}>{f.cliente}</strong>
                  </td>
                  <td>{f.fecha_emision}</td>
                  <td>
                    <span style={{ fontWeight: 600, color: '#f8fafc' }}>{f.total}</span>
                  </td>
                  <td>
                    <span
                      className={`min-badge ${
                        f.estado === 'Cobrada' ? 'min-badge-green' : 'min-badge-blue'
                      }`}
                    >
                      <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '4px' }} />
                      {f.estado}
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

export default Facturas;
