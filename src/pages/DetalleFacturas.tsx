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
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  cashOutline,
  layersOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';

const DetalleFacturas: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFactura, setFilterFactura] = useState('todos');

  const detallesDemo = [
    { id: 1, factura: 'F001-0004921', servicio: 'Uso de Muelle por Eslora', cantidad: '36 horas', precio_unit: 'USD 0.85', subtotal: 'USD 9,180.00' },
    { id: 2, factura: 'F001-0004921', servicio: 'Remolcaje Portuario', cantidad: '2 maniobras', precio_unit: 'USD 450.00', subtotal: 'USD 900.00' },
    { id: 3, factura: 'F001-0004921', servicio: 'Estiba Contenedores TEU', cantidad: '850 TEUs', precio_unit: 'USD 38.00', subtotal: 'USD 32,300.00' },
    { id: 4, factura: 'F001-0004922', servicio: 'Embarque Cobre a Granel', cantidad: '8,000 TM', precio_unit: 'USD 4.20', subtotal: 'USD 33,600.00' },
    { id: 5, factura: 'F002-0001094', servicio: 'Almacenamiento Temporal', cantidad: '12 días', precio_unit: 'PEN 150.00', subtotal: 'PEN 1,800.00' },
  ];

  const filteredDetalles = detallesDemo.filter((d) => {
    const matchesSearch =
      d.factura.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.servicio.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFactura =
      filterFactura === 'todos' || d.factura.toLowerCase().includes(filterFactura.toLowerCase());
    return matchesSearch && matchesFactura;
  });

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
        {/* 2. Encabezado de Página estilo Unity Hub (Projects Header) */}
        <div className="hub-page-header">
          <div className="hub-title-group">
            <h1 className="hub-title">Detalle de Facturas</h1>
            <span className="hub-title-count">{detallesDemo.length} Ítems</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => alert('Agregar Ítem a Factura')}>
              <IonIcon slot="start" icon={addOutline} />
              + Agregar Ítem
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Comprobante:
          </span>
          <div
            className={`hub-filter-chip ${filterFactura === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterFactura('todos')}
          >
            Todos ({detallesDemo.length})
          </div>
          <div
            className={`hub-filter-chip ${filterFactura === 'f001-0004921' ? 'active' : ''}`}
            onClick={() => setFilterFactura('f001-0004921')}
          >
            <IonIcon icon={receiptOutline} /> F001-0004921
          </div>
          <div
            className={`hub-filter-chip ${filterFactura === 'f001-0004922' ? 'active' : ''}`}
            onClick={() => setFilterFactura('f001-0004922')}
          >
            <IonIcon icon={receiptOutline} /> F001-0004922
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={documentTextOutline} /> Ítems Desglosados
            </div>
            <div className="min-kpi-value">{detallesDemo.length} Partidas</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tarificación Auditada
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={receiptOutline} /> Auditoría SIA
            </div>
            <div className="min-kpi-value">100% Conciliado</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Comprobantes SUNAT
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Tarificación
            </div>
            <div className="min-kpi-value">Partidas SIA</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Conciliación Oficial
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Servicio Liquidado y Factura</div>
          <div className="hub-col-meta">Cantidad / Tarifa</div>
          <div className="hub-col-status">Subtotal Liquidado</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredDetalles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron ítems con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredDetalles.map((d) => (
              <div className="hub-item-card" key={d.id}>
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={documentTextOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{d.servicio}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={receiptOutline} style={{ fontSize: '13px' }} />
                      Factura: {d.factura} &bull; Cantidad: {d.cantidad} &bull; Unitario: {d.precio_unit} &bull; ID #{d.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={layersOutline} />
                        {d.cantidad}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={cashOutline} />
                        {d.subtotal}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={() => alert(`Partida ${d.servicio} en ${d.factura}`)}
                    >
                      <IonIcon icon={ellipsisHorizontalOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default DetalleFacturas;
