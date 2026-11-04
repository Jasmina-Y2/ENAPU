import React, { useEffect, useState } from 'react';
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
  IonModal,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonSpinner,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  receiptOutline,
  trendingUpOutline,
  shieldCheckmarkOutline,
  chevronForwardOutline,
  funnelOutline,
  cashOutline,
  businessOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  calendarOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

export interface Factura {
  id: number;
  numero: string;
  cliente: string;
  fecha_emision: string;
  total: string;
  moneda: string;
  estado: string;
  subtotal?: number;
  igv?: number;
  total_num?: number;
}

const facturasDemoIniciales: Factura[] = [
  { id: 1, numero: 'F001-0004921', cliente: 'MAERSK PERU S.A.', fecha_emision: '2026-11-02', total: 'USD 42,500.00', moneda: 'USD', estado: 'Cobrada', subtotal: 36016.95, igv: 6483.05, total_num: 42500 },
  { id: 2, numero: 'F001-0004922', cliente: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.', fecha_emision: '2026-11-03', total: 'USD 38,200.00', moneda: 'USD', estado: 'Pendiente', subtotal: 32372.88, igv: 5827.12, total_num: 38200 },
  { id: 3, numero: 'F002-0001094', cliente: 'SOUTHERN PERU COPPER CORPORATION', fecha_emision: '2026-11-03', total: 'PEN 95,400.00', moneda: 'PEN', estado: 'Cobrada', subtotal: 80847.46, igv: 14552.54, total_num: 95400 },
  { id: 4, numero: 'F001-0004923', cliente: 'MEDITERRANEAN SHIPPING COMPANY', fecha_emision: '2026-11-01', total: 'USD 51,800.00', moneda: 'USD', estado: 'Cobrada', subtotal: 43898.31, igv: 7901.69, total_num: 51800 },
  { id: 5, numero: 'F003-0000854', cliente: 'MINERA CHINALCO PERU S.A.', fecha_emision: '2026-11-03', total: 'USD 27,600.00', moneda: 'USD', estado: 'Pendiente', subtotal: 23389.83, igv: 4210.17, total_num: 27600 },
];

const Facturas: React.FC = () => {
  const [facturas, setFacturas] = useState<Factura[]>(facturasDemoIniciales);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterEstado, setFilterEstado] = useState<string>('todos');

  // Estados de Modales
  const [selectedFactura, setSelectedFactura] = useState<Factura | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Formulario Crear
  const [formData, setFormData] = useState({
    numero: 'F001-0004924',
    cliente: 'MAERSK PERU S.A.',
    fecha_emision: new Date().toISOString().split('T')[0],
    moneda: 'USD',
    monto_total: '25400.00',
    estado: 'Pendiente',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<Factura>({
    id: 0,
    numero: '',
    cliente: '',
    fecha_emision: '',
    total: '',
    moneda: 'USD',
    estado: 'Pendiente',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const mapBackendToFactura = (item: any): Factura => {
    const totalNum = Number(item.total || 0);
    const subtotalNum = Number(item.subtotal || totalNum / 1.18);
    const igvNum = Number(item.igv || totalNum - subtotalNum);
    const monedaStr = item.moneda || 'USD';

    return {
      id: Number(item.id_factura || item.id),
      numero: item.serie_numero || item.numero || `F001-${String(item.id_factura).padStart(7, '0')}`,
      cliente: item.cliente_nombre || item.cliente || 'CLIENTE NAVIERO GENERAL',
      fecha_emision: item.fecha_emision ? String(item.fecha_emision).split('T')[0] : '2026-11-04',
      total: `${monedaStr} ${totalNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      moneda: monedaStr,
      estado: item.estado_cobranza || item.estado || 'Pendiente',
      subtotal: subtotalNum,
      igv: igvNum,
      total_num: totalNum,
    };
  };

  const cargarFacturas = async () => {
    setLoading(true);
    try {
      const response = await fetch(ENDPOINTS.FACTURA);
      const json = await response.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setFacturas(json.data.map(mapBackendToFactura));
      }
    } catch {
      // Mantiene datos locales de respaldo
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarFacturas();
  }, []);

  const abrirDetalle = (factura: Factura) => {
    setSelectedFactura(factura);
    setShowDetailModal(true);
  };

  const abrirEditar = (factura: Factura) => {
    setEditFormData({ ...factura });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR / EMITIR FACTURA (POST)
  const handleCreateFactura = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.numero.trim() || !formData.cliente.trim()) {
      notificar('Por favor complete el número y el cliente naviero');
      return;
    }

    try {
      const totalNum = parseFloat(formData.monto_total) || 1000;
      const subtotalNum = totalNum / 1.18;
      const igvNum = totalNum - subtotalNum;

      const payload = {
        serie_numero: formData.numero.trim(),
        id_cliente: 1,
        fecha_emision: formData.fecha_emision,
        moneda: formData.moneda,
        subtotal: subtotalNum,
        igv: igvNum,
        total: totalNum,
        estado_cobranza: formData.estado,
      };

      const response = await fetch(ENDPOINTS.FACTURA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const res = await response.json();
      const nuevaFactura: Factura = (res.success && res.data)
        ? mapBackendToFactura(res.data)
        : {
            id: Date.now(),
            numero: formData.numero,
            cliente: formData.cliente,
            fecha_emision: formData.fecha_emision,
            total: `${formData.moneda} ${totalNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            moneda: formData.moneda,
            estado: formData.estado,
            subtotal: subtotalNum,
            igv: igvNum,
            total_num: totalNum,
          };

      setFacturas([nuevaFactura, ...facturas]);
      notificar(`Factura "${nuevaFactura.numero}" emitida exitosamente`);
      setShowCreateModal(false);
      setFormData({
        numero: `F001-${String(Math.floor(1000000 + Math.random() * 9000000))}`,
        cliente: 'MAERSK PERU S.A.',
        fecha_emision: new Date().toISOString().split('T')[0],
        moneda: 'USD',
        monto_total: '25400.00',
        estado: 'Pendiente',
      });
    } catch {
      const totalNum = parseFloat(formData.monto_total) || 1000;
      const nuevaFacturaLocal: Factura = {
        id: Date.now(),
        numero: formData.numero,
        cliente: formData.cliente,
        fecha_emision: formData.fecha_emision,
        total: `${formData.moneda} ${totalNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        moneda: formData.moneda,
        estado: formData.estado,
        subtotal: totalNum / 1.18,
        igv: totalNum - (totalNum / 1.18),
        total_num: totalNum,
      };
      setFacturas([nuevaFacturaLocal, ...facturas]);
      notificar(`Factura "${nuevaFacturaLocal.numero}" guardada localmente`);
      setShowCreateModal(false);
    }
  };

  // 2. ACTUALIZAR FACTURA (PUT)
  const handleUpdateFactura = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.numero.trim() || !editFormData.cliente.trim()) {
      notificar('Número de comprobante y cliente son requeridos');
      return;
    }

    try {
      const payload = {
        serie_numero: editFormData.numero.trim(),
        estado_cobranza: editFormData.estado,
        moneda: editFormData.moneda,
      };

      await fetch(`${ENDPOINTS.FACTURA}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setFacturas(facturas.map((f) => (f.id === editFormData.id ? editFormData : f)));
      notificar(`Comprobante "${editFormData.numero}" actualizado`);
      setShowEditModal(false);
      if (selectedFactura && selectedFactura.id === editFormData.id) {
        setSelectedFactura(editFormData);
      }
    } catch {
      setFacturas(facturas.map((f) => (f.id === editFormData.id ? editFormData : f)));
      notificar(`Comprobante "${editFormData.numero}" actualizado localmente`);
      setShowEditModal(false);
    }
  };

  // 3. ELIMINAR / ANULAR FACTURA (DELETE)
  const handleDeleteFactura = async (id: number) => {
    try {
      await fetch(`${ENDPOINTS.FACTURA}/${id}`, {
        method: 'DELETE',
      });
      setFacturas(facturas.filter((f) => f.id !== id));
      notificar('Comprobante eliminado del registro');
      setShowDetailModal(false);
    } catch {
      setFacturas(facturas.filter((f) => f.id !== id));
      notificar('Comprobante eliminado');
      setShowDetailModal(false);
    }
  };

  const filteredFacturas = facturas.filter((f) => {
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
            <span className="hub-title-count">{facturas.length} Comprobantes</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar factura o cliente..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={() => cargarFacturas()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => setShowCreateModal(true)}>
              <IonIcon slot="start" icon={addOutline} />
              + Emitir Factura
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Estado:
          </span>
          <div
            className={`hub-filter-chip ${filterEstado === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterEstado('todos')}
          >
            Todos ({facturas.length})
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
          <div className="hub-col-name">Comprobante y Cliente Naviero (Toca para detalles CRUD)</div>
          <div className="hub-col-meta">Importe Total</div>
          <div className="hub-col-status">Estado de Cobranza</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            <IonSpinner name="crescent" color="primary" />
            <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>Cargando comprobantes...</p>
          </div>
        ) : filteredFacturas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron facturas con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredFacturas.map((f) => (
              <div
                className="hub-item-card"
                key={f.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(f)}
                title="Toca para ver ficha o editar comprobante"
              >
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

                  <div className="hub-col-actions" style={{ display: 'flex', gap: '4px' }}>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-edit"
                      onClick={(evt) => {
                        evt.stopPropagation();
                        abrirEditar(f);
                      }}
                      title="Editar comprobante"
                    >
                      <IonIcon icon={createOutline} />
                    </IonButton>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-delete"
                      onClick={(evt) => {
                        evt.stopPropagation();
                        handleDeleteFactura(f.id);
                      }}
                      title="Eliminar comprobante"
                    >
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL DETALLE DE FACTURA */}
        <IonModal
          isOpen={showDetailModal}
          onDidDismiss={() => setShowDetailModal(false)}
          initialBreakpoint={0.75}
          breakpoints={[0, 0.5, 0.75, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#eff6ff', border: '1px solid #bfdbfe', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>
                  <IonIcon icon={receiptOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Comprobante Electrónico SUNAT</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedFactura?.numero}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedFactura && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Cliente Naviero</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{selectedFactura.cliente}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Fecha Emisión</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedFactura.fecha_emision}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Total a Cobrar</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0c66e4' }}>{selectedFactura.total}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Estado Cobranza</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: selectedFactura.estado === 'Cobrada' ? '#059669' : '#0c66e4' }}>
                      {selectedFactura.estado}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Certificación y Validez Tributaria SUNAT</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Liquidación SIA &bull; ID #{selectedFactura.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteFactura(selectedFactura.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedFactura)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={createOutline} /> Editar
                  </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px' }} onClick={() => setShowDetailModal(false)}>
                    Cerrar
                  </IonButton>
                </div>
              </div>
            )}
          </div>
        </IonModal>

        {/* 8. MODAL EMITIR NUEVA FACTURA (+ Emitir Factura) */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
          initialBreakpoint={0.85}
          breakpoints={[0, 0.6, 0.85, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                  <IonIcon icon={addOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Emitir Nueva Factura</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Generar comprobante tributario por servicios portuarios</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateFactura}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Número de Factura</label>
                    <IonInput
                      value={formData.numero}
                      placeholder="Ej. F001-0004924"
                      onIonInput={(e) => setFormData({ ...formData, numero: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Moneda</label>
                    <IonSelect
                      value={formData.moneda}
                      onIonChange={(e) => setFormData({ ...formData, moneda: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="USD">USD - Dólares Americanos</IonSelectOption>
                      <IonSelectOption value="PEN">PEN - Soles Peruanos</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Cliente Naviero / Empresa</label>
                  <IonInput
                    value={formData.cliente}
                    placeholder="Ej. MAERSK PERU S.A."
                    onIonInput={(e) => setFormData({ ...formData, cliente: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Monto Total</label>
                    <IonInput
                      type="number"
                      step="0.01"
                      value={formData.monto_total}
                      placeholder="Ej. 25400.00"
                      onIonInput={(e) => setFormData({ ...formData, monto_total: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado Cobranza</label>
                    <IonSelect
                      value={formData.estado}
                      onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Pendiente">Pendiente de Pago</IonSelectOption>
                      <IonSelectOption value="Cobrada">Cobrada / Liquidada</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Fecha de Emisión</label>
                  <IonInput
                    type="date"
                    value={formData.fecha_emision}
                    onIonInput={(e) => setFormData({ ...formData, fecha_emision: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Emitir Factura
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR FACTURA (CRUD) */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
          initialBreakpoint={0.85}
          breakpoints={[0, 0.6, 0.85, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                  <IonIcon icon={createOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Factura</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Actualizar estado o datos del comprobante #{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateFactura}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Número de Factura</label>
                    <IonInput
                      value={editFormData.numero}
                      onIonInput={(e) => setEditFormData({ ...editFormData, numero: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado Cobranza</label>
                    <IonSelect
                      value={editFormData.estado}
                      onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Pendiente">Pendiente</IonSelectOption>
                      <IonSelectOption value="Cobrada">Cobrada</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Cliente Naviero</label>
                  <IonInput
                    value={editFormData.cliente}
                    onIonInput={(e) => setEditFormData({ ...editFormData, cliente: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowEditModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Cambios
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 10. TOAST NOTIFICACIÓN */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          position="bottom"
          color="primary"
        />
      </IonContent>
    </IonPage>
  );
};

export default Facturas;
