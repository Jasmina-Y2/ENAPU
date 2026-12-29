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
  IonPopover,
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
  waterOutline,
  sparklesOutline,
  ellipsisVertical,
  eyeOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useLanguage } from '../context/LanguageContext';
import './TiposCarga.css';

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
  const { t, tr } = useLanguage();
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

  // Popover 3 puntitos
  const [popoverEvent, setPopoverEvent] = useState<any>(null);
  const [showCargaPopover, setShowCargaPopover] = useState<boolean>(false);
  const [popoverCarga, setPopoverCarga] = useState<TipoCarga | null>(null);

  const abrirMenuOpciones = (e: React.MouseEvent, carga: TipoCarga) => {
    e.stopPropagation();
    setPopoverEvent(e.nativeEvent);
    setPopoverCarga(carga);
    setShowCargaPopover(true);
  };

  const getCargaImage = (codigo: string, esPeligrosa?: boolean) => {
    const cod = (codigo || '').toUpperCase();
    if (esPeligrosa || cod === 'PEL') {
      return 'https://images.unsplash.com/photo-1605371924599-2d0365da1ae0?auto=format&fit=crop&w=800&q=80';
    }
    if (cod.includes('CONT')) {
      return 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=800&q=80';
    }
    if (cod.includes('GR-SOL') || cod.includes('SOL')) {
      return 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=800&q=80';
    }
    if (cod.includes('GR-LIQ') || cod.includes('LIQ')) {
      return 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80';
    }
    if (cod.includes('RO-RO') || cod.includes('RO')) {
      return 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=800&q=80';
    }
    return 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80';
  };

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const getCargaVisual = (codigo: string, esPeligrosa?: boolean) => {
    const cod = (codigo || '').toUpperCase();
    if (esPeligrosa || cod === 'PEL') {
      return {
        icon: warningOutline,
        themeClass: 'theme-danger',
        label: 'Carga Peligrosa IMO',
        badgeClass: 'badge-danger',
      };
    }
    if (cod.includes('CONT')) {
      return {
        icon: cubeOutline,
        themeClass: 'theme-blue',
        label: 'Contenedores',
        badgeClass: 'badge-blue',
      };
    }
    if (cod.includes('GR-SOL') || cod.includes('SOL')) {
      return {
        icon: layersOutline,
        themeClass: 'theme-emerald',
        label: 'Granel Sólido',
        badgeClass: 'badge-emerald',
      };
    }
    if (cod.includes('GR-LIQ') || cod.includes('LIQ')) {
      return {
        icon: waterOutline,
        themeClass: 'theme-cyan',
        label: 'Granel Líquido',
        badgeClass: 'badge-cyan',
      };
    }
    if (cod.includes('RO-RO') || cod.includes('RO')) {
      return {
        icon: boatOutline,
        themeClass: 'theme-indigo',
        label: 'Rodante (Ro-Ro)',
        badgeClass: 'badge-indigo',
      };
    }
    return {
      icon: scaleOutline,
      themeClass: 'theme-slate',
      label: 'Carga General / Fracc.',
      badgeClass: 'badge-slate',
    };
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
      notificar(tr("Por favor ingrese la descripción o nombre de la carga"));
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
      notificar(tr("El nombre o descripción de la carga es requerido"));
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
      notificar(tr("Tipo de carga eliminado satisfactoriamente"));
      setShowDetailModal(false);
    } catch {
      setTiposCarga(tiposCarga.filter((c) => c.id !== id));
      notificar(tr("Tipo de carga eliminado"));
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
      {/* 1. Header Nativo con botón "+" a la derecha */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Tipos de Carga', 'Cargo Types')}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="cargas-header-add-btn"
              onClick={() => setShowCreateModal(true)}
              title={tr("Registrar nuevo tipo de carga")}
            >
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="cargas-page-container">
          {/* Grilla de Cards con Imagen de Fondo y Detalles Estilo iOS */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              <IonSpinner name="crescent" color="primary" />
              <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>{tr("Cargando catálogo de carga...")}</p>
            </div>
          ) : tiposCarga.length === 0 ? (
            <div className="cargas-empty-state">
              <IonIcon icon={cubeOutline} className="cargas-empty-icon" />
              <h3>{tr("No se encontraron tipos de carga")}</h3>
              <p>{tr("El catálogo se encuentra vacío.")}</p>
            </div>
          ) : (
            <div className="cargas-grid">
              {tiposCarga.map((c) => {
                const imgFondo = getCargaImage(c.codigo, c.es_peligrosa);
                return (
                  <div
                    className="carga-ios-card"
                    key={c.id}
                    onClick={() => abrirDetalle(c)}
                    title={tr("Toca para ver ficha técnica detallada")}
                  >
                    {/* Imagen de fondo / Banner con overlay y 3 puntitos */}
                    <div
                      className="carga-card-hero-banner"
                      style={{ backgroundImage: `url(${imgFondo})` }}
                    >
                      <div className="carga-banner-overlay" />
                      <div className="carga-banner-info">
                        <h3 className="carga-banner-name">{c.nombre}</h3>
                      </div>

                      {/* Botón 3 puntitos para Opciones */}
                      <button
                        type="button"
                        className="carga-card-dots-btn"
                        onClick={(e) => abrirMenuOpciones(e, c)}
                        title={tr("Opciones: Ver Ficha, Editar, Eliminar")}
                      >
                        <IonIcon icon={ellipsisVertical} />
                      </button>
                    </div>

                    {/* Tabla de detalles estilo iOS exacto a la imagen */}
                    <div className="carga-ios-table">
                      <div className="carga-ios-row">
                        <span className="carga-ios-label">{tr("Tipo de Carga")}</span>
                        <span className="carga-ios-value blue">{c.nombre}</span>
                      </div>

                      <div className="carga-ios-row">
                        <span className="carga-ios-label">{tr("Código / Categoría")}</span>
                        <span className="carga-ios-value">{c.codigo}</span>
                      </div>

                      <div className="carga-ios-row">
                        <span className="carga-ios-label">{tr("Unidad de Medida")}</span>
                        <span className="carga-ios-value">{c.unidad_medida}</span>
                      </div>

                      <div className="carga-ios-row">
                        <span className="carga-ios-label">{tr("Factor de Estiba")}</span>
                        <span className="carga-ios-value blue">{c.factor_estiba}</span>
                      </div>

                      <div className="carga-ios-row">
                        <span className="carga-ios-label">{tr("Estado")}</span>
                        <span className={`carga-ios-value ${c.estado === 'Activo' ? 'green' : 'gray'}`}>
                          {c.estado}
                        </span>
                      </div>

                      <div className="carga-ios-row">
                        <span className="carga-ios-label">{tr("Carga Peligrosa (IMO)")}</span>
                        <span className={`carga-ios-value ${c.es_peligrosa ? 'danger' : 'blue'}`}>
                          {c.es_peligrosa ? '⚠️ Sí (IMO Peligrosa)' : 'No (Estándar)'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* POPOVER 3 PUNTITOS: Eliminar, Editar, Ver Ficha */}
        <IonPopover
          isOpen={showCargaPopover}
          event={popoverEvent}
          onDidDismiss={() => setShowCargaPopover(false)}
          arrow={false}
          className="carga-options-popover"
        >
          <div className="carga-popover-menu">
            <button
              type="button"
              className="carga-popover-item"
              onClick={() => {
                setShowCargaPopover(false);
                if (popoverCarga) abrirDetalle(popoverCarga);
              }}
            >
              <IonIcon icon={eyeOutline} />
              <span>{tr("Ver Ficha Técnica")}</span>
            </button>
            <button
              type="button"
              className="carga-popover-item"
              onClick={() => {
                setShowCargaPopover(false);
                if (popoverCarga) abrirEditar(popoverCarga);
              }}
            >
              <IonIcon icon={createOutline} />
              <span>{tr("Editar Carga")}</span>
            </button>
            <button
              type="button"
              className="carga-popover-item danger"
              onClick={() => {
                setShowCargaPopover(false);
                if (popoverCarga) handleDeleteCarga(popoverCarga.id);
              }}
            >
              <IonIcon icon={trashOutline} />
              <span>{tr("Eliminar")}</span>
            </button>
          </div>
        </IonPopover>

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
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>{tr("Ficha de Clasificación")}</div>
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
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Código Técnico")}</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0c66e4' }}>{selectedCarga.codigo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Unidad de Medida")}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedCarga.unidad_medida}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Factor Estiba")}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedCarga.factor_estiba}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Estado")}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedCarga.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>{tr("Clasificación Oficial SIO / ENAPU")}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Regulación Portuaria Vigente &bull; ID #{selectedCarga.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteCarga(selectedCarga.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> {tr("Eliminar")} </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedCarga)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={createOutline} /> {tr("Editar")} </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px' }} onClick={() => setShowDetailModal(false)}>
                    {tr("Cerrar")} </IonButton>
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Nuevo Tipo de Carga")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Incorporar categoría al catálogo oficial de manipuleo")}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateCarga}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Nombre / Descripción de la Carga")}</label>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Código / Categoría")}</label>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Unidad de Medida")}</label>
                    <IonSelect
                      value={formData.unidad_medida}
                      onIonChange={(e) => setFormData({ ...formData, unidad_medida: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Tonelada Métrica (TM)">{tr("Tonelada Métrica (TM)")}</IonSelectOption>
                      <IonSelectOption value="TEU / Unidad">{tr("TEU / Unidad")}</IonSelectOption>
                      <IonSelectOption value="Barriles / TM">{tr("Barriles / TM")}</IonSelectOption>
                      <IonSelectOption value="Bultos / Pallets">{tr("Bultos / Pallets")}</IonSelectOption>
                      <IonSelectOption value="Unidad Rodante">{tr("Unidad Rodante")}</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Factor de Estiba")}</label>
                    <IonInput
                      value={formData.factor_estiba}
                      placeholder="Ej. 1.25"
                      onIonInput={(e) => setFormData({ ...formData, factor_estiba: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Estado")}</label>
                    <IonSelect
                      value={formData.estado}
                      onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Activo">{tr("Activo")}</IonSelectOption>
                      <IonSelectOption value="En Homologación">{tr("En Homologación")}</IonSelectOption>
                      <IonSelectOption value="Inactivo">{tr("Inactivo")}</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Carga Peligrosa (Código IMO)")}</label>
                  <IonSelect
                    value={formData.es_peligrosa ? 'si' : 'no'}
                    onIonChange={(e) => setFormData({ ...formData, es_peligrosa: e.detail.value === 'si' })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="no">{tr("No - Carga Estándar / Segura")}</IonSelectOption>
                    <IonSelectOption value="si">{tr("Sí - Mercancía Peligrosa IMO")}</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    {tr("Cancelar")} </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> {tr("Guardar Tipo de Carga")} </IonButton>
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Editar Tipo de Carga")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Modificar especificaciones oficiales #")}{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateCarga}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Nombre / Descripción")}</label>
                  <IonInput
                    value={editFormData.nombre}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Código / Categoría")}</label>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Unidad de Medida")}</label>
                    <IonSelect
                      value={editFormData.unidad_medida}
                      onIonChange={(e) => setEditFormData({ ...editFormData, unidad_medida: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Tonelada Métrica (TM)">{tr("Tonelada Métrica (TM)")}</IonSelectOption>
                      <IonSelectOption value="TEU / Unidad">{tr("TEU / Unidad")}</IonSelectOption>
                      <IonSelectOption value="Barriles / TM">{tr("Barriles / TM")}</IonSelectOption>
                      <IonSelectOption value="Bultos / Pallets">{tr("Bultos / Pallets")}</IonSelectOption>
                      <IonSelectOption value="Unidad Rodante">{tr("Unidad Rodante")}</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Factor de Estiba")}</label>
                    <IonInput
                      value={editFormData.factor_estiba}
                      onIonInput={(e) => setEditFormData({ ...editFormData, factor_estiba: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Estado")}</label>
                    <IonSelect
                      value={editFormData.estado}
                      onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Activo">{tr("Activo")}</IonSelectOption>
                      <IonSelectOption value="En Homologación">{tr("En Homologación")}</IonSelectOption>
                      <IonSelectOption value="Inactivo">{tr("Inactivo")}</IonSelectOption>
                    </IonSelect>
                  </div>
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

export default TiposCarga;
