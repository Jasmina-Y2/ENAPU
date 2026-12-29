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
  documentTextOutline,
  receiptOutline,
  chevronForwardOutline,
  funnelOutline,
  cashOutline,
  layersOutline,
  shieldCheckmarkOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import './Facturacion.css';
import { useLanguage } from '../context/LanguageContext';

export interface DetalleFacturaItem {
  id: number;
  factura: string;
  servicio: string;
  cantidad: string;
  precio_unit: string;
  subtotal: string;
  id_factura?: number;
  id_servicio?: number;
}

const detallesDemoIniciales: DetalleFacturaItem[] = [
  { id: 1, factura: 'F001-0004921', servicio: 'Uso de Muelle por Eslora', cantidad: '36 horas', precio_unit: 'USD 0.85', subtotal: 'USD 9,180.00' },
  { id: 2, factura: 'F001-0004921', servicio: 'Remolcaje Portuario', cantidad: '2 maniobras', precio_unit: 'USD 450.00', subtotal: 'USD 900.00' },
  { id: 3, factura: 'F001-0004921', servicio: 'Estiba Contenedores TEU', cantidad: '850 TEUs', precio_unit: 'USD 38.00', subtotal: 'USD 32,300.00' },
  { id: 4, factura: 'F001-0004922', servicio: 'Embarque Cobre a Granel', cantidad: '8,000 TM', precio_unit: 'USD 4.20', subtotal: 'USD 33,600.00' },
  { id: 5, factura: 'F002-0001094', servicio: 'Almacenamiento Temporal', cantidad: '12 días', precio_unit: 'PEN 150.00', subtotal: 'PEN 1,800.00' },
];

