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
  receiptOutline,
  trendingUpOutline,
  personOutline,
  cashOutline,
  chevronForwardOutline,
  calendarOutline,
  businessOutline,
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

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            {filteredFacturas.map((f) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={f.id} style={{ padding: '8px' }}>
                <IonCard className="min-terminal-card">
                  <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                    <div className="min-card-header-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="min-card-avatar">
                          <IonIcon icon={receiptOutline} />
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
                            {f.numero}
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
                            <IonIcon icon={businessOutline} style={{ fontSize: '13px' }} />
                            {f.cliente}
                          </IonCardSubtitle>
                        </div>
                      </div>

                      {/* Estado */}
                      <span className={`min-badge ${f.estado === 'Cobrada' ? 'min-badge-green' : 'min-badge-blue'}`}>
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                        {f.estado}
                      </span>
                    </div>
                  </IonCardHeader>

                  <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                    {/* Fecha y Monto */}
                    <div style={{ fontSize: '0.82rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <IonIcon icon={calendarOutline} style={{ color: '#0c66e4' }} />
                      Emisión: {f.fecha_emision} &bull; Total: <strong style={{ color: '#0c66e4', fontSize: '0.95rem' }}>{f.total}</strong>
                    </div>

                    <div className="min-card-meta-chips">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={cashOutline} />
                        Moneda: {f.moneda}
                      </span>
                      <span className="min-chip" style={{ marginLeft: 'auto' }}>
                        ID #{f.id}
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
                      onClick={() => alert(`Visualizar comprobante electrónico ${f.numero}`)}
                    >
                      Ver Factura Electrónica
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

export default Facturas;
