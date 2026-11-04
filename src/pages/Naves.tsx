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
  navigateOutline,
  speedometerOutline,
  personOutline,
  flagOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  boatOutline,
  barcodeOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

interface NaveDemo {
  id: number;
  imo: string;
  nombre: string;
  bandera: string;
  tipo: string;
  trb: string;
  estado: string;
}

const Naves: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('todos');

  // Modales
  const [selectedNave, setSelectedNave] = useState<NaveDemo | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Lista de Naves
  const [naves, setNaves] = useState<NaveDemo[]>([
    { id: 1, imo: 'IMO 9632064', nombre: 'MAERSK DANUBE', bandera: 'Dinamarca', tipo: 'Portacontenedores', trb: '95,000 TRB', estado: 'Operativo' },
    { id: 2, imo: 'IMO 9529243', nombre: 'CSAV TOCONAO', bandera: 'Liberia', tipo: 'Granelero', trb: '82,500 TRB', estado: 'Operativo' },
    { id: 3, imo: 'IMO 9235282', nombre: 'MSC KATIE', bandera: 'Panamá', tipo: 'Portacontenedores', trb: '110,000 TRB', estado: 'Operativo' },
    { id: 4, imo: 'MAT-IQ-0492', nombre: 'BARCAZA LORETO II', bandera: 'Perú', tipo: 'Barcaza Fluvial', trb: '2,800 TRB', estado: 'Operativo' },
    { id: 5, imo: 'MAT-YU-1092', nombre: 'B/C HUALLAGA V', bandera: 'Perú', tipo: 'Carga General Fluvial', trb: '1,500 TRB', estado: 'Mantenimiento' },
  ]);

  // Formulario Crear
  const [formData, setFormData] = useState({
    nombre: '',
    imo: '',
    bandera: 'Panamá',
    tipo: 'Portacontenedores',
    trb: '50,000 TRB',
    estado: 'Operativo',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<NaveDemo>({
    id: 0,
    nombre: '',
    imo: '',
    bandera: 'Panamá',
    tipo: 'Portacontenedores',
    trb: '50,000 TRB',
    estado: 'Operativo',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const abrirDetalle = (n: NaveDemo) => {
    setSelectedNave(n);
    setShowDetailModal(true);
  };

  const abrirEditar = (n: NaveDemo) => {
    setEditFormData({ ...n });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR NAVE (POST)
  const handleCreateNave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim() || !formData.imo.trim()) {
      notificar('Por favor ingrese el nombre del buque y su matrícula/IMO');
      return;
    }

    const nueva: NaveDemo = {
      id: Date.now() % 10000,
      ...formData,
    };

    try {
      await fetch(ENDPOINTS.NAVE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setNaves([nueva, ...naves]);
    setShowCreateModal(false);
    setFormData({
      nombre: '',
      imo: '',
      bandera: 'Panamá',
      tipo: 'Portacontenedores',
      trb: '50,000 TRB',
      estado: 'Operativo',
    });
    notificar(`Buque "${nueva.nombre}" registrado en padrón`);
  };

  // 2. ACTUALIZAR NAVE (PUT)
  const handleUpdateNave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${ENDPOINTS.NAVE}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setNaves((prev) =>
      prev.map((n) => (n.id === editFormData.id ? editFormData : n))
    );
    setShowEditModal(false);
    notificar(`Ficha de "${editFormData.nombre}" actualizada`);
  };

  // 3. ELIMINAR NAVE (DELETE)
  const handleDeleteNave = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este buque del registro?')) {
      return;
    }
    try {
      await fetch(`${ENDPOINTS.NAVE}/${id}`, { method: 'DELETE' });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setNaves((prev) => prev.filter((n) => n.id !== id));
    setShowDetailModal(false);
    setShowEditModal(false);
    notificar('Nave eliminada del padrón marítimo');
  };

  const filteredNaves = naves.filter((n) => {
    const matchesSearch =
      n.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.imo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      n.tipo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTipo =
      filterTipo === 'todos' || n.tipo.toLowerCase().includes(filterTipo.toLowerCase());
    return matchesSearch && matchesTipo;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Control de Naves</IonTitle>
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
            <h1 className="hub-title">Control de Naves</h1>
            <span className="hub-title-count">{naves.length} Buques</span>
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
              + Nueva Nave
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Tipo de Buque:
          </span>
          <div
            className={`hub-filter-chip ${filterTipo === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterTipo('todos')}
          >
            Todos ({naves.length})
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'portacontenedores' ? 'active' : ''}`}
            onClick={() => setFilterTipo('portacontenedores')}
          >
            <IonIcon icon={boatOutline} /> Portacontenedores
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'granelero' ? 'active' : ''}`}
            onClick={() => setFilterTipo('granelero')}
          >
            <IonIcon icon={speedometerOutline} /> Granelero
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'fluvial' ? 'active' : ''}`}
            onClick={() => setFilterTipo('fluvial')}
          >
            <IonIcon icon={navigateOutline} /> Fluviales
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={navigateOutline} /> Padrón de Naves
            </div>
            <div className="min-kpi-value">{naves.length} Buques</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Registro Autorizado
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={speedometerOutline} /> Flota Mayor TRB
            </div>
            <div className="min-kpi-value">110,000 TRB</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tonelaje Registro Bruto
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Padrón Marítimo
            </div>
            <div className="min-kpi-value">Buques IMO</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Certificación Vigente
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Nave / Buque y Matrícula (Toca para opciones CRUD)</div>
          <div className="hub-col-meta">Bandera / Capacidad</div>
          <div className="hub-col-status">Estado Operativo</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredNaves.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron naves con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredNaves.map((n) => (
              <div
                className="hub-item-card"
                key={n.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(n)}
                title="Toca para ver ficha o editar buque"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={boatOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{n.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={barcodeOutline} style={{ fontSize: '13px' }} />
                      {n.imo} &bull; Bandera: {n.bandera} &bull; Capacidad: {n.trb} &bull; ID #{n.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={flagOutline} />
                        {n.tipo}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className={`min-badge ${n.estado === 'Operativo' ? 'min-badge-green' : 'min-badge-gray'}`}>
                        <IonIcon icon={checkmarkCircleOutline} />
                        {n.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions" style={{ display: 'flex', gap: '4px' }}>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-edit"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirEditar(n);
                      }}
                      title="Editar nave"
                    >
                      <IonIcon icon={createOutline} />
                    </IonButton>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNave(n.id);
                      }}
                      title="Eliminar nave"
                    >
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL DETALLE DE NAVE */}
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
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Ficha Técnica Naval</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedNave?.nombre}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedNave && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Matrícula IMO</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{selectedNave.imo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Bandera</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0c66e4' }}>{selectedNave.bandera}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Tipo</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedNave.tipo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Capacidad</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>{selectedNave.trb}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={personOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Inspector Marítimo</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Steven Cañete &bull; ENAPU S.A.</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteNave(selectedNave.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedNave)} style={{ '--border-radius': '8px' }}>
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

        {/* 8. MODAL CREAR NUEVA NAVE (FORMULARIO CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Nueva Nave / Buque</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Alta en el padrón de flota marítima y fluvial</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateNave}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre del Buque</label>
                  <IonInput
                    value={formData.nombre}
                    placeholder="Ej. B/M EVER GIVEN"
                    onIonInput={(e) => setFormData({ ...formData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Matrícula / IMO</label>
                    <IonInput
                      value={formData.imo}
                      placeholder="IMO 9811000"
                      onIonInput={(e) => setFormData({ ...formData, imo: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Bandera</label>
                    <IonInput
                      value={formData.bandera}
                      placeholder="Panamá, Liberia..."
                      onIonInput={(e) => setFormData({ ...formData, bandera: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tipo de Buque</label>
                    <IonSelect
                      value={formData.tipo}
                      onIonChange={(e) => setFormData({ ...formData, tipo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Portacontenedores">Portacontenedores</IonSelectOption>
                      <IonSelectOption value="Granelero">Granelero</IonSelectOption>
                      <IonSelectOption value="Barcaza Fluvial">Barcaza Fluvial</IonSelectOption>
                      <IonSelectOption value="Petrolero">Petrolero</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Capacidad (TRB)</label>
                    <IonInput
                      value={formData.trb}
                      placeholder="Ej. 90,000 TRB"
                      onIonInput={(e) => setFormData({ ...formData, trb: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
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
                    <IonSelectOption value="Mantenimiento">Mantenimiento</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Buque
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR NAVE (ACTUALIZAR CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Nave</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Actualización de ID #{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateNave}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre</label>
                  <IonInput
                    value={editFormData.nombre}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>IMO</label>
                    <IonInput
                      value={editFormData.imo}
                      onIonInput={(e) => setEditFormData({ ...editFormData, imo: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Bandera</label>
                    <IonInput
                      value={editFormData.bandera}
                      onIonInput={(e) => setEditFormData({ ...editFormData, bandera: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tipo</label>
                    <IonSelect
                      value={editFormData.tipo}
                      onIonChange={(e) => setEditFormData({ ...editFormData, tipo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Portacontenedores">Portacontenedores</IonSelectOption>
                      <IonSelectOption value="Granelero">Granelero</IonSelectOption>
                      <IonSelectOption value="Barcaza Fluvial">Barcaza Fluvial</IonSelectOption>
                      <IonSelectOption value="Petrolero">Petrolero</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Capacidad</label>
                    <IonInput
                      value={editFormData.trb}
                      onIonInput={(e) => setEditFormData({ ...editFormData, trb: e.detail.value! })}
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
                    <IonSelectOption value="Operativo">Operativo</IonSelectOption>
                    <IonSelectOption value="Mantenimiento">Mantenimiento</IonSelectOption>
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

export default Naves;
