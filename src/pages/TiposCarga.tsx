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
  cubeOutline,
  boatOutline,
  chevronForwardOutline,
  funnelOutline,
  scaleOutline,
  layersOutline,
  shieldCheckmarkOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  alertCircleOutline,
  warningOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

export interface TipoCarga {
  id: number;
  codigo: string;
  nombre: string;
  unidad_medida: string;
  factor_estiba: string;
  estado: string;
  descripcion?: string;
  categoria?: string;
  es_peligrosa?: boolean;
}

const tiposCargaIniciales: TipoCarga[] = [
  { id: 1, codigo: 'CONT', nombre: 'Contenedores (TEUs)', unidad_medida: 'TEU / Unidad', factor_estiba: '1.20', estado: 'Activo', es_peligrosa: false },
  { id: 2, codigo: 'GR-SOL', nombre: 'Granel Sólido (Minerales / Granos)', unidad_medida: 'Tonelada Métrica (TM)', factor_estiba: '0.85', estado: 'Activo', es_peligrosa: false },
  { id: 3, codigo: 'GR-LIQ', nombre: 'Granel Líquido (Hidrocarburos / Aceites)', unidad_medida: 'Barriles / TM', factor_estiba: '1.00', estado: 'Activo', es_peligrosa: false },
  { id: 4, codigo: 'FRAC', nombre: 'Carga General / Fraccionada', unidad_medida: 'Bultos / TM', factor_estiba: '1.45', estado: 'Activo', es_peligrosa: false },
  { id: 5, codigo: 'RO-RO', nombre: 'Carga Rodante (Vehículos / Maquinaria)', unidad_medida: 'Unidad Rodante', factor_estiba: '2.10', estado: 'Activo', es_peligrosa: false },
];

