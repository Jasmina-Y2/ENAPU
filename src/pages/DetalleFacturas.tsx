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
  documentTextOutline,
  receiptOutline,
  personOutline,
  cashOutline,
  chevronForwardOutline,
  layersOutline,
} from 'ionicons/icons';

const DetalleFacturas: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const detallesDemo = [
    { id: 1, factura: 'F001-0004921', servicio: 'Uso de Muelle por Eslora', cantidad: '36 horas', precio_unit: 'USD 0.85', subtotal: 'USD 9,180.00' },
    { id: 2, factura: 'F001-0004921', servicio: 'Remolcaje Portuario', cantidad: '2 maniobras', precio_unit: 'USD 450.00', subtotal: 'USD 900.00' },
    { id: 3, factura: 'F001-0004921', servicio: 'Estiba Contenedores TEU', cantidad: '850 TEUs', precio_unit: 'USD 38.00', subtotal: 'USD 32,300.00' },
    { id: 4, factura: 'F001-0004922', servicio: 'Embarque Cobre a Granel', cantidad: '8,000 TM', precio_unit: 'USD 4.20', subtotal: 'USD 33,600.00' },
    { id: 5, factura: 'F002-0001094', servicio: 'Almacenamiento Temporal', cantidad: '12 días', precio_unit: 'PEN 150.00', subtotal: 'PEN 1,800.00' },
  ];

  const filteredDetalles = detallesDemo.filter((d) =>
    d.factura.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.servicio.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Detalle de Facturas</IonTitle>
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
              <IonIcon icon={documentTextOutline} style={{ marginRight: '4px' }} />
              Finanzas SIA - Desglose
            </div>
            <h1 className="min-hero-title">Detalle de Facturas</h1>
            <p className="min-hero-subtitle">
              Desglose pormenorizado de ítems, cantidades, horas de uso y tarifas liquidadas por nave
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nuevo Ítem de Detalle')}>
              <IonIcon slot="start" icon={addOutline} />
              Agregar Item
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={documentTextOutline} /> Items Liquidados
            </div>
            <div className="min-kpi-value">{detallesDemo.length} Registros</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> En Facturación Activa
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={receiptOutline} /> Control Arancelario
            </div>
            <div className="min-kpi-value">SIA Finanzas</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Validación Automática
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
          placeholder="Buscar por número de factura o servicio liquidado..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            {filteredDetalles.map((d) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={d.id} style={{ padding: '8px' }}>
                <IonCard className="min-terminal-card">
                  <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                    <div className="min-card-header-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="min-card-avatar">
                          <IonIcon icon={documentTextOutline} />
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
                            {d.servicio}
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
                            <IonIcon icon={receiptOutline} style={{ fontSize: '13px' }} />
                            Factura: {d.factura}
                          </IonCardSubtitle>
                        </div>
                      </div>

                      {/* Monto Subtotal */}
                      <span className="min-badge min-badge-green" style={{ fontSize: '0.82rem' }}>
                        {d.subtotal}
                      </span>
                    </div>
                  </IonCardHeader>

                  <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                    {/* Cantidad y Precio Unitario */}
                    <div style={{ fontSize: '0.82rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <IonIcon icon={cashOutline} style={{ color: '#0c66e4' }} />
                      Tarifa: {d.precio_unit} &bull; Cantidad: <strong style={{ color: '#0f172a' }}>{d.cantidad}</strong>
                    </div>

                    <div className="min-card-meta-chips">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={layersOutline} />
                        Ítem #{d.id}
                      </span>
                      <span className="min-chip" style={{ marginLeft: 'auto' }}>
                        {d.factura}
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
                      onClick={() => alert(`Auditoría de liquidación: ${d.servicio} (${d.subtotal})`)}
                    >
                      Auditar Liquidación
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

export default DetalleFacturas;
