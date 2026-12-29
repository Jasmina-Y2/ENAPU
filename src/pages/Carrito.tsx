import React, { useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  arrowBackOutline,
  cardOutline,
  cartOutline,
  checkmarkCircleOutline,
  cloudUploadOutline,
  copyOutline,
  phonePortraitOutline,
  receiptOutline,
  trashOutline,
} from 'ionicons/icons';
import { useNavigate } from 'react-router-dom';
import { CULQI_CONFIG, ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { MetodoPago, useCart } from '../context/CartContext';
import {
  abrirCulqiCheckout,
  cobrarTokenCulqiEnBackend,
  isCulqiLiveMode,
} from '../utils/culqi';
import './Ecommerce.css';

const Carrito: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, tr } = useLanguage();
  const { items, totalItems, subtotal, igv, total, updateQuantity, removeItem, clearCart, checkout } = useCart();

  const [cliente, setCliente] = useState(user?.nombres_apellidos || 'MAERSK PERU S.A.');
  const [ruc, setRuc] = useState(user?.ruc || '');
  const [notas, setNotas] = useState('');
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('Pago Online Culqi');
  const [monedaPago, setMonedaPago] = useState<'PEN' | 'USD'>('PEN');
  const [referenciaPago, setReferenciaPago] = useState('');
  const [comprobanteUrl, setComprobanteUrl] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const totalPenEstimado = Number((total * CULQI_CONFIG.usdToPenRate).toFixed(2));
  const amountToPay = monedaPago === 'USD' ? Number(total.toFixed(2)) : totalPenEstimado;
  const payCurrPrefix = monedaPago === 'USD' ? 'USD' : 'S/';

  const notify = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const copiarDatoPago = (valor: string, etiqueta: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(valor).catch(() => {});
    }
    notify(`${etiqueta} copiado: ${valor}`);
  };

  const handleUploadProof = async (file: File) => {
    setUploadingProof(true);
    try {
      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
        reader.readAsDataURL(file);
      });

      const resp = await fetch(`${ENDPOINTS.UPLOAD}/documento/${user?.id_usuario || Date.now()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64: dataUrl,
          filename: file.name,
          mimeType: file.type || 'image/jpeg',
        }),
      }).then((r) => r.json());

      setComprobanteUrl(resp?.success && resp.url ? String(resp.url) : dataUrl);
      notify(tr("Captura de pago cargada correctamente"));
    } catch {
      notify(tr("No se pudo cargar la captura seleccionada"));
    } finally {
      setUploadingProof(false);
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!cliente.trim()) {
      notify(tr("Ingresa la razón social"));
      return;
    }

    if (metodoPago !== 'Pago Online Culqi' && !comprobanteUrl) {
      notify(tr("Debes subir la captura del pago para confirmar; también puedes pagar en línea con Culqi."));
      return;
    }

    if (metodoPago === 'Pago Online Culqi') {
      try {
        const tokenRes = await abrirCulqiCheckout({
          title: `ENAPU - ${cliente.trim()}`,
          amount: amountToPay,
          currency: monedaPago,
        });
        setSubmitting(true);
        const chargeRes = await cobrarTokenCulqiEnBackend({
          tokenId: tokenRes.tokenId,
          amount: amountToPay,
          currency_code: monedaPago,
          email: tokenRes.email || user?.correo || 'pagos@enapu.gob.pe',
          description: `Servicios Portuarios ENAPU (${totalItems} ítems)`,
          metadata: { cliente: cliente.trim(), ruc: ruc.trim() || undefined, currency: monedaPago },
        });
        const pedido = await checkout({
          cliente,
          ruc,
          notas,
          metodoPago,
          referenciaPago: chargeRes.chargeId,
        });
        notify(`${chargeRes.message} (${pedido.numeroOrden})`);
        setTimeout(() => navigate('/pedidos'), 700);
      } catch (err: any) {
        notify(err?.message || 'No se pudo completar el cobro en Culqi.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      const pedido = await checkout({
        cliente,
        ruc,
        notas,
        metodoPago,
        referenciaPago: referenciaPago.trim(),
        comprobantePagoUrl: comprobanteUrl || undefined,
      });
      notify(`Pedido ${pedido.numeroOrden} registrado correctamente`);
      setTimeout(() => navigate('/pedidos'), 700);
    } catch (err: any) {
      notify(err?.message || 'Error al procesar el pedido');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Carrito y Checkout', 'Cart & Checkout')}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="ecom-header-cart-btn"
              onClick={() => navigate('/tienda')}
            >
              <IonIcon icon={arrowBackOutline} />
              <span>{tr("Seguir comprando")}</span>
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ecom-page-content">
        <div className="ecom-container">
          {items.length === 0 ? (
            <div className="ecom-empty-box">
              <IonIcon icon={cartOutline} style={{ fontSize: '42px', color: '#94a3b8' }} />
              <h3 style={{ color: '#0f172a', margin: '10px 0 6px 0' }}>{tr("Tu carrito está vacío")}</h3>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.9rem' }}>
                {tr("Explora el catálogo de servicios portuarios para agregar ítems a tu orden.")} </p>
              <button
                type="button"
                className="ecom-primary-btn"
                style={{ width: 'auto', padding: '0 20px' }}
                onClick={() => navigate('/tienda')}
              >
                {tr("Ir al Catálogo")} </button>
            </div>
          ) : (
            <div className="ecom-cart-layout">
              <div className="ecom-panel">
                <div className="ecom-panel-header">
                  <h2 className="ecom-panel-title">
                    <IonIcon icon={cartOutline} style={{ color: '#0c66e4' }} />
                    <span>{tr("Servicios en tu Carrito (")}{totalItems})</span>
                  </h2>
                  <button type="button" className="ecom-clear-link" onClick={clearCart}>
                    <IonIcon icon={trashOutline} />
                    <span>{tr("Vaciar")}</span>
                  </button>
                </div>

                <div className="ecom-cart-list">
                  {items.map(({ product, cantidad }) => (
                    <div key={product.id} className="ecom-cart-row">
                      <img
                        src={product.imagen_url}
                        alt={product.nombre}
                        className="ecom-cart-thumb"
                      />
                      <div className="ecom-cart-content">
                        <div className="ecom-cart-top">
                          <div className="ecom-cart-info">
                            <h3 className="ecom-cart-name">{product.nombre}</h3>
                            <div className="ecom-cart-unit">
                              {product.codigo} &bull; USD {product.precio.toFixed(2)} &bull; {product.unidad}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="ecom-remove-btn"
                            onClick={() => removeItem(product.id)}
                            title={tr("Quitar ítem")}
                          >
                            <IonIcon icon={trashOutline} />
                          </button>
                        </div>

                        <div className="ecom-cart-bottom">
                          <div className="ecom-qty-box">
                            <button
                              type="button"
                              className="ecom-qty-btn"
                              onClick={() => updateQuantity(product.id, cantidad - 1)}
                            >
                              -
                            </button>
                            <span className="ecom-qty-val">{cantidad}</span>
                            <button
                              type="button"
                              className="ecom-qty-btn"
                              onClick={() => updateQuantity(product.id, cantidad + 1)}
                            >
                              +
                            </button>
                          </div>

                          <div className="ecom-cart-line-total">
                            USD {(product.precio * cantidad).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <form className="ecom-panel" onSubmit={handleCheckout}>
                <div className="ecom-panel-header">
                  <h2 className="ecom-panel-title">
                    <IonIcon icon={receiptOutline} style={{ color: '#0c66e4' }} />
                    <span>{tr("Facturación y Pago")}</span>
                  </h2>
                </div>

                <label className="ecom-field-label">{tr("Razón Social *")}</label>
                <input
                  type="text"
                  className="ecom-input"
                  value={cliente}
                  onChange={(e) => setCliente(e.target.value)}
                  placeholder="Ej: MAERSK PERU S.A."
                  required
                />

                <div className="ecom-form-grid-2">
                  <div>
                    <label className="ecom-field-label">RUC (Opcional)</label>
                    <input
                      type="text"
                      className="ecom-input"
                      value={ruc}
                      onChange={(e) => setRuc(e.target.value)}
                      placeholder="Ej: 20100123456"
                    />
                  </div>
                  <div>
                    <label className="ecom-field-label">{tr("Observación (Opcional)")}</label>
                    <input
                      type="text"
                      className="ecom-input"
                      value={notas}
                      onChange={(e) => setNotas(e.target.value)}
                      placeholder="Ej: Terminal Ilo - MSC"
                    />
                  </div>
                </div>

                <label className="ecom-field-label">{t('Moneda de pago', 'Payment currency')}</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                  {(['PEN', 'USD'] as const).map((curr) => (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => setMonedaPago(curr)}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        border: monedaPago === curr ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                        background: monedaPago === curr ? '#eff6ff' : '#f8fafc',
                        color: monedaPago === curr ? '#0c66e4' : '#475569',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {curr === 'PEN' ? 'Soles (PEN · S/)' : t('Dólares (USD)', 'US Dollars (USD)')}
                    </button>
                  ))}
                </div>

                <label className="ecom-field-label">{tr("Método de Pago Online")}</label>
                <div className="ecom-pay-methods">
                  <div
                    className={`ecom-pay-option ${metodoPago === 'Pago Online Culqi' ? 'selected' : ''}`}
                    onClick={() => setMetodoPago('Pago Online Culqi')}
                  >
                    <div className="ecom-pay-left">
                      <span className="ecom-pay-icon-box">
                        <IonIcon icon={cardOutline} />
                      </span>
                      <div>
                        <div className="ecom-pay-title">{tr("Pago Online (Culqi)")}</div>
                        <div className="ecom-pay-sub">
                          {tr("Tarjeta Visa, Mastercard y Yape en línea (")}{isCulqiLiveMode() ? 'Producción' : 'Modo Pruebas'})
                        </div>
                      </div>
                    </div>
                    <span className="ecom-pay-radio" />
                  </div>

                  <div
                    className={`ecom-pay-option yape ${metodoPago === 'Yape' ? 'selected' : ''}`}
                    onClick={() => setMetodoPago('Yape')}
                  >
                    <div className="ecom-pay-left">
                      <span className="ecom-pay-icon-box">
                        <IonIcon icon={phonePortraitOutline} />
                      </span>
                      <div>
                        <div className="ecom-pay-title">{tr("Yape (subiendo captura)")}</div>
                        <div className="ecom-pay-sub">
                          Captura obligatoria &bull; {payCurrPrefix} {amountToPay.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <span className="ecom-pay-radio" />
                  </div>

                  <div
                    className={`ecom-pay-option ${metodoPago === 'Transferencia' ? 'selected' : ''}`}
                    onClick={() => setMetodoPago('Transferencia')}
                  >
                    <div className="ecom-pay-left">
                      <span className="ecom-pay-icon-box">
                        <IonIcon icon={receiptOutline} />
                      </span>
                      <div>
                        <div className="ecom-pay-title">{tr("Transferencia Bancaria (subiendo captura)")}</div>
                        <div className="ecom-pay-sub">Cuenta BCP y CCI &bull; Captura obligatoria</div>
                      </div>
                    </div>
                    <span className="ecom-pay-radio" />
                  </div>
                </div>

                {metodoPago === 'Pago Online Culqi' ? (
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '12px',
                      marginBottom: '12px',
                      fontSize: '0.8rem',
                      color: '#475569',
                      lineHeight: 1.45,
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
                      {tr("Pasarela Segura Culqi (")}{isCulqiLiveMode() ? 'Producción' : 'Integración Pruebas'})
                    </div>
                    {tr("Al confirmar, se abrirá la ventana oficial de Culqi para procesar")}{' '}
                    <strong style={{ color: '#0f172a' }}>{payCurrPrefix} {amountToPay.toFixed(2)}</strong> {tr("y registrar tu pedido al instante.")} </div>
                ) : metodoPago === 'Yape' ? (
                  <div className="ecom-yape-banner">
                    <div className="ecom-yape-banner-head">
                      <strong>{tr("Yape Oficial ENAPU")}</strong>
                      <strong>{payCurrPrefix} {amountToPay.toFixed(2)}</strong>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '8px' }}>
                      {tr("Titular:")} <strong>{tr("ENAPU S.A. - Recaudación Portuaria")}</strong>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '8px 10px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                          {tr("Número Yape")} </div>
                        <strong style={{ fontSize: '0.96rem', color: '#0f172a', letterSpacing: '0.03em' }}>
                          987 654 321
                        </strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => copiarDatoPago('987654321', 'Número Yape')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: '#334155',
                          background: '#f8fafc',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          padding: '5px 10px',
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon icon={copyOutline} style={{ fontSize: '14px' }} />
                        <span>{tr("Copiar")}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>
                        {tr("Cuenta Corriente ENAPU S.A.")} </span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#475569', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '2px 8px' }}>
                        BCP
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#475569' }}>
                      {tr("Titular:")} <strong>Empresa Nacional de Puertos S.A.</strong> &bull; RUC <strong>20100003199</strong>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '8px 10px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                          {monedaPago === 'USD' ? t('Cuenta Corriente USD', 'Checking Account USD') : tr("Cuenta Corriente")}
                        </div>
                        <strong style={{ fontSize: '0.86rem', color: '#0f172a' }}>
                          {monedaPago === 'USD' ? '191-00098765-1-12' : '191-00012345-6-78'}
                        </strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => copiarDatoPago(monedaPago === 'USD' ? '191-00098765-1-12' : '191-00012345-6-78', 'Número de cuenta')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: '#334155',
                          background: '#f8fafc',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          padding: '5px 10px',
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon icon={copyOutline} style={{ fontSize: '14px' }} />
                        <span>{tr("Copiar")}</span>
                      </button>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        padding: '8px 10px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                          {tr("CCI Interbancario")} </div>
                        <strong style={{ fontSize: '0.84rem', color: '#0f172a' }}>002-191-000123456789-54</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => copiarDatoPago('002-191-000123456789-54', 'CCI')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: '#334155',
                          background: '#f8fafc',
                          border: '1px solid #cbd5e1',
                          borderRadius: '6px',
                          padding: '5px 10px',
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon icon={copyOutline} style={{ fontSize: '14px' }} />
                        <span>{tr("Copiar")}</span>
                      </button>
                    </div>
                  </div>
                )}

                {metodoPago !== 'Pago Online Culqi' && (
                  <>
                    <label className="ecom-field-label" style={{ marginTop: '10px' }}>
                      {tr("Número de operación (opcional)")} </label>
                    <input
                      type="text"
                      className="ecom-input"
                      value={referenciaPago}
                      onChange={(e) => setReferenciaPago(e.target.value)}
                      placeholder={metodoPago === 'Yape' ? 'Ej: 491827' : 'Ej: Operación bancaria BCP'}
                    />

                    <div style={{ marginBottom: '12px' }}>
                      <input
                        id="carrito-proof-upload"
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void handleUploadProof(file);
                          }
                          e.target.value = '';
                        }}
                      />
                      {comprobanteUrl ? (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                            background: '#ffffff',
                            border: '1px solid #bfdbfe',
                            borderRadius: '10px',
                            padding: '8px 10px',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <img
                              src={comprobanteUrl}
                              alt="Captura de pago"
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '8px',
                                objectFit: 'cover',
                                border: '1px solid #e2e8f0',
                                flexShrink: 0,
                              }}
                            />
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>
                                {tr("Captura adjunta (")}{metodoPago})
                              </div>
                              <div style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 600 }}>
                                {tr("Lista para registrar con el pedido")} </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                            <label
                              htmlFor="carrito-proof-upload"
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                color: '#0c66e4',
                                background: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                borderRadius: '7px',
                                padding: '5px 9px',
                                cursor: 'pointer',
                              }}
                            >
                              {tr("Cambiar")} </label>
                            <button
                              type="button"
                              onClick={() => setComprobanteUrl('')}
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                color: '#dc2626',
                                background: '#fef2f2',
                                border: '1px solid #fecaca',
                                borderRadius: '7px',
                                padding: '5px 9px',
                                cursor: 'pointer',
                              }}
                            >
                              {tr("Quitar")} </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <label
                            htmlFor="carrito-proof-upload"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '8px',
                              height: '44px',
                              borderRadius: '10px',
                              border: '1.5px dashed #cbd5e1',
                              background: '#f8fafc',
                              color: '#334155',
                              fontSize: '0.82rem',
                              fontWeight: 700,
                              cursor: uploadingProof ? 'wait' : 'pointer',
                            }}
                          >
                            {uploadingProof ? (
                              <IonSpinner name="crescent" style={{ width: '16px', height: '16px', color: '#334155' }} />
                            ) : (
                              <IonIcon icon={cloudUploadOutline} style={{ fontSize: '18px' }} />
                            )}
                            <span>
                              {uploadingProof ? 'Subiendo captura...' : `Subir captura de ${metodoPago} (obligatorio)`}
                            </span>
                          </label>
                          <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 500, marginTop: '6px' }}>
                            {tr("Debes subir la captura para facturar tu pedido, salvo si eliges Pago Online (Culqi).")} </div>
                        </>
                      )}
                    </div>
                  </>
                )}

                <div className="ecom-summary-box">
                  <div className="ecom-summary-line">
                    <span>{tr("Subtotal")}</span>
                    <span>USD {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="ecom-summary-line">
                    <span>IGV (18%)</span>
                    <span>USD {igv.toFixed(2)}</span>
                  </div>
                  <div className="ecom-summary-total">
                    <span>{tr("Total a Pagar")}</span>
                    <span>USD {total.toFixed(2)}</span>
                  </div>
                  {(metodoPago === 'Yape' || metodoPago === 'Pago Online Culqi') && (
                    <div style={{ textAlign: 'right', fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                      {tr("Equivalente referencial: S/")} {totalPenEstimado.toFixed(2)} (TC {CULQI_CONFIG.usdToPenRate})
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="ecom-primary-btn"
                  style={{
                    background: '#0c66e4',
                  }}
                  disabled={
                    submitting ||
                    uploadingProof ||
                    (metodoPago !== 'Pago Online Culqi' && !comprobanteUrl)
                  }
                >
                  <IonIcon icon={checkmarkCircleOutline} />
                  <span>
                    {submitting
                      ? 'Procesando...'
                      : metodoPago === 'Pago Online Culqi'
                        ? 'Pagar Online con Culqi'
                        : 'Confirmar Pedido'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2200}
          position="bottom"
        />
      </IonContent>
    </IonPage>
  );
};

export default Carrito;