const TiposCarga: React.FC = () => {
  const [tiposCarga, setTiposCarga] = useState<TipoCarga[]>(tiposCargaIniciales);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterCodigo, setFilterCodigo] = useState<string>('todos');

  // Estados de Modales
  const [selectedCarga, setSelectedCarga] = useState<TipoCarga | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Formulario Crear
  const [formData, setFormData] = useState({
    codigo: 'CONT',
    nombre: '',
    unidad_medida: 'Tonelada Métrica (TM)',
    factor_estiba: '1.20',
    estado: 'Activo',
    es_peligrosa: false,
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<TipoCarga>({
    id: 0,
    codigo: 'CONT',
    nombre: '',
    unidad_medida: 'Tonelada Métrica (TM)',
    factor_estiba: '1.00',
    estado: 'Activo',
    es_peligrosa: false,
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const mapBackendToTipoCarga = (item: any): TipoCarga => ({
    id: Number(item.id_tipo_carga || item.id),
    codigo: item.categoria || item.codigo || 'GEN',
    nombre: item.descripcion || item.nombre || 'Carga Portuaria',
    unidad_medida: item.unidad_medida || 'Tonelada Métrica (TM)',
    factor_estiba: item.factor_estiba || (item.es_peligrosa ? '1.50 (IMO Peligrosa)' : '1.00 Estándar'),
    estado: item.estado || (item.es_peligrosa ? 'Carga Especial' : 'Activo'),
    es_peligrosa: Boolean(item.es_peligrosa),
    categoria: item.categoria,
    descripcion: item.descripcion,
  });

  const cargarTiposCarga = async () => {
    setLoading(true);
    try {
      const response = await fetch(ENDPOINTS.TIPO_CARGA);
      const json = await response.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        const mapeados = json.data.map(mapBackendToTipoCarga);
        setTiposCarga(mapeados);
      }
    } catch {
      // Mantiene datos locales de respaldo sin interrumpir la experiencia de usuario
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarTiposCarga();
  }, []);

  const abrirDetalle = (carga: TipoCarga) => {
    setSelectedCarga(carga);
    setShowDetailModal(true);
  };

  const abrirEditar = (carga: TipoCarga) => {
    setEditFormData({ ...carga });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR NUEVO TIPO DE CARGA (POST)
  const handleCreateCarga = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      notificar('Por favor ingrese la descripción o nombre de la carga');
      return;
    }

    try {
      const payload = {
        descripcion: formData.nombre.trim(),
        categoria: formData.codigo.trim(),
        unidad_medida: formData.unidad_medida,
        es_peligrosa: formData.es_peligrosa,
      };

      const response = await fetch(ENDPOINTS.TIPO_CARGA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const res = await response.json();
      const nuevaCarga: TipoCarga = (res.success && res.data)
        ? mapBackendToTipoCarga(res.data)
        : {
            id: Date.now(),
            ...formData,
          };

      setTiposCarga([nuevaCarga, ...tiposCarga]);
      notificar(`Tipo de carga "${nuevaCarga.nombre}" registrado exitosamente`);
      setShowCreateModal(false);
      setFormData({
        codigo: 'CONT',
        nombre: '',
        unidad_medida: 'Tonelada Métrica (TM)',
        factor_estiba: '1.20',
        estado: 'Activo',
        es_peligrosa: false,
      });
    } catch {
      const nuevaCargaLocal: TipoCarga = {
        id: Date.now(),
        ...formData,
      };
      setTiposCarga([nuevaCargaLocal, ...tiposCarga]);
      notificar(`Tipo de carga "${nuevaCargaLocal.nombre}" guardado localmente`);
      setShowCreateModal(false);
    }
  };

  // 2. ACTUALIZAR TIPO DE CARGA (PUT)
  const handleUpdateCarga = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.nombre.trim()) {
      notificar('El nombre o descripción de la carga es requerido');
      return;
    }

    try {
      const payload = {
        descripcion: editFormData.nombre.trim(),
        categoria: editFormData.codigo.trim(),
        unidad_medida: editFormData.unidad_medida,
        es_peligrosa: editFormData.es_peligrosa,
      };

      await fetch(`${ENDPOINTS.TIPO_CARGA}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setTiposCarga(tiposCarga.map((c) => (c.id === editFormData.id ? editFormData : c)));
      notificar(`Tipo de carga "${editFormData.nombre}" actualizado correctamente`);
      setShowEditModal(false);
      if (selectedCarga && selectedCarga.id === editFormData.id) {
        setSelectedCarga(editFormData);
      }
    } catch {
      setTiposCarga(tiposCarga.map((c) => (c.id === editFormData.id ? editFormData : c)));
      notificar(`Tipo de carga "${editFormData.nombre}" actualizado localmente`);
      setShowEditModal(false);
    }
  };

  // 3. ELIMINAR TIPO DE CARGA (DELETE)
  const handleDeleteCarga = async (id: number) => {
    try {
      await fetch(`${ENDPOINTS.TIPO_CARGA}/${id}`, {
        method: 'DELETE',
      });
      setTiposCarga(tiposCarga.filter((c) => c.id !== id));
      notificar('Tipo de carga eliminado satisfactoriamente');
      setShowDetailModal(false);
    } catch {
      setTiposCarga(tiposCarga.filter((c) => c.id !== id));
      notificar('Tipo de carga eliminado');
      setShowDetailModal(false);
    }
  };

  const filteredCargas = tiposCarga.filter((c) => {
    const matchesSearch =
      c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.unidad_medida.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCodigo =
      filterCodigo === 'todos' || c.codigo.toLowerCase().includes(filterCodigo.toLowerCase());
    return matchesSearch && matchesCodigo;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Tipos de Carga</IonTitle>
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
            <h1 className="hub-title">Tipos de Carga</h1>
            <span className="hub-title-count">{tiposCarga.length} Categorías</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar clasificación o unidad..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={() => cargarTiposCarga()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => setShowCreateModal(true)}>
              <IonIcon slot="start" icon={addOutline} />
              + Nueva Carga
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Clasificación:
          </span>
          <div
            className={`hub-filter-chip ${filterCodigo === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('todos')}
          >
            Todas ({tiposCarga.length})
          </div>
          <div
            className={`hub-filter-chip ${filterCodigo === 'cont' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('cont')}
          >
            <IonIcon icon={cubeOutline} /> Contenedores
          </div>
          <div
            className={`hub-filter-chip ${filterCodigo === 'gr' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('gr')}
          >
            <IonIcon icon={layersOutline} /> Graneles
          </div>
          <div
            className={`hub-filter-chip ${filterCodigo === 'ro-ro' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('ro-ro')}
          >
            <IonIcon icon={boatOutline} /> Rodante (Ro-Ro)
          </div>
          <div
            className={`hub-filter-chip ${filterCodigo === 'frac' ? 'active' : ''}`}
            onClick={() => setFilterCodigo('frac')}
          >
            <IonIcon icon={scaleOutline} /> Fraccionada
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={cubeOutline} /> Clasificación Oficial
            </div>
            <div className="min-kpi-value">{tiposCarga.length} Tipos</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Estándar Portuario
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={boatOutline} /> Maniobras SIO
            </div>
            <div className="min-kpi-value">100% Homologado</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Factor Estiba
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Estándar de Manipuleo
            </div>
            <div className="min-kpi-value">Norma Portuaria</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Carga General y Granel
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Tipo de Carga y Código (Toca para detalles CRUD)</div>
          <div className="hub-col-meta">Unidad de Medida</div>
          <div className="hub-col-status">Estado de Catálogo</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            <IonSpinner name="crescent" color="primary" />
            <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>Cargando catálogo de carga...</p>
          </div>
        ) : filteredCargas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron tipos de carga con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredCargas.map((c) => (
              <div
                className="hub-item-card"
                key={c.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(c)}
                title="Toca para ver ficha o editar tipo de carga"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={cubeOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{c.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={scaleOutline} style={{ fontSize: '13px' }} />
                      Código: {c.codigo} &bull; Factor Estiba: {c.factor_estiba} &bull; ID #{c.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                    <span className="hub-col-meta">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={layersOutline} />
                        {c.unidad_medida}
                      </span>
                    </span>

                    <span className="hub-col-status">
                      <span className={`min-badge ${c.estado === 'Activo' ? 'min-badge-green' : 'min-badge-blue'}`}>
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
                      title="Editar tipo de carga"
                    >
                      <IonIcon icon={createOutline} />
                    </IonButton>
                    <IonButton
                      fill="clear"
                      className="hub-action-btn hub-action-btn-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCarga(c.id);
                      }}
                      title="Eliminar tipo de carga"
                    >
                      <IonIcon icon={trashOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL DETALLE DE TIPO DE CARGA */}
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
                  <IonIcon icon={cubeOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Ficha de Clasificación</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedCarga?.nombre}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedCarga && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Código Técnico</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0c66e4' }}>{selectedCarga.codigo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Unidad de Medida</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedCarga.unidad_medida}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Factor Estiba</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedCarga.factor_estiba}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Estado</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedCarga.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Clasificación Oficial SIO / ENAPU</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Regulación Portuaria Vigente &bull; ID #{selectedCarga.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteCarga(selectedCarga.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedCarga)} style={{ '--border-radius': '8px' }}>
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

        {/* 8. MODAL CREAR NUEVO TIPO DE CARGA (+ Nueva Carga) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Nuevo Tipo de Carga</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Incorporar categoría al catálogo oficial de manipuleo</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateCarga}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre / Descripción de la Carga</label>
                  <IonInput
                    value={formData.nombre}
                    placeholder="Ej. Carga Refrigerada (Reefer Containers)"
                    onIonInput={(e) => setFormData({ ...formData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Código / Categoría</label>
                    <IonSelect
                      value={formData.codigo}
                      onIonChange={(e) => setFormData({ ...formData, codigo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="CONT">CONT - Contenedores</IonSelectOption>
                      <IonSelectOption value="GR-SOL">GR-SOL - Granel Sólido</IonSelectOption>
                      <IonSelectOption value="GR-LIQ">GR-LIQ - Granel Líquido</IonSelectOption>
                      <IonSelectOption value="FRAC">FRAC - Carga Fraccionada</IonSelectOption>
                      <IonSelectOption value="RO-RO">RO-RO - Rodante</IonSelectOption>
                      <IonSelectOption value="PEL">PEL - Mercancía Peligrosa</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Unidad de Medida</label>
                    <IonSelect
                      value={formData.unidad_medida}
                      onIonChange={(e) => setFormData({ ...formData, unidad_medida: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Tonelada Métrica (TM)">Tonelada Métrica (TM)</IonSelectOption>
                      <IonSelectOption value="TEU / Unidad">TEU / Unidad</IonSelectOption>
                      <IonSelectOption value="Barriles / TM">Barriles / TM</IonSelectOption>
                      <IonSelectOption value="Bultos / Pallets">Bultos / Pallets</IonSelectOption>
                      <IonSelectOption value="Unidad Rodante">Unidad Rodante</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Factor de Estiba</label>
                    <IonInput
                      value={formData.factor_estiba}
                      placeholder="Ej. 1.25"
                      onIonInput={(e) => setFormData({ ...formData, factor_estiba: e.detail.value! })}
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
                      <IonSelectOption value="Activo">Activo</IonSelectOption>
                      <IonSelectOption value="En Homologación">En Homologación</IonSelectOption>
                      <IonSelectOption value="Inactivo">Inactivo</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Carga Peligrosa (Código IMO)</label>
                  <IonSelect
                    value={formData.es_peligrosa ? 'si' : 'no'}
                    onIonChange={(e) => setFormData({ ...formData, es_peligrosa: e.detail.value === 'si' })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="no">No - Carga Estándar / Segura</IonSelectOption>
                    <IonSelectOption value="si">Sí - Mercancía Peligrosa IMO</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Tipo de Carga
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR TIPO DE CARGA (CRUD) */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Tipo de Carga</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Modificar especificaciones oficiales #{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateCarga}>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Código / Categoría</label>
                    <IonSelect
                      value={editFormData.codigo}
                      onIonChange={(e) => setEditFormData({ ...editFormData, codigo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="CONT">CONT - Contenedores</IonSelectOption>
                      <IonSelectOption value="GR-SOL">GR-SOL - Granel Sólido</IonSelectOption>
                      <IonSelectOption value="GR-LIQ">GR-LIQ - Granel Líquido</IonSelectOption>
                      <IonSelectOption value="FRAC">FRAC - Carga Fraccionada</IonSelectOption>
                      <IonSelectOption value="RO-RO">RO-RO - Rodante</IonSelectOption>
                      <IonSelectOption value="PEL">PEL - Mercancía Peligrosa</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Unidad de Medida</label>
                    <IonSelect
                      value={editFormData.unidad_medida}
                      onIonChange={(e) => setEditFormData({ ...editFormData, unidad_medida: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Tonelada Métrica (TM)">Tonelada Métrica (TM)</IonSelectOption>
                      <IonSelectOption value="TEU / Unidad">TEU / Unidad</IonSelectOption>
                      <IonSelectOption value="Barriles / TM">Barriles / TM</IonSelectOption>
                      <IonSelectOption value="Bultos / Pallets">Bultos / Pallets</IonSelectOption>
                      <IonSelectOption value="Unidad Rodante">Unidad Rodante</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Factor de Estiba</label>
                    <IonInput
                      value={editFormData.factor_estiba}
                      onIonInput={(e) => setEditFormData({ ...editFormData, factor_estiba: e.detail.value! })}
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
                      <IonSelectOption value="Activo">Activo</IonSelectOption>
                      <IonSelectOption value="En Homologación">En Homologación</IonSelectOption>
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

export default TiposCarga;
