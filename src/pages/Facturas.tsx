import React, { useEffect, useMemo, useState } from 'react';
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
  timeOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import './Facturacion.css';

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
  razon?: string;
}

// Logotipos y fotos de perfil de empresas navieras y clientes
const CLIENT_LOGOS: Record<string, string> = {
  maersk: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=140&q=80',
  msc: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=140&q=80',
  mediterranean: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=140&q=80',
  sudamericana: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=140&q=80',
  csav: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=140&q=80',
  southern: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80',
  copper: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80',
  chinalco: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=140&q=80',
  minera: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=140&q=80',
  cosco: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=140&q=80',
  hapag: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=140&q=80',
};

const getClientLogo = (cliente: string): string => {
  const c = (cliente || '').toLowerCase();
  for (const [key, url] of Object.entries(CLIENT_LOGOS)) {
    if (c.includes(key)) return url;
  }
  return 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80';
};

// Formateador de fecha estilo WhatsApp (ej: 12 DE ENERO DE 2026)
const formatFechaWhatsApp = (dateStr: string): string => {
  if (!dateStr) return 'FECHA NO REGISTRADA';
  try {
    const raw = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    const parts = raw.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const meses = [
        'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
        'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
      ];
      if (monthIdx >= 0 && monthIdx < 12) {
        return `${day} DE ${meses[monthIdx]} DE ${year}`;
      }
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const meses = [
        'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
        'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
      ];
      return `${d.getDate()} DE ${meses[d.getMonth()]} DE ${d.getFullYear()}`;
    }
  } catch {}
  return dateStr.toUpperCase();
};