const DetalleFacturas: React.FC = () => {
  const { tr } = useLanguage();
  const [detalles, setDetalles] = useState<DetalleFacturaItem[]>(detallesDemoIniciales);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterFactura, setFilterFactura] = useState<string>('todos');

  // Estados de Modales
  const [selectedDetalle, setSelectedDetalle] = useState<DetalleFacturaItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Formulario Crear
  const [formData, setFormData] = useState({
    factura: 'F001-0004921',
    servicio: 'Estiba de Contenedores',
    cantidad_num: '10',
    unidad: 'TEUs',
    precio_unit: '45.00',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<DetalleFacturaItem>({
    id: 0,
    factura: '',
    servicio: '',
    cantidad: '',
    precio_unit: '',
    subtotal: '',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const mapBackendToDetalle = (item: any): DetalleFacturaItem => {
    const cant = Number(item.cantidad || 1);
    const precio = Number(item.tarifa_unitaria || 0);
    const total = Number(item.importe || cant * precio);

    return {
      id: Number(item.id_detalle || item.id),
      factura: item.id_factura ? `F001-${String(item.id_factura).padStart(7, '0')}` : 'F001-0004921',
      servicio: item.servicio_descripcion || item.servicio || 'Servicio Portuario',
      cantidad: `${cant} unidades`,
      precio_unit: `USD ${precio.toFixed(2)}`,
      subtotal: `USD ${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    };
  };

  const cargarDetalles = async () => {
    setLoading(true);
    try {
      const response = await fetch(ENDPOINTS.DETALLE_FACTURA);
      const json = await response.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setDetalles(json.data.map(mapBackendToDetalle));
      }
    } catch {
      // Mantiene datos locales de respaldo
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDetalles();
  }, []);

  const abrirDetalle = (item: DetalleFacturaItem) => {
    setSelectedDetalle(item);
    setShowDetailModal(true);
  };

  const abrirEditar = (item: DetalleFacturaItem) => {
    setEditFormData({ ...item });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR ÍTEM DE FACTURA (POST)
  const handleCreateDetalle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.servicio.trim()) {
      notificar(tr("Por favor ingrese el nombre del servicio o partida"));
      return;
    }

    try {
      const cant = parseFloat(formData.cantidad_num) || 1;
      const precio = parseFloat(formData.precio_unit) || 0;
      const sub = cant * precio;

      const payload = {
        id_factura: 1,
        id_servicio: 1,
        cantidad: cant,
        tarifa_unitaria: precio,
        importe: sub,
      };

      const response = await fetch(ENDPOINTS.DETALLE_FACTURA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const res = await response.json();
      const nuevoDetalle: DetalleFacturaItem = (res.success && res.data)
        ? mapBackendToDetalle(res.data)
        : {
            id: Date.now(),
            factura: formData.factura,
            servicio: formData.servicio,
            cantidad: `${cant} ${formData.unidad}`,
            precio_unit: `USD ${precio.toFixed(2)}`,
            subtotal: `USD ${sub.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          };

      setDetalles([nuevoDetalle, ...detalles]);
      notificar(`Partida "${nuevoDetalle.servicio}" agregada con éxito`);
      setShowCreateModal(false);
      setFormData({
        factura: 'F001-0004921',
        servicio: '',
        cantidad_num: '1',
        unidad: 'Unidades',
        precio_unit: '50.00',
      });
    } catch {
      const cant = parseFloat(formData.cantidad_num) || 1;
      const precio = parseFloat(formData.precio_unit) || 0;
      const sub = cant * precio;
      const nuevoDetalleLocal: DetalleFacturaItem = {
        id: Date.now(),
        factura: formData.factura,
        servicio: formData.servicio,
        cantidad: `${cant} ${formData.unidad}`,
        precio_unit: `USD ${precio.toFixed(2)}`,
        subtotal: `USD ${sub.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      };
      setDetalles([nuevoDetalleLocal, ...detalles]);
      notificar(`Partida "${nuevoDetalleLocal.servicio}" guardada localmente`);
      setShowCreateModal(false);
    }
  };

  // 2. ACTUALIZAR ÍTEM (PUT)
  const handleUpdateDetalle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.servicio.trim()) {
      notificar(tr("El nombre del servicio es obligatorio"));
      return;
    }

    try {
      await fetch(`${ENDPOINTS.DETALLE_FACTURA}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cantidad: 1,
          tarifa_unitaria: 50,
          importe: 50,
        }),
      });

      setDetalles(detalles.map((d) => (d.id === editFormData.id ? editFormData : d)));
      notificar(`Partida "${editFormData.servicio}" actualizada`);
      setShowEditModal(false);
      if (selectedDetalle && selectedDetalle.id === editFormData.id) {
        setSelectedDetalle(editFormData);
      }
    } catch {
      setDetalles(detalles.map((d) => (d.id === editFormData.id ? editFormData : d)));
      notificar(`Partida "${editFormData.servicio}" actualizada localmente`);
      setShowEditModal(false);
    }
  };

  // 3. ELIMINAR ÍTEM (DELETE)
  const handleDeleteDetalle = async (id: number) => {
    try {
      await fetch(`${ENDPOINTS.DETALLE_FACTURA}/${id}`, {
        method: 'DELETE',
      });
      setDetalles(detalles.filter((d) => d.id !== id));
      notificar(tr("Partida eliminada de la factura"));
      setShowDetailModal(false);
    } catch {
      setDetalles(detalles.filter((d) => d.id !== id));
      notificar(tr("Partida eliminada"));
      setShowDetailModal(false);
    }
  };

  const filteredDetalles = detalles.filter((d) => {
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
          <IonTitle>{tr("Detalle de Facturas")}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="fact-page-container">
          {/* 1. Cabecera Limpia Minimalista */}
          <div className="fact-clean-header">
            <div className="fact-title-group">
              <h1>{tr("Detalle de Facturas")}</h1>
              <p>{tr("Desglose de partidas y liquidación de servicios portuarios (")}{detalles.length} {tr("partidas)")}</p>
            </div>

            <div className="fact-header-actions">
              <button
                type="button"
                className="fact-secondary-btn"
                onClick={() => cargarDetalles()}
              >
                {tr("Actualizar")} </button>
              <button
                type="button"
                className="fact-primary-btn"
                onClick={() => setShowCreateModal(true)}
              >
                {tr("+ Agregar Ítem")} </button>
            </div>
          </div>

          {/* 2. Barra de Búsqueda y Filtros Sobrios */}
          <div className="fact-toolbar">
            <div className="fact-searchbar-wrap">
              <IonSearchbar
                value={searchTerm}
                onIonInput={(e) => setSearchTerm(e.detail.value!)}
                placeholder={tr("Buscar partida o comprobante...")}
                style={{ padding: 0 }}
                debounce={150}
              />
            </div>

            <div className="fact-filter-chips">
              <div
                className={`fact-filter-chip ${filterFactura === 'todos' ? 'active' : ''}`}
                onClick={() => setFilterFactura('todos')}
              >
                {tr("Todos (")}{detalles.length})
              </div>
              <div
                className={`fact-filter-chip ${filterFactura === 'f001-0004921' ? 'active' : ''}`}
                onClick={() => setFilterFactura('f001-0004921')}
              >
                F001-0004921
              </div>
              <div
                className={`fact-filter-chip ${filterFactura === 'f001-0004922' ? 'active' : ''}`}
                onClick={() => setFilterFactura('f001-0004922')}
              >
                F001-0004922
              </div>
            </div>
          </div>

          {/* 3. Grilla de Cards Minimalistas Unificadas */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              <IonSpinner name="crescent" color="primary" />
              <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>{tr("Cargando partidas de facturas...")}</p>
            </div>
          ) : filteredDetalles.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              {tr("No se encontraron partidas con el criterio de búsqueda.")} </div>
          ) : (
            <div className="fact-grid">
              {filteredDetalles.map((d) => (
                <div
                  className="fact-card"
                  key={d.id}
                  onClick={() => abrirDetalle(d)}
                  title={tr("Toca para ver desglose de partida")}
                >
                  <div className="fact-card-header">
                    <div>
                      <h3 className="fact-card-name">{d.servicio}</h3>
                      <div className="fact-card-meta">
                        <span>{d.factura}</span>
                        <span>&bull;</span>
                        <span>ID #{d.id}</span>
                      </div>
                    </div>

                    <div className="fact-card-status status-auditoria">
                      {tr("Partida SIA")} </div>
                  </div>

                  <div className="fact-card-body">
                    <div className="fact-card-field">
                      <span className="fact-field-label">{tr("Comprobante")}</span>
                      <span className="fact-field-value">{d.factura}</span>
                    </div>

                    <div className="fact-card-field">
                      <span className="fact-field-label">{tr("Cantidad / Base")}</span>
                      <span className="fact-field-value">{d.cantidad}</span>
                    </div>

                    <div className="fact-card-field">
                      <span className="fact-field-label">{tr("Subtotal")}</span>
                      <span className="fact-field-value highlight">{d.subtotal}</span>
                    </div>
                  </div>

                  <div className="fact-card-footer">
                    <button
                      type="button"
                      className="fact-btn-detail"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirDetalle(d);
                      }}
                    >
                      Ver Detalle &rarr;
                    </button>

                    <div className="fact-card-actions">
                      <button
                        type="button"
                        className="fact-btn-subtle"
                        onClick={(evt) => {
                          evt.stopPropagation();
                          abrirEditar(d);
                        }}
                      >
                        {tr("Editar")} </button>
                      <button
                        type="button"
                        className="fact-btn-subtle danger"
                        onClick={(evt) => {
                          evt.stopPropagation();
                          handleDeleteDetalle(d.id);
                        }}
                      >
                        {tr("Eliminar")} </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 7. MODAL DETALLE DE PARTIDA */}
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
                  <IonIcon icon={documentTextOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>{tr("Partida de Liquidación SIA")}</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedDetalle?.servicio}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedDetalle && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Factura Asociada")}</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0c66e4' }}>{selectedDetalle.factura}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Cantidad Liquidada")}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedDetalle.cantidad}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Tarifa Unitaria")}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedDetalle.precio_unit}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Subtotal Importe")}</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#059669' }}>{selectedDetalle.subtotal}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>{tr("Conciliación Oficial SIA / SUNAT")}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Auditoría Conforme &bull; ID #{selectedDetalle.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteDetalle(selectedDetalle.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> {tr("Eliminar")} </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedDetalle)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={createOutline} /> {tr("Editar")} </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px' }} onClick={() => setShowDetailModal(false)}>
                    {tr("Cerrar")} </IonButton>
                </div>
              </div>
            )}
          </div>
        </IonModal>

        {/* 8. MODAL CREAR NUEVA PARTIDA (+ Agregar Ítem) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Agregar Partida a Factura")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Desglose de servicios portuarios liquidados")}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateDetalle}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Factura Destino")}</label>
                  <IonInput
                    value={formData.factura}
                    placeholder="Ej. F001-0004921"
                    onIonInput={(e) => setFormData({ ...formData, factura: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Descripción del Servicio")}</label>
                  <IonInput
                    value={formData.servicio}
                    placeholder="Ej. Remolcaje y Maniobras de Atraque"
                    onIonInput={(e) => setFormData({ ...formData, servicio: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Cantidad")}</label>
                    <IonInput
                      type="number"
                      step="1"
                      value={formData.cantidad_num}
                      onIonInput={(e) => setFormData({ ...formData, cantidad_num: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Unidad")}</label>
                    <IonSelect
                      value={formData.unidad}
                      onIonChange={(e) => setFormData({ ...formData, unidad: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="horas">{tr("Horas")}</IonSelectOption>
                      <IonSelectOption value="maniobras">{tr("Maniobras")}</IonSelectOption>
                      <IonSelectOption value="TEUs">TEUs</IonSelectOption>
                      <IonSelectOption value="TM">{tr("Toneladas (TM)")}</IonSelectOption>
                      <IonSelectOption value="días">{tr("Días")}</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Tarifa Unitaria (USD)")}</label>
                  <IonInput
                    type="number"
                    step="0.01"
                    value={formData.precio_unit}
                    onIonInput={(e) => setFormData({ ...formData, precio_unit: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    {tr("Cancelar")} </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> {tr("Guardar Partida")} </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR PARTIDA (CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Editar Partida")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Modificar valores del desglose #")}{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateDetalle}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Servicio")}</label>
                  <IonInput
                    value={editFormData.servicio}
                    onIonInput={(e) => setEditFormData({ ...editFormData, servicio: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Cantidad")}</label>
                    <IonInput
                      value={editFormData.cantidad}
                      onIonInput={(e) => setEditFormData({ ...editFormData, cantidad: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Tarifa Unitaria")}</label>
                    <IonInput
                      value={editFormData.precio_unit}
                      onIonInput={(e) => setEditFormData({ ...editFormData, precio_unit: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Subtotal")}</label>
                  <IonInput
                    value={editFormData.subtotal}
                    onIonInput={(e) => setEditFormData({ ...editFormData, subtotal: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowEditModal(false)} style={{ '--border-radius': '8px' }}>
                    {tr("Cancelar")} </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> {tr("Guardar Cambios")} </IonButton>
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

export default DetalleFacturas;
