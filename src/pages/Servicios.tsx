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
  pricetagsOutline,
  shieldCheckmarkOutline,
  chevronForwardOutline,
  funnelOutline,
  cashOutline,
  optionsOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  businessOutline,
  boatOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

export interface Servicio {
  id: number;
  codigo: string;
  nombre: string;
  tarifa: string;
  aplicacion: string;
  estado: string;
  tarifa_base?: number;
  unidad_cobro?: string;
  categoria?: string;
  descripcion?: string;
}

const serviciosDemoIniciales: Servicio[] = [
  { id: 1, codigo: 'SERV-01', nombre: 'Uso de Muelle por Eslora', tarifa: 'USD 0.85 / metro / hora', aplicacion: 'Por Nave', estado: 'Vigente' },
  { id: 2, codigo: 'SERV-02', nombre: 'Servicio de Remolcaje Portuario', tarifa: 'USD 450.00 / maniobra', aplicacion: 'Por Maniobra', estado: 'Vigente' },
  { id: 3, codigo: 'SERV-03', nombre: 'Servicio de Prácticos de Puerto', tarifa: 'USD 280.00 / maniobra', aplicacion: 'Por Maniobra', estado: 'Vigente' },
  { id: 4, codigo: 'SERV-04', nombre: 'Estiba y Desestiba de Granel', tarifa: 'USD 4.20 / TM', aplicacion: 'Por Carga', estado: 'Vigente' },
  { id: 5, codigo: 'SERV-05', nombre: 'Almacenamiento Temporal de TEUs', tarifa: 'USD 12.00 / día', aplicacion: 'Por Contenedor', estado: 'Vigente' },
];