const facturasDemoIniciales: Factura[] = [
  { id: 1, numero: 'F001-0004921', cliente: 'MAERSK PERU S.A.', fecha_emision: '2026-11-04', total: 'USD 42,500.00', moneda: 'USD', estado: 'Cobrada', subtotal: 36016.95, igv: 6483.05, total_num: 42500, razon: 'Servicio de Estiba y Desestiba de Contenedores' },
  { id: 2, numero: 'F001-0004922', cliente: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.', fecha_emision: '2026-11-04', total: 'USD 38,200.00', moneda: 'USD', estado: 'Pendiente', subtotal: 32372.88, igv: 5827.12, total_num: 38200, razon: 'Uso de Muelle y Amarradero Portuario' },
  { id: 3, numero: 'F002-0001094', cliente: 'SOUTHERN PERU COPPER CORPORATION', fecha_emision: '2026-11-03', total: 'PEN 95,400.00', moneda: 'PEN', estado: 'Cobrada', subtotal: 80847.46, igv: 14552.54, total_num: 95400, razon: 'Embarque y Manipuleo de Concentrado de Cobre' },
  { id: 4, numero: 'F001-0004923', cliente: 'MEDITERRANEAN SHIPPING COMPANY', fecha_emision: '2026-11-02', total: 'USD 51,800.00', moneda: 'USD', estado: 'Cobrada', subtotal: 43898.31, igv: 7901.69, total_num: 51800, razon: 'Servicio de Remolque y Practicaje de Nave' },
  { id: 5, numero: 'F003-0000854', cliente: 'MINERA CHINALCO PERU S.A.', fecha_emision: '2026-11-01', total: 'USD 27,600.00', moneda: 'USD', estado: 'Pendiente', subtotal: 23389.83, igv: 4210.17, total_num: 27600, razon: 'Almacenamiento Temporal y Custodia de Carga' },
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

    const razonFactura =
      item.concepto ||
      item.razon ||
      item.descripcion ||
      item.servicio_descripcion ||
      (item.id_operacion ? `Operación Portuaria N° ${item.id_operacion}` : 'Servicios Portuarios y Tarifas ENAPU');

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
      razon: razonFactura,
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
      const customStr = localStorage.getItem('enapu_facturas_custom');
      if (customStr) {
        try {
          const customList: Factura[] = JSON.parse(customStr);
          if (Array.isArray(customList) && customList.length > 0) {
            setFacturas((prev) => {
              const prevNums = new Set(prev.map((f) => f.numero));
              const extras = customList.filter((f) => !prevNums.has(f.numero));
              return [...extras, ...prev];
            });
          }
        } catch {}
      }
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

  const countCobradas = facturas.filter(
    (f) =>
      f.estado.toLowerCase() === 'cobrada' ||
      f.estado.toLowerCase() === 'pagada' ||
      f.estado.toLowerCase() === 'pagado'
  ).length;
  const countPendientes = facturas.filter(
    (f) => f.estado.toLowerCase() === 'pendiente'
  ).length;

  const filteredFacturas = facturas.filter((f) => {
    const matchesSearch =
      (f.cliente && f.cliente.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (f.razon && f.razon.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (f.estado && f.estado.toLowerCase().includes(searchTerm.toLowerCase()));

    const estadoLower = f.estado.toLowerCase();
    const matchesEstado =
      filterEstado === 'todos' ||
      (filterEstado === 'cobrada' &&
        (estadoLower === 'cobrada' || estadoLower === 'pagada' || estadoLower === 'pagado')) ||
      (filterEstado === 'pendiente' && estadoLower === 'pendiente');

    return matchesSearch && matchesEstado;
  });

  // Agrupamiento cronológico por fecha estilo WhatsApp
  const facturasAgrupadasPorFecha = useMemo(() => {
    const sorted = [...filteredFacturas].sort((a, b) => {
      const timeA = new Date(a.fecha_emision).getTime() || 0;
      const timeB = new Date(b.fecha_emision).getTime() || 0;
      return timeB - timeA;
    });

    const groups: { fechaKey: string; fechaLabel: string; items: Factura[] }[] = [];
    const map = new Map<string, Factura[]>();

    for (const f of sorted) {
      const key = f.fecha_emision ? f.fecha_emision.split('T')[0] : 'sin_fecha';
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(f);
    }

    for (const [key, items] of map.entries()) {
      groups.push({
        fechaKey: key,
        fechaLabel: formatFechaWhatsApp(key),
        items,
      });
    }

    return groups;
  }, [filteredFacturas]);

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Facturación Portuaria</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="fact-page-container">
          {/* 1. Cabecera Limpia Minimalista sin botones de Actualizar ni Emitir */}
          <div className="fact-clean-header">
            <div className="fact-title-group">
              <h1>Facturación Portuaria</h1>
              <p>Registro cronológico de liquidaciones de servicios y operaciones portuarias</p>
            </div>
          </div>

          {/* 2. Chips de Estado: Todas, Cobradas y Pendientes */}
          <div className="fact-toolbar">
            <div className="fact-chips-row">
              <button
                type="button"
                className={`fact-filter-chip ${filterEstado === 'todos' ? 'active' : ''}`}
                onClick={() => setFilterEstado('todos')}
              >
                <span>Todas</span>
                <span className="fact-chip-count">{facturas.length}</span>
              </button>

              <button
                type="button"
                className={`fact-filter-chip chip-cobrada ${filterEstado === 'cobrada' ? 'active' : ''}`}
                onClick={() => setFilterEstado('cobrada')}
              >
                <span className="fact-chip-dot green" />
                <span>Cobradas</span>
                <span className="fact-chip-count">{countCobradas}</span>
              </button>

              <button
                type="button"
                className={`fact-filter-chip chip-pendiente ${filterEstado === 'pendiente' ? 'active' : ''}`}
                onClick={() => setFilterEstado('pendiente')}
              >
                <span className="fact-chip-dot amber" />
                <span>Pendientes</span>
                <span className="fact-chip-count">{countPendientes}</span>
              </button>
            </div>
          </div>

          {/* 3. Listado Agrupado por Fecha estilo WhatsApp con Cards Bonitas */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              <IonSpinner name="crescent" color="primary" />
              <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>Cargando comprobantes...</p>
            </div>
          ) : facturasAgrupadasPorFecha.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              No se encontraron comprobantes en esta vista.
            </div>
          ) : (
            <div className="fact-timeline">
              {facturasAgrupadasPorFecha.map((grupo) => (
                <div className="fact-date-group" key={grupo.fechaKey}>
                  {/* Línea divisoria estilo WhatsApp */}
                  <div className="wa-date-divider">
                    <span className="wa-date-badge">{grupo.fechaLabel}</span>
                  </div>

                  {/* Cards Bonitas debajo de la fecha según la base de datos */}
                  <div className="fact-cards-stack">
                    {grupo.items.map((f) => {
                      const logo = getClientLogo(f.cliente);
                      const isCobrada =
                        f.estado.toLowerCase() === 'cobrada' ||
                        f.estado.toLowerCase() === 'pagada' ||
                        f.estado.toLowerCase() === 'pagado';
                      const cleanAmount = f.total.replace(/^(USD|PEN)\s*/i, '').trim();

                      return (
                        <div
                          className="fact-card-bonito"
                          key={f.id}
                          onClick={() => abrirDetalle(f)}
                          title="Toca para ver comprobante"
                        >
                          {/* Lado izquierdo: Foto de perfil de la empresa + Cliente y Razón */}
                          <div className="fact-cb-left">
                            <div className="fact-cb-avatar-wrap">
                              <img
                                src={logo}
                                alt={f.cliente}
                                className="fact-cb-avatar"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80';
                                }}
                              />
                            </div>
                            <div className="fact-cb-info">
                              <h3 className="fact-cb-client">{f.cliente}</h3>
                              <p className="fact-cb-reason">
                                {f.razon || 'Servicios Portuarios Integrales ENAPU'}
                              </p>
                            </div>
                          </div>

                          {/* Lado derecho: Total con Moneda y Estado */}
                          <div className="fact-cb-right">
                            <div className="fact-cb-total-wrap">
                              <span className="fact-cb-currency">{f.moneda}</span>
                              <span className="fact-cb-amount">{cleanAmount}</span>
                            </div>
                            <div className={`fact-cb-status ${isCobrada ? 'status-cobrada' : 'status-pendiente'}`}>
                              <IonIcon
                                icon={isCobrada ? checkmarkCircleOutline : timeOutline}
                                className="fact-cb-status-icon"
                              />
                              <span>{f.estado}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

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
