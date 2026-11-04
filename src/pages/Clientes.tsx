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
  peopleOutline,
  globeOutline,
  personOutline,
  businessOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  cardOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

interface ClienteDemo {
  id: number;
  ruc: string;
  razon_social: string;
  pais: string;
  tipo: string;
  estado: string;
}

const Clientes: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('todos');

  // Modales
  const [selectedCliente, setSelectedCliente] = useState<ClienteDemo | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Lista de Clientes
  const [clientes, setClientes] = useState<ClienteDemo[]>([
    { id: 1, ruc: '20100047218', razon_social: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.', pais: 'Perú', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 2, ruc: '20512836201', razon_social: 'MAERSK PERU S.A.', pais: 'Dinamarca', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 3, ruc: '20254053891', razon_social: 'MEDITERRANEAN SHIPPING COMPANY DEL PERU S.A.C.', pais: 'Suiza', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 4, ruc: '20305849204', razon_social: 'MINERA CHINALCO PERU S.A.', pais: 'Perú', tipo: 'Cliente Exportador', estado: 'Activo' },
    { id: 5, ruc: '20504938201', razon_social: 'SOUTHERN PERU COPPER CORPORATION', pais: 'Perú', tipo: 'Cliente Minero', estado: 'Activo' },
  ]);

  // Formulario Crear
  const [formData, setFormData] = useState({
    ruc: '',
    razon_social: '',
    pais: 'Perú',
    tipo: 'Línea Naviera',
    estado: 'Activo',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<ClienteDemo>({
    id: 0,
    ruc: '',
    razon_social: '',
    pais: 'Perú',
    tipo: 'Línea Naviera',
    estado: 'Activo',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const abrirDetalle = (c: ClienteDemo) => {
    setSelectedCliente(c);
    setShowDetailModal(true);
  };

  const abrirEditar = (c: ClienteDemo) => {
    setEditFormData({ ...c });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR CLIENTE (POST)
  const handleCreateCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.razon_social.trim() || !formData.ruc.trim()) {
      notificar('Por favor ingrese la razón social y el RUC');
      return;
    }

    const nuevo: ClienteDemo = {
      id: Date.now() % 10000,
      ...formData,
    };

    try {
      await fetch(ENDPOINTS.CLIENTE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setClientes([nuevo, ...clientes]);
    setShowCreateModal(false);
    setFormData({
      ruc: '',
      razon_social: '',
      pais: 'Perú',
      tipo: 'Línea Naviera',
      estado: 'Activo',
    });
    notificar(`Cliente "${nuevo.razon_social}" registrado con éxito`);
  };

  // 2. ACTUALIZAR CLIENTE (PUT)
  const handleUpdateCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${ENDPOINTS.CLIENTE}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setClientes((prev) =>
      prev.map((c) => (c.id === editFormData.id ? editFormData : c))
    );
    setShowEditModal(false);
    notificar(`Ficha de "${editFormData.razon_social}" actualizada`);
  };

  // 3. ELIMINAR CLIENTE (DELETE)
  const handleDeleteCliente = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este cliente de la cartera?')) {
      return;
    }
    try {
      await fetch(`${ENDPOINTS.CLIENTE}/${id}`, { method: 'DELETE' });
    } catch (err) {
      // Procede con actualización local reactiva
    }

    setClientes((prev) => prev.filter((c) => c.id !== id));
    setShowDetailModal(false);
    setShowEditModal(false);
    notificar('Cliente eliminado de la cartera comercial');
  };

  const filteredClientes = clientes.filter((c) => {
    const matchesSearch =
      c.razon_social.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.ruc.includes(searchTerm) ||
      c.tipo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTipo =
      filterTipo === 'todos' || c.tipo.toLowerCase().includes(filterTipo.toLowerCase());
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
          <IonTitle>Clientes y Navieras</IonTitle>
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
            <h1 className="hub-title">Clientes y Navieras</h1>
            <span className="hub-title-count">{clientes.length} Empresas</span>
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
              + Nuevo Cliente
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Clasificación:
          </span>
          <div
            className={`hub-filter-chip ${filterTipo === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterTipo('todos')}
          >
            Todas ({clientes.length})
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'naviera' ? 'active' : ''}`}
            onClick={() => setFilterTipo('naviera')}
          >
            <IonIcon icon={globeOutline} /> Líneas Navieras
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'minero' ? 'active' : ''}`}
            onClick={() => setFilterTipo('minero')}
          >
            <IonIcon icon={businessOutline} /> Clientes Mineros
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'exportador' ? 'active' : ''}`}
            onClick={() => setFilterTipo('exportador')}
          >
            <IonIcon icon={cardOutline} /> Exportadores
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={peopleOutline} /> Cartera Registrada
            </div>
            <div className="min-kpi-value">{clientes.length} Empresas</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Clientes Habilitados
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={globeOutline} /> Líneas Navieras
            </div>
            <div className="min-kpi-value">3 Internacionales</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cobertura Global
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Estado Comercial
            </div>
            <div className="min-kpi-value">Cartera Activa</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Homologación SUNAT
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Empresa / Razón Social y RUC (Toca para opciones CRUD)</div>
          <div className="hub-col-meta">Clasificación</div>
          <div className="hub-col-status">Estado Comercial</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredClientes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron clientes con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredClientes.map((c) => (
              <div
                className="hub-item-card"
                key={c.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(c)}
                title="Toca para ver ficha o editar cliente"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={businessOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{c.razon_social}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={cardOutline} style={{ fontSize: '13px' }} />
                      RUC: {c.ruc} &bull; Origen: {c.pais} &bull; ID #{c.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={globeOutline} />
                        {c.tipo}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} />
                        {c.estado}
                      </span>
                    </span>
                  </div>

                  <div className="hub-col-actions" style={{ display: 'flex', gap: '4px' }}>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-edit"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirEditar(c);
                      }}
                      title="Editar cliente"
                    >
                      <IonIcon icon={createOutline} />
                    </IonButton>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCliente(c.id);
                      }}
                      title="Eliminar cliente"
                    >
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL DETALLE DE CLIENTE */}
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
                  <IonIcon icon={businessOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Ficha Comercial</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedCliente?.razon_social}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedCliente && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>RUC</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{selectedCliente.ruc}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>País de Origen</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0c66e4' }}>{selectedCliente.pais}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Clasificación</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedCliente.tipo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Estado</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedCliente.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={personOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Ejecutiva Comercial</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Yazmin Llacua &bull; ENAPU S.A.</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteCliente(selectedCliente.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedCliente)} style={{ '--border-radius': '8px' }}>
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

        {/* 8. MODAL CREAR NUEVO CLIENTE (FORMULARIO CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Nuevo Cliente Portuario</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Incorporación a la cartera comercial de ENAPU</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateCliente}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Razón Social / Empresa</label>
                  <IonInput
                    value={formData.razon_social}
                    placeholder="Ej. OCEAN NETWORK EXPRESS PERU S.A."
                    onIonInput={(e) => setFormData({ ...formData, razon_social: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>RUC</label>
                    <IonInput
                      value={formData.ruc}
                      placeholder="Ej. 20601234567"
                      onIonInput={(e) => setFormData({ ...formData, ruc: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>País de Origen</label>
                    <IonInput
                      value={formData.pais}
                      placeholder="Ej. Perú, Japón, EE.UU..."
                      onIonInput={(e) => setFormData({ ...formData, pais: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Clasificación</label>
                    <IonSelect
                      value={formData.tipo}
                      onIonChange={(e) => setFormData({ ...formData, tipo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Línea Naviera">Línea Naviera</IonSelectOption>
                      <IonSelectOption value="Cliente Minero">Cliente Minero</IonSelectOption>
                      <IonSelectOption value="Cliente Exportador">Exportador</IonSelectOption>
                      <IonSelectOption value="Agencia Aduanera">Agencia Aduanera</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado</label>
                    <IonSelect
                      value={formData.estado}
                      onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Activo">Activo</IonSelectOption>
                      <IonSelectOption value="Inactivo">Inactivo</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Cliente
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR CLIENTE (ACTUALIZAR CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Cliente</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Actualización de ID #{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateCliente}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Razón Social</label>
                  <IonInput
                    value={editFormData.razon_social}
                    onIonInput={(e) => setEditFormData({ ...editFormData, razon_social: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>RUC</label>
                    <IonInput
                      value={editFormData.ruc}
                      onIonInput={(e) => setEditFormData({ ...editFormData, ruc: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>País</label>
                    <IonInput
                      value={editFormData.pais}
                      onIonInput={(e) => setEditFormData({ ...editFormData, pais: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Clasificación</label>
                    <IonSelect
                      value={editFormData.tipo}
                      onIonChange={(e) => setEditFormData({ ...editFormData, tipo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Línea Naviera">Línea Naviera</IonSelectOption>
                      <IonSelectOption value="Cliente Minero">Cliente Minero</IonSelectOption>
                      <IonSelectOption value="Cliente Exportador">Exportador</IonSelectOption>
                      <IonSelectOption value="Agencia Aduanera">Agencia Aduanera</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado</label>
                    <IonSelect
                      value={editFormData.estado}
                      onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Activo">Activo</IonSelectOption>
                      <IonSelectOption value="Inactivo">Inactivo</IonSelectOption>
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

export default Clientes;
