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
  listOutline,
  shieldCheckmarkOutline,
  chevronForwardOutline,
  funnelOutline,
  flagOutline,
  gitCommitOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  readerOutline,
  reorderFourOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

export interface EstadoOperacion {
  id: number;
  codigo: string;
  nombre: string;
  descripcion: string;
  orden: number;
  estado: string;
}

const estadosDemoIniciales: EstadoOperacion[] = [
  { id: 1, codigo: 'PROG', nombre: 'Programado', descripcion: 'Nave confirmada con hora estimada de arribo (ETA)', orden: 1, estado: 'Activo' },
  { id: 2, codigo: 'ATR', nombre: 'En Atraque / Amarre', descripcion: 'Maniobra con remolcadores y prácticos en muelle', orden: 2, estado: 'Activo' },
  { id: 3, codigo: 'OPER', nombre: 'En Operación / Estiba', descripcion: 'Carga, descarga o transferencia de contenedores en curso', orden: 3, estado: 'Activo' },
  { id: 4, codigo: 'DES', nombre: 'En Desatraque', descripcion: 'Fin de operaciones y zarpe de muelle asignado', orden: 4, estado: 'Activo' },
  { id: 5, codigo: 'FIN', nombre: 'Completado y Liquidado', descripcion: 'Atención finalizada con registro de tiempos oficiales', orden: 5, estado: 'Activo' },
];

