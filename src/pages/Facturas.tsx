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
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  cashOutline,
  businessOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';

const Facturas: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('todos');

  const facturasDemo = [
    { id: 1, numero: 'F001-0004921', cliente: 'MAERSK PERU S.A.', fecha_emision: '2026-11-02', total: 'USD 42,500.00', moneda: 'USD', estado: 'Cobrada' },
    { id: 2, numero: 'F001-0004922', cliente: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.', fecha_emision: '2026-11-03', total: 'USD 38,200.00', moneda: 'USD', estado: 'Pendiente' },
    { id: 3, numero: 'F002-0001094', cliente: 'SOUTHERN PERU COPPER CORPORATION', fecha_emision: '2026-11-03', total: 'PEN 95,400.00', moneda: 'PEN', estado: 'Cobrada' },
    { id: 4, numero: 'F001-0004923', cliente: 'MEDITERRANEAN SHIPPING COMPANY', fecha_emision: '2026-11-01', total: 'USD 51,800.00', moneda: 'USD', estado: 'Cobrada' },
    { id: 5, numero: 'F003-0000854', cliente: 'MINERA CHINALCO PERU S.A.', fecha_emision: '2026-11-03', total: 'USD 27,600.00', moneda: 'USD', estado: 'Pendiente' },
  ];

  const filteredFacturas = facturasDemo.filter((f) => {
    const matchesSearch =
      f.numero.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.estado.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEstado =
      filterEstado === 'todos' || f.estado.toLowerCase() === filterEstado.toLowerCase();
    return matchesSearch && matchesEstado;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Facturación Portuaria</IonTitle>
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
            <h1 className="hub-title">Facturación Portuaria</h1>
            <span className="hub-title-count">{facturasDemo.length} Comprobantes</span>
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

            <IonButton className="hub-primary-btn" onClick={() => alert('Emitir Nueva Factura')}>
              <IonIcon slot="start" icon={addOutline} />
              + Emitir Factura
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Estado de Cobro:
          </span>
          <div
            className={`hub-filter-chip ${filterEstado === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterEstado('todos')}
          >
            Todas ({facturasDemo.length})
          </div>
          <div
            className={`hub-filter-chip ${filterEstado === 'cobrada' ? 'active' : ''}`}
            onClick={() => setFilterEstado('cobrada')}
          >
            <IonIcon icon={checkmarkCircleOutline} /> Cobradas
          </div>
          <div
            className={`hub-filter-chip ${filterEstado === 'pendiente' ? 'active' : ''}`}
            onClick={() => setFilterEstado('pendiente')}
          >
            <IonIcon icon={cashOutline} /> Pendientes
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={receiptOutline} /> Facturación del Mes
            </div>
            <div className="min-kpi-value">USD 160,100</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Facturación SIA
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={trendingUpOutline} /> Cobranza Efectiva
            </div>
            <div className="min-kpi-value">75% Recaudado</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Conciliado en Banco
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Control Contable
            </div>
            <div className="min-kpi-value">Validez SUNAT</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Liquidaciones SIA
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Comprobante y Cliente Naviero</div>
          <div className="hub-col-meta">Monto Total</div>
          <div className="hub-col-status">Estado de Cobro</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredFacturas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron facturas con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredFacturas.map((f) => (
              <div className="hub-item-card" key={f.id}>
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={receiptOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{f.numero}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={businessOutline} style={{ fontSize: '13px' }} />
                      Cliente: {f.cliente} &bull; Emisión: {f.fecha_emision} &bull; ID #{f.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={cashOutline} />
                        {f.total}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className={`min-badge ${f.estado === 'Cobrada' ? 'min-badge-green' : 'min-badge-blue'}`}>
                        <IonIcon icon={checkmarkCircleOutline} />
                        {f.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={() => alert(`Detalle del comprobante: ${f.numero}`)}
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

export default Facturas;
