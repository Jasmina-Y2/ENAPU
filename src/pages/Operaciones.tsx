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
  IonModal,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonToast,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  boatOutline,
  trendingUpOutline,
  personOutline,
  locationOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  layersOutline,
  timeOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

interface OperacionDemo {
  id: number;
  nave: string;
  terminal: string;
  tipo_mov: string;
  tm: string;
  estado: string;
  fecha: string;
}

const Operaciones: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEstado, setFilterEstado] = useState('todos');

  // Modales
  const [selectedOp, setSelectedOp] = useState<OperacionDemo | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Lista de Operaciones
  const [operaciones, setOperaciones] = useState<OperacionDemo[]>([
    { id: 101, nave: 'B/M MAERSK DANUBE', terminal: 'Terminal Portuario Callao', tipo_mov: 'Descarga Contenedores', tm: '14,250 TM', estado: 'En Operación', fecha: '2026-11-03' },
    { id: 102, nave: 'B/M CSAV TOCONAO', terminal: 'Terminal Portuario Ilo', tipo_mov: 'Embarque Cobre a Granel', tm: '22,400 TM', estado: 'En Atraque', fecha: '2026-11-03' },
    { id: 103, nave: 'BARCAZA LORETO II', terminal: 'Terminal Portuario Iquitos', tipo_mov: 'Descarga Carga General', tm: '3,800 TM', estado: 'Completado', fecha: '2026-11-02' },
    { id: 104, nave: 'B/M MSC KATIE', terminal: 'Terminal Portuario Callao', tipo_mov: 'Transferencia TEUs', tm: '18,900 TM', estado: 'Programado', fecha: '2026-11-04' },
    { id: 105, nave: 'B/C HUALLAGA V', terminal: 'Terminal Portuario Yurimaguas', tipo_mov: 'Carga Fraccionada', tm: '1,950 TM', estado: 'En Operación', fecha: '2026-11-03' },
  ]);

  // Formulario Crear
  const [formData, setFormData] = useState({
    nave: '',
    terminal: 'Terminal Portuario Callao',
    tipo_mov: 'Descarga Contenedores',
    tm: '12,000 TM',
    estado: 'En Operación',
    fecha: new Date().toISOString().slice(0, 10),
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<OperacionDemo>({
    id: 0,
    nave: '',
    terminal: '',
    tipo_mov: '',
    tm: '',
    estado: 'En Operación',
    fecha: '',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const abrirDetalle = (op: OperacionDemo) => {
    setSelectedOp(op);
    setShowDetailModal(true);
  };

  const abrirEditar = (op: OperacionDemo) => {
    setEditFormData({ ...op });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR OPERACIÓN (POST)
  const handleCreateOperacion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nave.trim()) {
      notificar('Por favor ingrese el nombre de la nave');
      return;
    }

    const nuevaOperacion: OperacionDemo = {
      id: Date.now() % 10000,
      ...formData,
    };

    try {
      await fetch(ENDPOINTS.OPERACION_PORTUARIA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setOperaciones([nuevaOperacion, ...operaciones]);
    setShowCreateModal(false);
    setFormData({
      nave: '',
      terminal: 'Terminal Portuario Callao',
      tipo_mov: 'Descarga Contenedores',
      tm: '12,000 TM',
      estado: 'En Operación',
      fecha: new Date().toISOString().slice(0, 10),
    });
    notificar(`Operación para ${nuevaOperacion.nave} registrada exitosamente`);
  };

  // 2. ACTUALIZAR OPERACIÓN (PUT)
  const handleUpdateOperacion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${ENDPOINTS.OPERACION_PORTUARIA}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setOperaciones((prev) =>
      prev.map((op) => (op.id === editFormData.id ? editFormData : op))
    );
    setShowEditModal(false);
    notificar(`Maniobra de ${editFormData.nave} actualizada correctamente`);
  };

  // 3. ELIMINAR OPERACIÓN (DELETE)
  const handleDeleteOperacion = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este registro de operación?')) {
      return;
    }
    try {
      await fetch(`${ENDPOINTS.OPERACION_PORTUARIA}/${id}`, { method: 'DELETE' });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setOperaciones((prev) => prev.filter((op) => op.id !== id));
    setShowDetailModal(false);
    setShowEditModal(false);
    notificar('Operación portuaria eliminada');
  };

  const filteredOperaciones = operaciones.filter((op) => {
    const matchesSearch =
      op.nave.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.terminal.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.tipo_mov.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.estado.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesEstado =
      filterEstado === 'todos' || op.estado.toLowerCase() === filterEstado.toLowerCase();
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
          <IonTitle>Operaciones Portuarias</IonTitle>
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
            <h1 className="hub-title">Operaciones Portuarias</h1>
            <span className="hub-title-count">{operaciones.length} Maniobras</span>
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

            <IonButton className="hub-primary-btn" onClick={() => setShowCreateModal(true)}>
              <IonIcon slot="start" icon={addOutline} />
              + Nueva Operación
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Filtros:
          </span>
          <div
            className={`hub-filter-chip ${filterEstado === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterEstado('todos')}
          >
            Todas ({operaciones.length})
          </div>
          <div
            className={`hub-filter-chip ${filterEstado === 'en operación' ? 'active' : ''}`}
            onClick={() => setFilterEstado('en operación')}
          >
            <IonIcon icon={timeOutline} /> En Operación
          </div>
          <div
            className={`hub-filter-chip ${filterEstado === 'en atraque' ? 'active' : ''}`}
            onClick={() => setFilterEstado('en atraque')}
          >
            <IonIcon icon={boatOutline} /> En Atraque
          </div>
          <div
            className={`hub-filter-chip ${filterEstado === 'completado' ? 'active' : ''}`}
            onClick={() => setFilterEstado('completado')}
          >
            <IonIcon icon={checkmarkCircleOutline} /> Completado
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={boatOutline} /> Tráfico Registrado
            </div>
            <div className="min-kpi-value">{operaciones.length} Maniobras</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> En Monitoreo Activo
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={trendingUpOutline} /> Carga Movilizada
            </div>
            <div className="min-kpi-value">61,300 TM</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Toneladas Métricas
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personOutline} /> Encargado de Módulo
            </div>
            <div className="min-kpi-value">Steven Cañete</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Asignación Oficial
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Nave / Buque y Terminal (Toca para opciones CRUD)</div>
          <div className="hub-col-meta">Volumen Carga</div>
          <div className="hub-col-status">Estado de Maniobra</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredOperaciones.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron operaciones portuarias con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredOperaciones.map((op) => (
              <div
                className="hub-item-card"
                key={op.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(op)}
                title="Toca para ver ficha o editar maniobra"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={boatOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{op.nave}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={locationOutline} style={{ fontSize: '13px' }} />
                      {op.terminal} • {op.tipo_mov} • Fecha: {op.fecha} • ID #{op.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <span className="hub-col-meta">
                    <span className="min-chip min-chip-blue">
                      <IonIcon icon={layersOutline} />
                      {op.tm}
                    </span>
                  </span>

                  <span className="hub-col-status">
                    <span className={`min-badge ${op.estado === 'Completado' ? 'min-badge-gray' : 'min-badge-green'}`}>
                      <IonIcon icon={checkmarkCircleOutline} />
                      {op.estado}
                    </span>
                  </span>

                  <div className="hub-col-actions" style={{ display: 'flex', gap: '4px' }}>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirEditar(op);
                      }}
                      title="Editar maniobra"
                    >
                      <IonIcon icon={createOutline} style={{ color: '#0c66e4' }} />
                    </IonButton>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteOperacion(op.id);
                      }}
                      title="Eliminar maniobra"
                    >
                      <IonIcon icon={trashOutline} style={{ color: '#ef4444' }} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL DETALLE DE OPERACIÓN */}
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
                  <IonIcon icon={boatOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Bitácora de Maniobra SIO</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedOp?.nave}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedOp && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Terminal</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedOp.terminal}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Tipo de Movimiento</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0c66e4' }}>{selectedOp.tipo_mov}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Carga</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>{selectedOp.tm}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Estado</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedOp.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={personOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Supervisor de Muelle</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Steven Cañete &bull; ENAPU S.A.</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Fecha: {selectedOp.fecha} &bull; Operación #{selectedOp.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteOperacion(selectedOp.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedOp)} style={{ '--border-radius': '8px' }}>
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

        {/* 8. MODAL CREAR NUEVA OPERACIÓN (FORMULARIO CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Nueva Operación Portuaria</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Registro del ciclo de maniobra marítima SIO</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateOperacion}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre de la Nave / Buque</label>
                  <IonInput
                    value={formData.nave}
                    placeholder="Ej. B/M CMA CGM PERU"
                    onIonInput={(e) => setFormData({ ...formData, nave: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Terminal Portuario</label>
                  <IonSelect
                    value={formData.terminal}
                    onIonChange={(e) => setFormData({ ...formData, terminal: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="Terminal Portuario Callao">Terminal Portuario Callao</IonSelectOption>
                    <IonSelectOption value="Terminal Portuario Ilo">Terminal Portuario Ilo</IonSelectOption>
                    <IonSelectOption value="Terminal Portuario Iquitos">Terminal Portuario Iquitos</IonSelectOption>
                    <IonSelectOption value="Terminal Portuario Yurimaguas">Terminal Portuario Yurimaguas</IonSelectOption>
                    <IonSelectOption value="Terminal Portuario Salaverry">Terminal Portuario Salaverry</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tipo de Maniobra</label>
                    <IonSelect
                      value={formData.tipo_mov}
                      onIonChange={(e) => setFormData({ ...formData, tipo_mov: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Descarga Contenedores">Descarga Contenedores</IonSelectOption>
                      <IonSelectOption value="Embarque Cobre a Granel">Embarque Granel</IonSelectOption>
                      <IonSelectOption value="Transferencia TEUs">Transferencia TEUs</IonSelectOption>
                      <IonSelectOption value="Carga Fraccionada">Carga Fraccionada</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Carga (TM)</label>
                    <IonInput
                      value={formData.tm}
                      placeholder="Ej. 18,500 TM"
                      onIonInput={(e) => setFormData({ ...formData, tm: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado</label>
                    <IonSelect
                      value={formData.estado}
                      onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="En Operación">En Operación</IonSelectOption>
                      <IonSelectOption value="En Atraque">En Atraque</IonSelectOption>
                      <IonSelectOption value="Programado">Programado</IonSelectOption>
                      <IonSelectOption value="Completado">Completado</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Fecha</label>
                    <IonInput
                      type="date"
                      value={formData.fecha}
                      onIonInput={(e) => setFormData({ ...formData, fecha: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Operación
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR OPERACIÓN (ACTUALIZAR CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Operación Portuaria</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Actualización de Maniobra #{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateOperacion}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre de la Nave</label>
                  <IonInput
                    value={editFormData.nave}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nave: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Terminal</label>
                  <IonInput
                    value={editFormData.terminal}
                    onIonInput={(e) => setEditFormData({ ...editFormData, terminal: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tipo de Maniobra</label>
                    <IonInput
                      value={editFormData.tipo_mov}
                      onIonInput={(e) => setEditFormData({ ...editFormData, tipo_mov: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Carga (TM)</label>
                    <IonInput
                      value={editFormData.tm}
                      onIonInput={(e) => setEditFormData({ ...editFormData, tm: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado</label>
                  <IonSelect
                    value={editFormData.estado}
                    onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="En Operación">En Operación</IonSelectOption>
                    <IonSelectOption value="En Atraque">En Atraque</IonSelectOption>
                    <IonSelectOption value="Programado">Programado</IonSelectOption>
                    <IonSelectOption value="Completado">Completado</IonSelectOption>
                  </IonSelect>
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

        {/* 10. TOAST NOTIFICADOR */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          position="bottom"
          color="dark"
        />
      </IonContent>
    </IonPage>
  );
};

export default Operaciones;