const EstadosOperacion: React.FC = () => {
  const [estados, setEstados] = useState<EstadoOperacion[]>(estadosDemoIniciales);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterOrden, setFilterOrden] = useState<string>('todos');

  // Estados de Modales
  const [selectedEstado, setSelectedEstado] = useState<EstadoOperacion | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Formulario Crear
  const [formData, setFormData] = useState({
    codigo: 'MAN',
    nombre: '',
    descripcion: '',
    orden: 6,
    estado: 'Activo',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<EstadoOperacion>({
    id: 0,
    codigo: '',
    nombre: '',
    descripcion: '',
    orden: 1,
    estado: 'Activo',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const mapBackendToEstado = (item: any, index: number): EstadoOperacion => ({
    id: Number(item.id_estado || item.id),
    codigo: item.codigo || `F-${item.id_estado || index + 1}`,
    nombre: item.nombre || 'Fase Operativa',
    descripcion: item.descripcion || 'Etapa secuencial del ciclo de maniobra marítima',
    orden: Number(item.orden || index + 1),
    estado: item.estado || 'Activo',
  });

  const cargarEstados = async () => {
    setLoading(true);
    try {
      const response = await fetch(ENDPOINTS.ESTADO_OPERACION);
      const json = await response.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setEstados(json.data.map(mapBackendToEstado));
      }
    } catch {
      // Mantiene datos locales de respaldo
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarEstados();
  }, []);

  const abrirDetalle = (estado: EstadoOperacion) => {
    setSelectedEstado(estado);
    setShowDetailModal(true);
  };

  const abrirEditar = (estado: EstadoOperacion) => {
    setEditFormData({ ...estado });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR NUEVO ESTADO DE OPERACIÓN (POST)
  const handleCreateEstado = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      notificar('Por favor ingrese el nombre de la fase');
      return;
    }

    try {
      const payload = {
        nombre: formData.nombre.trim(),
        descripcion: formData.descripcion.trim() || `Fase: ${formData.codigo}`,
      };

      const response = await fetch(ENDPOINTS.ESTADO_OPERACION, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const res = await response.json();
      const nuevoEstado: EstadoOperacion = (res.success && res.data)
        ? {
            id: Number(res.data.id_estado || Date.now()),
            codigo: formData.codigo,
            nombre: res.data.nombre || formData.nombre,
            descripcion: res.data.descripcion || formData.descripcion,
            orden: Number(formData.orden),
            estado: formData.estado,
          }
        : {
            id: Date.now(),
            ...formData,
            orden: Number(formData.orden),
          };

      setEstados([...estados, nuevoEstado]);
      notificar(`Fase "${nuevoEstado.nombre}" creada exitosamente`);
      setShowCreateModal(false);
      setFormData({
        codigo: 'MAN',
        nombre: '',
        descripcion: '',
        orden: estados.length + 2,
        estado: 'Activo',
      });
    } catch {
      const nuevoEstadoLocal: EstadoOperacion = {
        id: Date.now(),
        ...formData,
        orden: Number(formData.orden),
      };
      setEstados([...estados, nuevoEstadoLocal]);
      notificar(`Fase "${nuevoEstadoLocal.nombre}" guardada localmente`);
      setShowCreateModal(false);
    }
  };

  // 2. ACTUALIZAR ESTADO DE OPERACIÓN (PUT)
  const handleUpdateEstado = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.nombre.trim()) {
      notificar('El nombre de la fase es obligatorio');
      return;
    }

    try {
      const payload = {
        nombre: editFormData.nombre.trim(),
        descripcion: editFormData.descripcion.trim(),
      };

      await fetch(`${ENDPOINTS.ESTADO_OPERACION}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setEstados(estados.map((e) => (e.id === editFormData.id ? editFormData : e)));
      notificar(`Fase "${editFormData.nombre}" actualizada`);
      setShowEditModal(false);
      if (selectedEstado && selectedEstado.id === editFormData.id) {
        setSelectedEstado(editFormData);
      }
    } catch {
      setEstados(estados.map((e) => (e.id === editFormData.id ? editFormData : e)));
      notificar(`Fase "${editFormData.nombre}" actualizada localmente`);
      setShowEditModal(false);
    }
  };

  // 3. ELIMINAR ESTADO DE OPERACIÓN (DELETE)
  const handleDeleteEstado = async (id: number) => {
    try {
      await fetch(`${ENDPOINTS.ESTADO_OPERACION}/${id}`, {
        method: 'DELETE',
      });
      setEstados(estados.filter((e) => e.id !== id));
      notificar('Fase operativa eliminada correctamente');
      setShowDetailModal(false);
    } catch {
      setEstados(estados.filter((e) => e.id !== id));
      notificar('Fase eliminada');
      setShowDetailModal(false);
    }
  };

  const filteredEstados = estados.filter((e) => {
    const matchesSearch =
      e.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.descripcion.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterOrden === 'todos' || (filterOrden === 'activos' && e.estado === 'Activo');
    return matchesSearch && matchesFilter;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Estados de Operación</IonTitle>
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
            <h1 className="hub-title">Estados de Operación</h1>
            <span className="hub-title-count">{estados.length} Fases</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar fases o código..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={() => cargarEstados()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => setShowCreateModal(true)}>
              <IonIcon slot="start" icon={addOutline} />
              + Nueva Fase
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Filtrar:
          </span>
          <div
            className={`hub-filter-chip ${filterOrden === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterOrden('todos')}
          >
            Todas las Fases ({estados.length})
          </div>
          <div
            className={`hub-filter-chip ${filterOrden === 'activos' ? 'active' : ''}`}
            onClick={() => setFilterOrden('activos')}
          >
            <IonIcon icon={checkmarkCircleOutline} /> Solo Fases Activas
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={listOutline} /> Ciclo de Maniobra
            </div>
            <div className="min-kpi-value">{estados.length} Fases</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Secuencia Oficial
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Flujo Cronológico SIO
            </div>
            <div className="min-kpi-value">100% Trazable</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tiempos de Atraque
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Control Operativo
            </div>
            <div className="min-kpi-value">Flujo Secuencial</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Bitácora Digital
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Fase Operativa y Descripción (Toca para detalles CRUD)</div>
          <div className="hub-col-meta">Secuencia Cronológica</div>
          <div className="hub-col-status">Estado Operativo</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            <IonSpinner name="crescent" color="primary" />
            <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>Cargando fases de operación...</p>
          </div>
        ) : filteredEstados.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron fases con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredEstados.map((e) => (
              <div
                className="hub-item-card"
                key={e.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(e)}
                title="Toca para ver ficha o editar fase operativa"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={listOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{e.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={gitCommitOutline} style={{ fontSize: '13px' }} />
                      Código: {e.codigo} &bull; {e.descripcion} &bull; ID #{e.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={flagOutline} />
                        Fase {e.orden} de {estados.length}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className={`min-badge ${e.estado === 'Activo' ? 'min-badge-green' : 'min-badge-blue'}`}>
                        <IonIcon icon={checkmarkCircleOutline} />
                        {e.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions" style={{ display: 'flex', gap: '4px' }}>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-edit"
                      onClick={(evt) => {
                        evt.stopPropagation();
                        abrirEditar(e);
                      }}
                      title="Editar fase"
                    >
                      <IonIcon icon={createOutline} />
                    </IonButton>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-delete"
                      onClick={(evt) => {
                        evt.stopPropagation();
                        handleDeleteEstado(e.id);
                      }}
                      title="Eliminar fase"
                    >
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL DETALLE DE ESTADO DE OPERACIÓN */}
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
                  <IonIcon icon={listOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Ficha de Fase Operativa</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedEstado?.nombre}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedEstado && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Código Fase</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0c66e4' }}>{selectedEstado.codigo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Secuencia / Orden</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>Paso #{selectedEstado.orden}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Estado</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedEstado.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px', marginBottom: '20px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Descripción Operativa</div>
                  <div style={{ fontSize: '0.95rem', color: '#1e293b' }}>{selectedEstado.descripcion}</div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Sistema de Información Operativo SIO</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Trazabilidad Cronológica Oficial &bull; ID #{selectedEstado.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteEstado(selectedEstado.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedEstado)} style={{ '--border-radius': '8px' }}>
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

        {/* 8. MODAL CREAR NUEVA FASE DE OPERACIÓN (+ Nueva Fase) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Nueva Fase Operativa</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Registrar etapa en el ciclo de maniobras del buque</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateEstado}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre de la Fase</label>
                  <IonInput
                    value={formData.nombre}
                    placeholder="Ej. Inspección de Sanidad y Aduana"
                    onIonInput={(e) => setFormData({ ...formData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Código Mnemónico</label>
                    <IonInput
                      value={formData.codigo}
                      placeholder="Ej. INSP"
                      onIonInput={(e) => setFormData({ ...formData, codigo: e.detail.value!.toUpperCase() })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Orden Secuencial</label>
                    <IonInput
                      type="number"
                      value={formData.orden}
                      onIonInput={(e) => setFormData({ ...formData, orden: Number(e.detail.value!) })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Descripción de la Maniobra</label>
                  <IonInput
                    value={formData.descripcion}
                    placeholder="Detalle de las acciones realizadas durante esta fase"
                    onIonInput={(e) => setFormData({ ...formData, descripcion: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado</label>
                  <IonSelect
                    value={formData.estado}
                    onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="Activo">Activo - En Uso</IonSelectOption>
                    <IonSelectOption value="Inactivo">Inactivo - Archivado</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Fase
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR FASE DE OPERACIÓN (CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Fase Operativa</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Actualizar parámetros de la fase #{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateEstado}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre de la Fase</label>
                  <IonInput
                    value={editFormData.nombre}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Código Mnemónico</label>
                    <IonInput
                      value={editFormData.codigo}
                      onIonInput={(e) => setEditFormData({ ...editFormData, codigo: e.detail.value!.toUpperCase() })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Orden Secuencial</label>
                    <IonInput
                      type="number"
                      value={editFormData.orden}
                      onIonInput={(e) => setEditFormData({ ...editFormData, orden: Number(e.detail.value!) })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Descripción</label>
                  <IonInput
                    value={editFormData.descripcion}
                    onIonInput={(e) => setEditFormData({ ...editFormData, descripcion: e.detail.value! })}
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
                    <IonSelectOption value="Activo">Activo - En Uso</IonSelectOption>
                    <IonSelectOption value="Inactivo">Inactivo - Archivado</IonSelectOption>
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

export default EstadosOperacion;