const Servicios: React.FC = () => {
  const [servicios, setServicios] = useState<Servicio[]>(serviciosDemoIniciales);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterAplicacion, setFilterAplicacion] = useState<string>('todos');

  // Estados de Modales
  const [selectedServicio, setSelectedServicio] = useState<Servicio | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Formulario Crear
  const [formData, setFormData] = useState({
    codigo: 'SERV-06',
    nombre: '',
    tarifa: 'USD 150.00 / servicio',
    tarifa_num: '150.00',
    aplicacion: 'Por Maniobra',
    estado: 'Vigente',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<Servicio>({
    id: 0,
    codigo: '',
    nombre: '',
    tarifa: '',
    aplicacion: 'Por Nave',
    estado: 'Vigente',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const mapBackendToServicio = (item: any, index: number): Servicio => ({
    id: Number(item.id_servicio || item.id),
    codigo: item.categoria || item.codigo || `SERV-0${index + 1}`,
    nombre: item.descripcion || item.nombre || 'Servicio Portuario',
    tarifa: item.tarifa || `USD ${Number(item.tarifa_base || 0).toFixed(2)} / ${item.unidad_cobro || 'Unidad'}`,
    aplicacion: item.unidad_cobro || item.aplicacion || 'Por Maniobra',
    estado: item.estado || 'Vigente',
    tarifa_base: Number(item.tarifa_base || 0),
    unidad_cobro: item.unidad_cobro,
    categoria: item.categoria,
    descripcion: item.descripcion,
  });

  const cargarServicios = async () => {
    setLoading(true);
    try {
      const response = await fetch(ENDPOINTS.SERVICIO);
      const json = await response.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setServicios(json.data.map(mapBackendToServicio));
      }
    } catch {
      // Mantiene datos locales de respaldo
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarServicios();
  }, []);

  const abrirDetalle = (servicio: Servicio) => {
    setSelectedServicio(servicio);
    setShowDetailModal(true);
  };

  const abrirEditar = (servicio: Servicio) => {
    setEditFormData({ ...servicio });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR SERVICIO (POST)
  const handleCreateServicio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      notificar('Por favor ingrese la descripción del servicio');
      return;
    }

    try {
      const tarifaNum = parseFloat(formData.tarifa_num) || 50;
      const payload = {
        descripcion: formData.nombre.trim(),
        categoria: formData.codigo.trim(),
        unidad_cobro: formData.aplicacion,
        tarifa_base: tarifaNum,
      };

      const response = await fetch(ENDPOINTS.SERVICIO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const res = await response.json();
      const nuevoServicio: Servicio = (res.success && res.data)
        ? mapBackendToServicio(res.data, servicios.length)
        : {
            id: Date.now(),
            codigo: formData.codigo,
            nombre: formData.nombre,
            tarifa: `USD ${tarifaNum.toFixed(2)} / ${formData.aplicacion}`,
            aplicacion: formData.aplicacion,
            estado: formData.estado,
          };

      setServicios([nuevoServicio, ...servicios]);
      notificar(`Servicio "${nuevoServicio.nombre}" registrado con éxito`);
      setShowCreateModal(false);
      setFormData({
        codigo: `SERV-0${servicios.length + 2}`,
        nombre: '',
        tarifa: 'USD 150.00 / servicio',
        tarifa_num: '150.00',
        aplicacion: 'Por Maniobra',
        estado: 'Vigente',
      });
    } catch {
      const nuevoServicioLocal: Servicio = {
        id: Date.now(),
        codigo: formData.codigo,
        nombre: formData.nombre,
        tarifa: `USD ${(parseFloat(formData.tarifa_num) || 50).toFixed(2)} / ${formData.aplicacion}`,
        aplicacion: formData.aplicacion,
        estado: formData.estado,
      };
      setServicios([nuevoServicioLocal, ...servicios]);
      notificar(`Servicio "${nuevoServicioLocal.nombre}" guardado localmente`);
      setShowCreateModal(false);
    }
  };

  // 2. ACTUALIZAR SERVICIO (PUT)
  const handleUpdateServicio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.nombre.trim()) {
      notificar('El nombre del servicio es requerido');
      return;
    }

    try {
      const payload = {
        descripcion: editFormData.nombre.trim(),
        categoria: editFormData.codigo.trim(),
        unidad_cobro: editFormData.aplicacion,
        tarifa_base: editFormData.tarifa_base || 100,
      };

      await fetch(`${ENDPOINTS.SERVICIO}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setServicios(servicios.map((s) => (s.id === editFormData.id ? editFormData : s)));
      notificar(`Servicio "${editFormData.nombre}" actualizado correctamente`);
      setShowEditModal(false);
      if (selectedServicio && selectedServicio.id === editFormData.id) {
        setSelectedServicio(editFormData);
      }
    } catch {
      setServicios(servicios.map((s) => (s.id === editFormData.id ? editFormData : s)));
      notificar(`Servicio "${editFormData.nombre}" actualizado localmente`);
      setShowEditModal(false);
    }
  };

  // 3. ELIMINAR SERVICIO (DELETE)
  const handleDeleteServicio = async (id: number) => {
    try {
      await fetch(`${ENDPOINTS.SERVICIO}/${id}`, {
        method: 'DELETE',
      });
      setServicios(servicios.filter((s) => s.id !== id));
      notificar('Servicio portuario eliminado del tarifario');
      setShowDetailModal(false);
    } catch {
      setServicios(servicios.filter((s) => s.id !== id));
      notificar('Servicio eliminado');
      setShowDetailModal(false);
    }
  };

  const filteredServicios = servicios.filter((s) => {
    const matchesSearch =
      s.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.aplicacion.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAplicacion =
      filterAplicacion === 'todos' || s.aplicacion.toLowerCase().includes(filterAplicacion.toLowerCase());
    return matchesSearch && matchesAplicacion;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Servicios y Tarifas</IonTitle>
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
            <h1 className="hub-title">Servicios y Tarifas</h1>
            <span className="hub-title-count">{servicios.length} Servicios</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar servicio o código..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={() => cargarServicios()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => setShowCreateModal(true)}>
              <IonIcon slot="start" icon={addOutline} />
              + Nuevo Servicio
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Aplicación:
          </span>
          <div
            className={`hub-filter-chip ${filterAplicacion === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterAplicacion('todos')}
          >
            Todos ({servicios.length})
          </div>
          <div
            className={`hub-filter-chip ${filterAplicacion === 'nave' ? 'active' : ''}`}
            onClick={() => setFilterAplicacion('nave')}
          >
            <IonIcon icon={boatOutline} /> Por Nave
          </div>
          <div
            className={`hub-filter-chip ${filterAplicacion === 'maniobra' ? 'active' : ''}`}
            onClick={() => setFilterAplicacion('maniobra')}
          >
            <IonIcon icon={optionsOutline} /> Por Maniobra
          </div>
          <div
            className={`hub-filter-chip ${filterAplicacion === 'carga' ? 'active' : ''}`}
            onClick={() => setFilterAplicacion('carga')}
          >
            <IonIcon icon={pricetagsOutline} /> Por Carga
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={pricetagsOutline} /> Tarifario Oficial SIA
            </div>
            <div className="min-kpi-value">{servicios.length} Servicios</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tarifas Vigentes
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Homologación
            </div>
            <div className="min-kpi-value">Moneda USD</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tarifa Base Portuaria
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Regulación Portuaria
            </div>
            <div className="min-kpi-value">Tarifas Aprobadas</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Normativa Vigente
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Servicio Portuario y Código (Toca para detalles CRUD)</div>
          <div className="hub-col-meta">Tarifa Oficial</div>
          <div className="hub-col-status">Estado Regulatorio</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            <IonSpinner name="crescent" color="primary" />
            <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>Cargando catálogo tarifario...</p>
          </div>
        ) : filteredServicios.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron servicios con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredServicios.map((s) => (
              <div
                className="hub-item-card"
                key={s.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(s)}
                title="Toca para ver ficha o editar servicio"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={pricetagsOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{s.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={optionsOutline} style={{ fontSize: '13px' }} />
                      Código: {s.codigo} &bull; Aplicación: {s.aplicacion} &bull; ID #{s.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={cashOutline} />
                        {s.tarifa}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className={`min-badge ${s.estado === 'Vigente' ? 'min-badge-green' : 'min-badge-blue'}`}>
                        <IonIcon icon={checkmarkCircleOutline} />
                        {s.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions" style={{ display: 'flex', gap: '4px' }}>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-edit"
                      onClick={(evt) => {
                        evt.stopPropagation();
                        abrirEditar(s);
                      }}
                      title="Editar servicio"
                    >
                      <IonIcon icon={createOutline} />
                    </IonButton>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-delete"
                      onClick={(evt) => {
                        evt.stopPropagation();
                        handleDeleteServicio(s.id);
                      }}
                      title="Eliminar servicio"
                    >
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL DETALLE DE SERVICIO */}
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
                  <IonIcon icon={pricetagsOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Ficha de Tarifa SIA</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedServicio?.nombre}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedServicio && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Código SIA</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0c66e4' }}>{selectedServicio.codigo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Aplicación</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedServicio.aplicacion}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Tarifa Aprobada</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0c66e4' }}>{selectedServicio.tarifa}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Estado</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedServicio.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Tarifario Portuario Oficial ENAPU</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Sistema Integrado de Administración Portuaria &bull; ID #{selectedServicio.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteServicio(selectedServicio.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedServicio)} style={{ '--border-radius': '8px' }}>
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

        {/* 8. MODAL CREAR NUEVO SERVICIO (+ Nuevo Servicio) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Nuevo Servicio Portuario</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Agregar partida al tarifario oficial SIA</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateServicio}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre / Descripción del Servicio</label>
                  <IonInput
                    value={formData.nombre}
                    placeholder="Ej. Amarre y Desamarre Nocturno"
                    onIonInput={(e) => setFormData({ ...formData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Código SIA</label>
                    <IonInput
                      value={formData.codigo}
                      placeholder="Ej. SERV-06"
                      onIonInput={(e) => setFormData({ ...formData, codigo: e.detail.value!.toUpperCase() })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Aplicación</label>
                    <IonSelect
                      value={formData.aplicacion}
                      onIonChange={(e) => setFormData({ ...formData, aplicacion: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Por Nave">Por Nave</IonSelectOption>
                      <IonSelectOption value="Por Maniobra">Por Maniobra</IonSelectOption>
                      <IonSelectOption value="Por Carga">Por Carga</IonSelectOption>
                      <IonSelectOption value="Por Contenedor">Por Contenedor</IonSelectOption>
                      <IonSelectOption value="Por Hora">Por Hora</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tarifa Base (USD)</label>
                    <IonInput
                      type="number"
                      step="0.01"
                      value={formData.tarifa_num}
                      placeholder="Ej. 150.00"
                      onIonInput={(e) => setFormData({ ...formData, tarifa_num: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado Regulatorio</label>
                    <IonSelect
                      value={formData.estado}
                      onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Vigente">Vigente - Aprobado</IonSelectOption>
                      <IonSelectOption value="En Revisión">En Revisión</IonSelectOption>
                      <IonSelectOption value="Suspendido">Suspendido</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Servicio
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR SERVICIO (CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Servicio</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Modificar tarifa o condiciones #{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateServicio}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre / Descripción</label>
                  <IonInput
                    value={editFormData.nombre}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Código SIA</label>
                    <IonInput
                      value={editFormData.codigo}
                      onIonInput={(e) => setEditFormData({ ...editFormData, codigo: e.detail.value!.toUpperCase() })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Aplicación</label>
                    <IonSelect
                      value={editFormData.aplicacion}
                      onIonChange={(e) => setEditFormData({ ...editFormData, aplicacion: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Por Nave">Por Nave</IonSelectOption>
                      <IonSelectOption value="Por Maniobra">Por Maniobra</IonSelectOption>
                      <IonSelectOption value="Por Carga">Por Carga</IonSelectOption>
                      <IonSelectOption value="Por Contenedor">Por Contenedor</IonSelectOption>
                      <IonSelectOption value="Por Hora">Por Hora</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tarifa Expresada</label>
                    <IonInput
                      value={editFormData.tarifa}
                      onIonInput={(e) => setEditFormData({ ...editFormData, tarifa: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado</label>
                    <IonSelect
                      value={editFormData.estado}
                      onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Vigente">Vigente - Aprobado</IonSelectOption>
                      <IonSelectOption value="En Revisión">En Revisión</IonSelectOption>
                      <IonSelectOption value="Suspendido">Suspendido</IonSelectOption>
                    </IonSelect>
                  </div>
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

export default Servicios;
