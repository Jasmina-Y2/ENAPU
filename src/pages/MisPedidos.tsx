import React, { useMemo, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonModal,
  IonPage,
  IonSearchbar,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  bagCheckOutline,
  checkmarkCircleOutline,
  closeOutline,
  eyeOutline,
  phonePortraitOutline,
  receiptOutline,
  storefrontOutline,
  timeOutline,
} from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { Pedido, useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import './Ecommerce.css';

const MisPedidos: React.FC = () => {
  const navigate = useNavigate();
  const { t, tr } = useLanguage();
  const { pedidos, marcarPedidoPagado } = useCart();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPedido, setSelectedPedido] = useState<Pedido | null>(null);
  const [yapeCode, setYapeCode] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const filteredPedidos = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return pedidos;
    return pedidos.filter(
      (p) =>
        p.numeroOrden.toLowerCase().includes(q) ||
        p.numeroFactura.toLowerCase().includes(q) ||
        p.cliente.toLowerCase().includes(q) ||
        p.metodoPago.toLowerCase().includes(q)
    );
  }, [pedidos, searchTerm]);

  const pagadosCount = pedidos.filter((p) => p.estado !== 'Pendiente de Pago (Yape)').length;
  const pendientesYapeCount = pedidos.filter((p) => p.estado === 'Pendiente de Pago (Yape)').length;

  const getStatusClass = (estado: Pedido['estado']) => {
    if (estado === 'Pendiente de Pago (Yape)') return 'pending-yape';
    if (estado === 'Facturado') return 'invoiced';
    return 'paid';
  };

  const handleConfirmarYape = (pedido: Pedido) => {
    const ref = yapeCode.trim() || `YAPE-${Math.floor(100000 + Math.random() * 900000)}`;
    marcarPedidoPagado(pedido.id, ref);
    setSelectedPedido((prev) =>
      prev && prev.id === pedido.id
        ? { ...prev, estado: 'Pagado', referenciaPago: ref }
        : prev
    );
    setYapeCode('');
    setToastMsg(`Pago Yape confirmado para ${pedido.numeroOrden}`);
    setShowToast(true);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Mis Pedidos', 'My Orders')}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="ecom-header-cart-btn"
              onClick={() => navigate('/tienda')}
            >
              <IonIcon icon={storefrontOutline} />
              <span>{tr("Catálogo")}</span>
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ecom-page-content">
        <div className="ecom-container">
          <div className="ecom-hero">
            <div>
              <h1 className="ecom-hero-title">{tr("Historial de Pedidos E-Commerce")}</h1>
              <p className="ecom-hero-sub">
                {tr("Consulta tus órdenes generadas, comprobantes vinculados a Facturación y valida pagos pendientes de Yape.")} </p>
            </div>
            <div className="ecom-hero-actions">
              <button
                type="button"
                className="ecom-secondary-btn"
                onClick={() => navigate('/facturas')}
              >
                <IonIcon icon={receiptOutline} />
                <span>{tr("Ver Facturación")}</span>
              </button>
            </div>
          </div>

          <div className="ecom-kpi-grid">
            <div className="ecom-kpi-card">
              <div className="ecom-kpi-icon">
                <IonIcon icon={bagCheckOutline} />
              </div>
              <div>
                <span className="ecom-kpi-label">{tr("Total de Pedidos")}</span>
                <span className="ecom-kpi-value">{pedidos.length}</span>
              </div>
            </div>
            <div className="ecom-kpi-card">
              <div className="ecom-kpi-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
                <IonIcon icon={checkmarkCircleOutline} />
              </div>
              <div>
                <span className="ecom-kpi-label">{tr("Pagados / Facturados")}</span>
                <span className="ecom-kpi-value">{pagadosCount}</span>
              </div>
            </div>
            <div className="ecom-kpi-card">
              <div className="ecom-kpi-icon" style={{ background: '#faf5ff', color: '#742284' }}>
                <IonIcon icon={timeOutline} />
              </div>
              <div>
                <span className="ecom-kpi-label">{tr("Pendientes Yape")}</span>
                <span className="ecom-kpi-value">{pendientesYapeCount}</span>
              </div>
            </div>
          </div>

          <div className="ecom-toolbar-card" style={{ paddingBottom: '10px' }}>
            <IonSearchbar
              className="ecom-searchbar"
              style={{ marginBottom: 0 }}
              placeholder={tr("Buscar por orden, factura, cliente o método de pago...")}
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value || '')}
            />
          </div>

          {filteredPedidos.length === 0 ? (
            <div className="ecom-empty-box">
              <h3 style={{ color: '#0f172a', margin: '0 0 6px 0' }}>{tr("Aún no hay pedidos registrados")}</h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem' }}>
                {tr("Agrega servicios desde el catálogo y confirma una orden para verla aquí.")} </p>
              <button
                type="button"
                className="ecom-primary-btn"
                style={{ width: 'auto', padding: '0 20px' }}
                onClick={() => navigate('/tienda')}
              >
                {tr("Explorar Catálogo")} </button>
            </div>
          ) : (
            <div className="ecom-orders-list">
              {filteredPedidos.map((pedido) => (
                <div key={pedido.id} className="ecom-order-card">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{pedido.numeroOrden}</strong>
                      <span className={`ecom-order-status ${getStatusClass(pedido.estado)}`}>
                        {pedido.estado}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.84rem', color: '#475569', marginTop: '4px' }}>
                      {pedido.cliente} &bull; Comprobante: <strong>{pedido.numeroFactura}</strong> &bull; {pedido.fecha}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                      {tr("Método:")} {pedido.metodoPago}
                      {pedido.referenciaPago ? ` (Ref: ${pedido.referenciaPago})` : ''} &bull; {pedido.items.length} {tr("servicio(s)")} </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '0.72rem', color: '#64748b', display: 'block' }}>{tr("Total")}</span>
                      <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>
                        USD {pedido.total.toFixed(2)}
                      </strong>
                    </div>
                    <button
                      type="button"
                      className="ecom-secondary-btn"
                      onClick={() => setSelectedPedido(pedido)}
                    >
                      <IonIcon icon={eyeOutline} />
                      <span>{tr("Detalle")}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <IonModal isOpen={!!selectedPedido} onDidDismiss={() => setSelectedPedido(null)}>
          {selectedPedido && (
            <div style={{ padding: '20px', height: '100%', overflowY: 'auto', background: '#f8fafc' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                  {tr("Orden")} {selectedPedido.numeroOrden}
                </h2>
                <button
                  type="button"
                  className="ecom-secondary-btn"
                  onClick={() => setSelectedPedido(null)}
                >
                  <IonIcon icon={closeOutline} />
                  <span>{tr("Cerrar")}</span>
                </button>
              </div>

              <div className="ecom-panel" style={{ marginBottom: '14px' }}>
                <div className="ecom-summary-line">
                  <span>{tr("Cliente")}</span>
                  <strong>{selectedPedido.cliente}</strong>
                </div>
                {selectedPedido.ruc && (
                  <div className="ecom-summary-line">
                    <span>RUC</span>
                    <span>{selectedPedido.ruc}</span>
                  </div>
                )}
                <div className="ecom-summary-line">
                  <span>{tr("Factura asociada")}</span>
                  <strong>{selectedPedido.numeroFactura}</strong>
                </div>
                <div className="ecom-summary-line">
                  <span>{tr("Método de pago")}</span>
                  <strong>{selectedPedido.metodoPago}</strong>
                </div>
                <div className="ecom-summary-line">
                  <span>{tr("Estado")}</span>
                  <span className={`ecom-order-status ${getStatusClass(selectedPedido.estado)}`}>
                    {selectedPedido.estado}
                  </span>
                </div>
                {selectedPedido.notas && (
                  <div className="ecom-summary-line">
                    <span>{tr("Notas")}</span>
                    <span>{selectedPedido.notas}</span>
                  </div>
                )}
              </div>

              <div className="ecom-panel" style={{ marginBottom: '14px' }}>
                <h3 className="ecom-panel-title">{tr("Detalle de Servicios")}</h3>
                {selectedPedido.items.map((item) => (
                  <div key={item.id} className="ecom-summary-line">
                    <span>
                      {item.nombre} ({item.cantidad} x USD {item.precio.toFixed(2)})
                    </span>
                    <strong>USD {item.subtotal.toFixed(2)}</strong>
                  </div>
                ))}
                <div className="ecom-summary-line" style={{ borderTop: '1px solid #f1f5f9', paddingTop: '8px' }}>
                  <span>{tr("Subtotal")}</span>
                  <span>USD {selectedPedido.subtotal.toFixed(2)}</span>
                </div>
                <div className="ecom-summary-line">
                  <span>IGV (18%)</span>
                  <span>USD {selectedPedido.igv.toFixed(2)}</span>
                </div>
                <div className="ecom-summary-total">
                  <span>{tr("Total")}</span>
                  <span>USD {selectedPedido.total.toFixed(2)}</span>
                </div>
              </div>

              {selectedPedido.estado === 'Pendiente de Pago (Yape)' && (
                <div className="ecom-yape-banner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '8px' }}>
                    <IonIcon icon={phonePortraitOutline} />
                    <span>{tr("Validar Pago Yape")}</span>
                  </div>
                  <input
                    type="text"
                    className="ecom-input"
                    value={yapeCode}
                    onChange={(e) => setYapeCode(e.target.value)}
                    placeholder={tr("Código de operación Yape")}
                  />
                  <button
                    type="button"
                    className="ecom-primary-btn"
                    style={{ background: '#742284' }}
                    onClick={() => handleConfirmarYape(selectedPedido)}
                  >
                    {tr("Marcar como Pagado con Yape")} </button>
                </div>
              )}
            </div>
          )}
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2000}
          position="bottom"
        />
      </IonContent>
    </IonPage>
  );
};

export default MisPedidos;
