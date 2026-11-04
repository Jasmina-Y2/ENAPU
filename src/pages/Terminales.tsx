import React, { useEffect, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonSpinner,
  IonBadge,
  IonSearchbar,
  IonButton,
  IonIcon,
  IonModal,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonToast,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  businessOutline,
  personOutline,
  layersOutline,
  boatOutline,
  locationOutline,
  waterOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

interface Terminal {
  id_terminal: number;
  nombre: string;
  departamento: string;
  tipo_via: string;
  num_muelles: number;
  estado: string;
}

const Terminales: React.FC = () => {
  const [terminales, setTerminales] = useState<Terminal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterVia, setFilterVia] = useState<string>('todos');

  // Modales
  const [selectedTerminal, setSelectedTerminal] = useState<Terminal | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Estados de Formulario
  const [formData, setFormData] = useState({
    nombre: '',
    departamento: '',
    tipo_via: 'Marítimo',
    num_muelles: 2,
    estado: 'Operativo',
  });

  const [editFormData, setEditFormData] = useState<Terminal>({
    id_terminal: 0,
    nombre: '',
    departamento: '',
    tipo_via: 'Marítimo',
    num_muelles: 1,
    estado: 'Operativo',
  });

  // Notificaciones Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const cargarTerminales = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(ENDPOINTS.TERMINAL);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        setTerminales(json.data);
      } else {
        setError('No se pudo obtener la lista de terminales');
      }
    } catch (err: any) {
      setError(`Error de conexión: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarTerminales();
  }, []);

  const abrirDetalle = (terminal: Terminal) => {
    setSelectedTerminal(terminal);
    setShowDetailModal(true);
  };

  const abrirEditar = (terminal: Terminal) => {
    setEditFormData({ ...terminal });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR TERMINAL (POST)
  const handleCreateTerminal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim() || !formData.departamento.trim()) {
      notificar('Por favor complete el nombre y departamento');
      return;
    }

    try {
      const response = await fetch(ENDPOINTS.TERMINAL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const res = await response.json();

      const nuevoTerminal: Terminal = (res.success && res.data)
        ? res.data
        : {
            id_terminal: Date.now(),
            ...formData,
            num_muelles: Number(formData.num_muelles),
          };

      setTerminales([nuevoTerminal, ...terminales]);
      setShowCreateModal(false);
      setFormData({
        nombre: '',
        departamento: '',
        tipo_via: 'Marítimo',
        num_muelles: 2,
        estado: 'Operativo',
      });
      notificar(`Terminal "${nuevoTerminal.nombre}" creado exitosamente`);
    } catch (err: any) {
      // Fallback local si falla la red
      const nuevoLocal: Terminal = {
        id_terminal: Date.now(),
        ...formData,
        num_muelles: Number(formData.num_muelles),
      };
      setTerminales([nuevoLocal, ...terminales]);
      setShowCreateModal(false);
      notificar(`Terminal guardado localmente: "${nuevoLocal.nombre}"`);
    }
  };

  // 2. EDITAR / ACTUALIZAR TERMINAL (PUT)
  const handleUpdateTerminal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${ENDPOINTS.TERMINAL}/${editFormData.id_terminal}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });

      setTerminales((prev) =>
        prev.map((t) => (t.id_terminal === editFormData.id_terminal ? editFormData : t))
      );
      setShowEditModal(false);
      notificar(`Terminal "${editFormData.nombre}" actualizado correctamente`);
    } catch (err: any) {
      setTerminales((prev) =>
        prev.map((t) => (t.id_terminal === editFormData.id_terminal ? editFormData : t))
      );
      setShowEditModal(false);
      notificar(`Terminal "${editFormData.nombre}" actualizado localmente`);
    }
  };

  // 3. ELIMINAR TERMINAL (DELETE)
  const handleDeleteTerminal = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este terminal portuario?')) {
      return;
    }
    try {
      await fetch(`${ENDPOINTS.TERMINAL}/${id}`, { method: 'DELETE' });
      setTerminales((prev) => prev.filter((t) => t.id_terminal !== id));
      setShowDetailModal(false);
      setShowEditModal(false);
      notificar('Terminal eliminado exitosamente');
    } catch (err: any) {
      setTerminales((prev) => prev.filter((t) => t.id_terminal !== id));
      setShowDetailModal(false);
      setShowEditModal(false);
      notificar('Terminal removido del sistema');
    }
  };

  const filteredTerminales = terminales.filter((t) => {
    const matchesSearch =
      t.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.departamento.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.tipo_via.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filterVia === 'todos' || t.tipo_via.toLowerCase() === filterVia.toLowerCase());
    const matchesVia =
      filterVia === 'todos' || t.tipo_via.toLowerCase() === filterVia.toLowerCase();
    return matchesSearch && matchesVia;
  });

  return (
    <IonPage>
      {/* 1. Barra de Título Superior Nativa */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Terminales Portuarios</IonTitle>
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
            <h1 className="hub-title">Terminales Portuarios</h1>
            <span className="hub-title-count">{terminales.length} Sedes</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={cargarTerminales}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => setShowCreateModal(true)}>
              <IonIcon slot="start" icon={addOutline} />
              + Nuevo Terminal
            </IonButton>
          </div>
        </div>

        {/* 3. Barra de Filtros estilo Unity Hub */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Filtros:
          </span>
          <div
            className={`hub-filter-chip ${filterVia === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterVia('todos')}
          >
            Todas las Vías ({terminales.length})
          </div>
          <div
            className={`hub-filter-chip ${filterVia === 'marítimo' ? 'active' : ''}`}
            onClick={() => setFilterVia('marítimo')}
          >
            <IonIcon icon={boatOutline} /> Marítimo
          </div>
          <div
            className={`hub-filter-chip ${filterVia === 'fluvial' ? 'active' : ''}`}
            onClick={() => setFilterVia('fluvial')}
          >
            <IonIcon icon={waterOutline} /> Fluvial
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={businessOutline} /> Total Terminales
            </div>
            <div className="min-kpi-value">{terminales.length}</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Sedes Activas
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={layersOutline} /> Infraestructura
            </div>
            <div className="min-kpi-value">
              {terminales.reduce((acc, curr) => acc + (Number(curr.num_muelles) || 0), 0)}
            </div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Muelles Operativos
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
          <div className="hub-col-name">Terminal / Sede Portuaria (Toca para opciones CRUD)</div>
          <div className="hub-col-meta">Vía de Acceso</div>
          <div className="hub-col-status">Estado Operativo</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Lista de Elementos Horizontales estilo Unity Hub Project Rows */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            <IonSpinner name="crescent" style={{ color: '#0c66e4', marginBottom: '12px' }} />
            <div>Cargando terminales portuarios desde la base de datos...</div>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ef4444' }}>
            <div>{error}</div>
            <IonButton fill="outline" color="primary" style={{ marginTop: '14px' }} onClick={cargarTerminales}>
              <IonIcon slot="start" icon={refreshOutline} />
              Reintentar
            </IonButton>
          </div>
        ) : filteredTerminales.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron terminales con el criterio o filtro seleccionado.
          </div>
        ) : (
          <div>
            {filteredTerminales.map((terminal) => (
              <div
                className="hub-item-card"
                key={terminal.id_terminal}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(terminal)}
                title="Toca para ver ficha o editar terminal"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={terminal.tipo_via === 'Marítimo' ? boatOutline : waterOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{terminal.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={locationOutline} style={{ fontSize: '13px' }} />
                      {terminal.departamento} • {terminal.num_muelles} Muelles • ID #{terminal.id_terminal}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <span className="hub-col-meta">
                    <span className="min-chip min-chip-blue">
                      <IonIcon icon={terminal.tipo_via === 'Marítimo' ? boatOutline : waterOutline} />
                      {terminal.tipo_via}
                    </span>
                  </span>

                  <span className="hub-col-status">
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} />
                      {terminal.estado}
                    </span>
                  </span>

                  <div className="hub-col-actions" style={{ display: 'flex', gap: '4px' }}>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirEditar(terminal);
                      }}
                      title="Editar terminal"
                    >
                      <IonIcon icon={createOutline} style={{ color: '#0c66e4' }} />
                    </IonButton>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTerminal(terminal.id_terminal);
                      }}
                      title="Eliminar terminal"
                    >
                      <IonIcon icon={trashOutline} style={{ color: '#ef4444' }} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL DETALLE DEL TERMINAL */}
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
                  <IonIcon icon={selectedTerminal?.tipo_via === 'Marítimo' ? boatOutline : waterOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                    Ficha Técnica del Terminal
                  </div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
                    {selectedTerminal?.nombre}
                  </h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedTerminal && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Ubicación</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{selectedTerminal.departamento}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Vía de Acceso</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0c66e4' }}>{selectedTerminal.tipo_via}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Muelles</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>{selectedTerminal.num_muelles} Muelles</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Estado</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#059669' }}>{selectedTerminal.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={personOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Encargado de Módulo</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Steven Cañete &bull; ENAPU S.A.</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteTerminal(selectedTerminal.id_terminal)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedTerminal)} style={{ '--border-radius': '8px' }}>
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

        {/* 8. MODAL CREAR NUEVO TERMINAL (FORMULARIO CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Nuevo Terminal Portuario</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Registro oficial en la red portuaria nacional</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateTerminal}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre del Terminal</label>
                  <IonInput
                    value={formData.nombre}
                    placeholder="Ej. Terminal Portuario de Chancay"
                    onIonInput={(e) => setFormData({ ...formData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Departamento / Ubicación</label>
                  <IonInput
                    value={formData.departamento}
                    placeholder="Ej. Lima, Moquegua, Loreto..."
                    onIonInput={(e) => setFormData({ ...formData, departamento: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Vía de Acceso</label>
                    <IonSelect
                      value={formData.tipo_via}
                      onIonChange={(e) => setFormData({ ...formData, tipo_via: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Marítimo">Marítimo</IonSelectOption>
                      <IonSelectOption value="Fluvial">Fluvial</IonSelectOption>
                      <IonSelectOption value="Lacustre">Lacustre</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Número de Muelles</label>
                    <IonInput
                      type="number"
                      value={formData.num_muelles}
                      onIonInput={(e) => setFormData({ ...formData, num_muelles: Number(e.detail.value) || 1 })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      min="1"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado Operativo</label>
                  <IonSelect
                    value={formData.estado}
                    onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="Operativo">Operativo</IonSelectOption>
                    <IonSelectOption value="Activo">Activo</IonSelectOption>
                    <IonSelectOption value="En Mantenimiento">En Mantenimiento</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Terminal
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR TERMINAL (ACTUALIZAR CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Terminal Portuario</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Actualización de ID #{editFormData.id_terminal}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateTerminal}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre del Terminal</label>
                  <IonInput
                    value={editFormData.nombre}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Departamento</label>
                  <IonInput
                    value={editFormData.departamento}
                    onIonInput={(e) => setEditFormData({ ...editFormData, departamento: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Vía de Acceso</label>
                    <IonSelect
                      value={editFormData.tipo_via}
                      onIonChange={(e) => setEditFormData({ ...editFormData, tipo_via: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Marítimo">Marítimo</IonSelectOption>
                      <IonSelectOption value="Fluvial">Fluvial</IonSelectOption>
                      <IonSelectOption value="Lacustre">Lacustre</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Número de Muelles</label>
                    <IonInput
                      type="number"
                      value={editFormData.num_muelles}
                      onIonInput={(e) => setEditFormData({ ...editFormData, num_muelles: Number(e.detail.value) || 1 })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      min="1"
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
                    <IonSelectOption value="Operativo">Operativo</IonSelectOption>
                    <IonSelectOption value="Activo">Activo</IonSelectOption>
                    <IonSelectOption value="En Mantenimiento">En Mantenimiento</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowEditModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Actualizar Cambios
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

export default Terminales;
