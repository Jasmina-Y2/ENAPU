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
  documentTextOutline,
  receiptOutline,
  personOutline,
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

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          <table className="min-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>ID</th>
                <th style={{ width: '20%' }}>Factura Asociada</th>
                <th style={{ width: '36%' }}>Servicio Liquidado</th>
                <th style={{ width: '16%' }}>Cantidad / Unidad</th>
                <th style={{ width: '20%', textAlign: 'right' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {filteredDetalles.map((d) => (
                <tr key={d.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{d.id}</span>
                  </td>
                  <td>
                    <span style={{ fontFamily: 'monospace', color: '#38bdf8', fontWeight: 600 }}>
                      {d.factura}
                    </span>
                  </td>
                  <td>
                    <strong style={{ color: '#0f172a' }}>{d.servicio}</strong>
                  </td>
                  <td>{d.cantidad}</td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ fontWeight: 600, color: '#10b981' }}>{d.subtotal}</span>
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

export default DetalleFacturas;
