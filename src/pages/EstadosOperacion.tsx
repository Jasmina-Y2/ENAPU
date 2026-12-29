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
  ellipsisVertical,
  eyeOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useLanguage } from '../context/LanguageContext';
import './EstadosOperacion.css';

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
  { id: 2, codigo: 'ATR', nombre: 'En Atraque', descripcion: 'Maniobra con remolcadores y prácticos en muelle', orden: 2, estado: 'Activo' },
  { id: 3, codigo: 'PROC', nombre: 'En Proceso', descripcion: 'Operaciones de carga, descarga y estiba en curso', orden: 3, estado: 'Activo' },
  { id: 4, codigo: 'COMP', nombre: 'Completado', descripcion: 'Atención y faena portuaria finalizada en muelle', orden: 4, estado: 'Activo' },
  { id: 5, codigo: 'FAC', nombre: 'Facturado', descripcion: 'Liquidación y facturación comercial emitida por ENAPU', orden: 5, estado: 'Activo' },
];

const EstadosOperacion: React.FC = () => {
  const { t, tr } = useLanguage();
  const [estados, setEstados] = useState<EstadoOperacion[]>(estadosDemoIniciales);
  const [loading, setLoading] = useState<boolean>(false);
  const [savingEstado, setSavingEstado] = useState<boolean>(false);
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

  // Popover 3 puntitos
  const [popoverEvent, setPopoverEvent] = useState<any>(null);
  const [showEstadoPopover, setShowEstadoPopover] = useState<boolean>(false);
  const [popoverEstado, setPopoverEstado] = useState<EstadoOperacion | null>(null);

  const abrirMenuOpciones = (e: React.MouseEvent, estado: EstadoOperacion) => {
    e.stopPropagation();
    setPopoverEvent(e.nativeEvent);
    setPopoverEstado(estado);
    setShowEstadoPopover(true);
  };

  const getEstadoColor = (codigo: string, orden: number, nombre?: string) => {
    const cod = (codigo || '').toUpperCase();
    const nom = (nombre || '').toLowerCase();

    // 1. En Atraque -> YELLOW (Amarillo)
    if (nom.includes('atraque') || cod.includes('ATR')) {
      return {
        background: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
        badge: 'En Atraque',
      };
    }

    // 2. En Proceso (anteriormente En Operación) -> NARANJA (Orange)
    if (nom.includes('proceso') || nom.includes('operaci') || cod.includes('PROC') || cod.includes('OPER')) {
      return {
        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
        badge: 'En Proceso',
      };
    }

    // 3. Completado -> VERDE (Green)
    if (nom.includes('completad') || cod.includes('COMP')) {
      return {
        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        badge: 'Completado',
      };
    }

    // 4. Facturado / Liquidado (anteriormente Cancelado) -> CELESTE (Sky Blue)
    if (
      nom.includes('facturad') ||
      nom.includes('liquidad') ||
      nom.includes('cancelad') ||
      cod.includes('FAC') ||
      cod.includes('LIQ') ||
      cod.includes('CANCEL')
    ) {
      return {
        background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
        badge: 'Facturado',
      };
    }

    // 5. Programado / Arribo (por defecto) -> AZUL POSTMAN
    return {
      background: 'linear-gradient(135deg, #0c66e4 0%, #0052cc 100%)',
      badge: 'Programado',
    };
  };

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const mapBackendToEstado = (item: any, index: number): EstadoOperacion => {
    let rawNombre = item.nombre || 'Fase Operativa';
    let rawCodigo = item.codigo || `F-${item.id_estado || index + 1}`;
    let rawDesc = item.descripcion || 'Etapa secuencial del ciclo de maniobra marítima';

    if (/cancelad/i.test(rawNombre)) {
      rawNombre = 'Facturado';
      rawCodigo = 'FAC';
      rawDesc = 'Liquidación y facturación comercial emitida por ENAPU';
    } else if (/en operaci[oó]n/i.test(rawNombre)) {
      rawNombre = 'En Proceso';
      rawCodigo = 'PROC';
      rawDesc = 'Operaciones de carga, descarga y estiba en curso';
    }

    return {
      id: Number(item.id_estado || item.id),
      codigo: rawCodigo,
      nombre: rawNombre,
      descripcion: rawDesc,
      orden: Number(item.orden || index + 1),
      estado: item.estado || 'Activo',
    };
  };

  const cargarEstados = async () => {
    setLoading(true);
    try {
      const response = await fetch(ENDPOINTS.ESTADO_OPERACION);
      const json = await response.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        json.data.forEach((item: any) => {
          if (/cancelad/i.test(item.nombre)) {
            fetch(`${ENDPOINTS.ESTADO_OPERACION}/${item.id_estado || item.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                nombre: 'Facturado',
                descripcion: 'Liquidación y facturación comercial emitida por ENAPU',
              }),
            }).catch(() => {});
          } else if (/en operaci[oó]n/i.test(item.nombre)) {
            fetch(`${ENDPOINTS.ESTADO_OPERACION}/${item.id_estado || item.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                nombre: 'En Proceso',
                descripcion: 'Operaciones de carga, descarga y estiba en curso',
              }),
            }).catch(() => {});
          }
        });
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
    if (savingEstado) return;
    if (!formData.nombre.trim()) {
      notificar(tr("Por favor ingrese el nombre de la fase"));
      return;
    }

    const cleanLower = formData.nombre.trim().toLowerCase();
    if (estados.some((item) => item.nombre.trim().toLowerCase() === cleanLower)) {
      notificar(`La fase "${formData.nombre.trim()}" ya existe.`);
      return;
    }

    setSavingEstado(true);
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
      if (!response.ok || res?.success === false) {
        notificar(res?.message || 'No se pudo registrar la fase operativa.');
        return;
      }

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

      setEstados((prev) => {
        const filtered = prev.filter(
          (item) => item.id !== nuevoEstado.id && item.nombre.trim().toLowerCase() !== nuevoEstado.nombre.trim().toLowerCase()
        );
        return [...filtered, nuevoEstado];
      });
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
      setEstados((prev) => [...prev, nuevoEstadoLocal]);
      notificar(`Fase "${nuevoEstadoLocal.nombre}" guardada localmente`);
      setShowCreateModal(false);
    } finally {
      setSavingEstado(false);
    }
  };

  // 2. ACTUALIZAR ESTADO DE OPERACIÓN (PUT)
  const handleUpdateEstado = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormData.nombre.trim()) {
      notificar(tr("El nombre de la fase es obligatorio"));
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
      notificar(tr("Fase operativa eliminada correctamente"));
      setShowDetailModal(false);
    } catch {
      setEstados(estados.filter((e) => e.id !== id));
      notificar(tr("Fase eliminada"));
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
      {/* 1. Header Nativo con botón "+" a la derecha */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Estados de Operación', 'Operation Statuses')}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="estados-header-add-btn"
              onClick={() => setShowCreateModal(true)}
              title={tr("Registrar nueva fase operativa")}
            >
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="estados-page-container">
          {/* Grilla de Cards con Imagen de Fondo y Detalles Estilo iOS */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              <IonSpinner name="crescent" color="primary" />
              <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>{tr("Cargando fases de operación...")}</p>
            </div>
          ) : estados.length === 0 ? (
            <div className="estados-empty-state">
              <IonIcon icon={listOutline} className="estados-empty-icon" />
              <h3>{tr("No se encontraron fases de operación")}</h3>
              <p>{tr("El catálogo se encuentra vacío.")}</p>
            </div>
          ) : (
            <div className="estados-grid">
              {estados.map((e) => {
                const colorTheme = getEstadoColor(e.codigo, e.orden, e.nombre);
                return (
                  <div
                    className="estado-ios-card"
                    key={e.id}
                    onClick={() => abrirDetalle(e)}
                    title={tr("Toca para ver ficha técnica detallada")}
                  >
                    {/* Banner con Color de fondo distintivo de la fase */}
                    <div
                      className="estado-card-hero-banner"
                      style={{ background: colorTheme.background }}
                    >
                      <div className="estado-banner-info">
                        <h3 className="estado-banner-name">{e.nombre}</h3>
                      </div>

                      {/* Botón 3 puntitos para Opciones */}
                      <button
                        type="button"
                        className="estado-card-dots-btn"
                        onClick={(evt) => abrirMenuOpciones(evt, e)}
                        title={tr("Opciones: Ver Ficha, Editar, Eliminar")}
                      >
                        <IonIcon icon={ellipsisVertical} />
                      </button>
                    </div>

                    {/* Tabla de detalles estilo iOS exacto a la imagen */}
                    <div className="estado-ios-table">
                      <div className="estado-ios-row">
                        <span className="estado-ios-label">{tr("Fase Operativa")}</span>
                        <span className="estado-ios-value blue">{e.nombre}</span>
                      </div>

                      <div className="estado-ios-row">
                        <span className="estado-ios-label">{tr("Código Técnico")}</span>
                        <span className="estado-ios-value">{e.codigo}</span>
                      </div>

                      <div className="estado-ios-row">
                        <span className="estado-ios-label">{tr("Secuencia Operativa")}</span>
                        <span className="estado-ios-value blue">{tr("Paso")} {e.orden} de {estados.length}</span>
                      </div>

                      <div className="estado-ios-row">
                        <span className="estado-ios-label">{tr("Estado")}</span>
                        <span className={`estado-ios-value ${e.estado === 'Activo' ? 'green' : 'gray'}`}>
                          {e.estado}
                        </span>
                      </div>

                      <div className="estado-ios-row">
                        <span className="estado-ios-label">{tr("Descripción")}</span>
                        <span className="estado-ios-value">{e.descripcion}</span>
                      </div>

                      <div className="estado-ios-row">
                        <span className="estado-ios-label">{tr("Regulación / Sistema")}</span>
                        <span className="estado-ios-value blue">SIO / ENAPU Oficial</span>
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
          isOpen={showEstadoPopover}
          event={popoverEvent}
          onDidDismiss={() => setShowEstadoPopover(false)}
          arrow={false}
          className="estado-options-popover"
        >
          <div className="estado-popover-menu">
            <button
              type="button"
              className="estado-popover-item"
              onClick={() => {
                setShowEstadoPopover(false);
                if (popoverEstado) abrirDetalle(popoverEstado);
              }}
            >
              <IonIcon icon={eyeOutline} />
              <span>{tr("Ver Ficha Técnica")}</span>
            </button>
            <button
              type="button"
              className="estado-popover-item"
              onClick={() => {
                setShowEstadoPopover(false);
                if (popoverEstado) abrirEditar(popoverEstado);
              }}
            >
              <IonIcon icon={createOutline} />
              <span>{tr("Editar Fase")}</span>
            </button>
            <button
              type="button"
              className="estado-popover-item danger"
              onClick={() => {
                setShowEstadoPopover(false);
                if (popoverEstado) handleDeleteEstado(popoverEstado.id);
              }}
            >
              <IonIcon icon={trashOutline} />
              <span>{tr("Eliminar")}</span>
            </button>
          </div>
        </IonPopover>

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
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>{tr("Ficha de Fase Operativa")}</div>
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
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Código Fase")}</div>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0c66e4' }}>{selectedEstado.codigo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Secuencia / Orden")}</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>{tr("Paso #")}{selectedEstado.orden}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Estado")}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedEstado.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px', marginBottom: '20px' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Descripción Operativa")}</div>
                  <div style={{ fontSize: '0.95rem', color: '#1e293b' }}>{selectedEstado.descripcion}</div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>{tr("Sistema de Información Operativo SIO")}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>Trazabilidad Cronológica Oficial &bull; ID #{selectedEstado.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteEstado(selectedEstado.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> {tr("Eliminar")} </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedEstado)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={createOutline} /> {tr("Editar")} </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px' }} onClick={() => setShowDetailModal(false)}>
                    {tr("Cerrar")} </IonButton>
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Nueva Fase Operativa")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Registrar etapa en el ciclo de maniobras del buque")}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateEstado}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Nombre de la Fase")}</label>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Código Mnemónico")}</label>
                    <IonInput
                      value={formData.codigo}
                      placeholder="Ej. INSP"
                      onIonInput={(e) => setFormData({ ...formData, codigo: e.detail.value!.toUpperCase() })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Orden Secuencial")}</label>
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
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Descripción de la Maniobra")}</label>
                  <IonInput
                    value={formData.descripcion}
                    placeholder={tr("Detalle de las acciones realizadas durante esta fase")}
                    onIonInput={(e) => setFormData({ ...formData, descripcion: e.detail.value! })}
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
                    <IonSelectOption value="Activo">{tr("Activo - En Uso")}</IonSelectOption>
                    <IonSelectOption value="Inactivo">{tr("Inactivo - Archivado")}</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    {tr("Cancelar")} </IonButton>
                  <IonButton type="submit" color="primary" disabled={savingEstado} style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> {savingEstado ? 'Guardando...' : 'Guardar Fase'}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Editar Fase Operativa")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Actualizar parámetros de la fase #")}{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateEstado}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Nombre de la Fase")}</label>
                  <IonInput
                    value={editFormData.nombre}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Código Mnemónico")}</label>
                    <IonInput
                      value={editFormData.codigo}
                      onIonInput={(e) => setEditFormData({ ...editFormData, codigo: e.detail.value!.toUpperCase() })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Orden Secuencial")}</label>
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
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Descripción")}</label>
                  <IonInput
                    value={editFormData.descripcion}
                    onIonInput={(e) => setEditFormData({ ...editFormData, descripcion: e.detail.value! })}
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
                    <IonSelectOption value="Activo">{tr("Activo - En Uso")}</IonSelectOption>
                    <IonSelectOption value="Inactivo">{tr("Inactivo - Archivado")}</IonSelectOption>
                  </IonSelect>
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

export default EstadosOperacion;
