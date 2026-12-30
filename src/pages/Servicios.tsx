// ========================================================
// PÁGINA: SERVICIOS Y TARIFAS PORTUARIAS (src/pages/Servicios.tsx)
// Rediseño Minimalista Postman Azul con Cards Representativas, Ficha y Simulador
// ========================================================
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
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
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  eyeOutline,
  calculatorOutline,
  ellipsisVerticalOutline,
  chevronForwardOutline,
  cashOutline,
  pricetagsOutline,
} from 'ionicons/icons';
import { CULQI_CONFIG, ENDPOINTS } from '../config/api';
import {
  TARIFARIO_OFICIAL_ENAPU,
  getDefaultDetalleFromTarifario,
} from '../config/tarifarioEnapu';
import { useLanguage } from '../context/LanguageContext';
import './Servicios.css';

export interface Servicio {
  id: number;
  codigo: string;
  nombre: string;
  tarifa: string;
  aplicacion: string;
  estado: string;
  tarifa_base?: number;
  tarifa_pen?: number;
  unidad_cobro?: string;
  categoria?: string;
  descripcion?: string;
  imagen_url?: string;
}

// Catálogo fotográfico representativo de alta calidad para cada labor portuaria
const SERVICIO_IMAGES: Record<string, string> = {
  lancha: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80',
  embarcaciones: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80',
  agua: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80',
  oleosos: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80',
  energ: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=600&q=80',
  reefer: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=600&q=80',
  barrera: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
  seguridad: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
  pasajero: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
  equipo: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
  desglose: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
  tarja: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
  consolidaci: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  barrido: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  lavado: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  remolcaje: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
  practicaje: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
  amarradero: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80',
  'uso de muelle': 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=600&q=80',
  'uso del muelle': 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=600&q=80',
  muelle: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80',
  amarre: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=600&q=80',
  desamarre: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=600&q=80',
  transferencia: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  manipuleo: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
  almacenaje: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
  almacenamiento: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
};

const getServicioImage = (s: Servicio): string => {
  if (s.imagen_url && s.imagen_url.trim()) return s.imagen_url;
  const text = `${s.nombre} ${s.codigo} ${s.aplicacion} ${s.descripcion || ''}`.toLowerCase();
  for (const [key, url] of Object.entries(SERVICIO_IMAGES)) {
    if (text.includes(key)) return url;
  }
  return 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80';
};

// Separador de Tarifa para mostrar Monto en Verde y Unidad en Blanco debajo sin backgrounds
const parseTarifa = (s: Servicio) => {
  const tarifaStr = s.tarifa || '';
  const slashIdx = tarifaStr.indexOf('/');
  if (slashIdx !== -1) {
    return {
      monto: tarifaStr.slice(0, slashIdx).trim(),
      unidad: tarifaStr.slice(slashIdx + 1).trim(),
    };
  }
  return {
    monto: tarifaStr,
    unidad: s.unidad_cobro || s.aplicacion || '',
  };
};

const serviciosDemoIniciales: Servicio[] = TARIFARIO_OFICIAL_ENAPU.map((item) => ({
  id: item.id,
  codigo: item.codigo,
  nombre: item.nombre,
  tarifa: `USD ${item.tarifa_base.toFixed(2)} / ${item.unidad_cobro}`,
  aplicacion: item.unidad_cobro,
  estado: 'Vigente',
  tarifa_base: item.tarifa_base,
  tarifa_pen: item.tarifa_pen,
  unidad_cobro: item.unidad_cobro,
  categoria: item.codigo,
  descripcion: item.detalle,
  imagen_url: item.imagen_url,
}));

const Servicios: React.FC = () => {
  const { t, tr } = useLanguage();
  const location = useLocation();
  const catParam = new URLSearchParams(location.search).get('categoria');
  const resolveCategoriaFiltro = (
    param: string | null
  ): 'Todos' | 'Servicios a la Nave' | 'Servicios a la Carga' | 'Servicios Complementarios' =>
    param === 'nave'
      ? 'Servicios a la Nave'
      : param === 'carga'
        ? 'Servicios a la Carga'
        : param === 'complementarios'
          ? 'Servicios Complementarios'
          : 'Todos';

  const [servicios, setServicios] = useState<Servicio[]>(serviciosDemoIniciales);
  const [categoriaFiltro, setCategoriaFiltro] = useState<
    'Todos' | 'Servicios a la Nave' | 'Servicios a la Carga' | 'Servicios Complementarios'
  >(() => resolveCategoriaFiltro(catParam));
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setCategoriaFiltro(resolveCategoriaFiltro(catParam));
  }, [catParam]);

  // Estados de Modales y Popover
  const [selectedServicio, setSelectedServicio] = useState<Servicio | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showSimuladorModal, setShowSimuladorModal] = useState<boolean>(false);

  // Estado del Popover de 3 puntos
  const [popoverState, setPopoverState] = useState<{
    show: boolean;
    event?: any;
    servicio: Servicio | null;
  }>({
    show: false,
    event: undefined,
    servicio: null,
  });

  // Estado del Simulador
  const [simCantidad, setSimCantidad] = useState<number>(2);
  const [simMoneda, setSimMoneda] = useState<'USD' | 'PEN'>('USD');

  // Formulario Crear
  const [formData, setFormData] = useState({
    codigo: 'SERV-06',
    nombre: '',
    tarifa: 'USD 150.00 / servicio',
    tarifa_num: '150.00',
    tarifa_pen_num: (150 * CULQI_CONFIG.usdToPenRate).toFixed(2),
    aplicacion: 'Por Maniobra',
    estado: 'Vigente',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<Servicio & { tarifa_num?: string; tarifa_pen_num?: string }>({
    id: 0,
    codigo: '',
    nombre: '',
    tarifa: '',
    aplicacion: 'Por Nave',
    estado: 'Vigente',
    tarifa_base: 0,
    tarifa_pen: 0,
    tarifa_num: '0.00',
    tarifa_pen_num: '0.00',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const mapBackendToServicio = (item: any, index: number): Servicio => {
    const usd = Number(item.tarifa_base || 0);
    const pen =
      item.tarifa_pen !== undefined && item.tarifa_pen !== null && item.tarifa_pen !== ''
        ? Number(item.tarifa_pen)
        : Math.round(usd * CULQI_CONFIG.usdToPenRate * 100) / 100;
    return {
      id: Number(item.id_servicio || item.id),
      codigo: item.categoria || item.codigo || `SERV-0${index + 1}`,
      nombre: item.descripcion || item.nombre || 'Servicio Portuario',
      tarifa: item.tarifa || `USD ${usd.toFixed(2)} / ${item.unidad_cobro || 'Unidad'}`,
      aplicacion: item.unidad_cobro || item.aplicacion || 'Por Maniobra',
      estado: item.estado || 'Vigente',
      tarifa_base: usd,
      tarifa_pen: pen,
      unidad_cobro: item.unidad_cobro,
      categoria: item.categoria,
      descripcion: item.detalle || getDefaultDetalleFromTarifario(item.descripcion || item.nombre || ''),
    };
  };

  const cargarServicios = async () => {
    setLoading(true);
    try {
      const response = await fetch(ENDPOINTS.SERVICIO);
      const json = await response.json();
      if (json.success && Array.isArray(json.data) && json.data.length > 0) {
        setServicios(json.data.map(mapBackendToServicio));
      }
    } catch {
      // Mantiene datos locales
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
    const usd = Number(servicio.tarifa_base ?? parseFloat(servicio.tarifa?.match(/\d+(\.\d+)?/)?.[0] || '0'));
    const pen =
      servicio.tarifa_pen !== undefined && servicio.tarifa_pen !== null
        ? Number(servicio.tarifa_pen)
        : Math.round(usd * CULQI_CONFIG.usdToPenRate * 100) / 100;
    setEditFormData({
      ...servicio,
      tarifa_base: usd,
      tarifa_pen: pen,
      tarifa_num: usd.toFixed(2),
      tarifa_pen_num: pen.toFixed(2),
    });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  const abrirSimulador = (servicio: Servicio) => {
    setSelectedServicio(servicio);
    setSimCantidad(2);
    setShowSimuladorModal(true);
  };

  // 1. CREAR SERVICIO (POST)
  const handleCreateServicio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      notificar(tr("Por favor ingrese la descripción del servicio"));
      return;
    }

    const tarifaNum = parseFloat(formData.tarifa_num) || 0;
    const tarifaPenNum =
      formData.tarifa_pen_num !== '' && !isNaN(parseFloat(formData.tarifa_pen_num))
        ? parseFloat(formData.tarifa_pen_num)
        : Math.round(tarifaNum * CULQI_CONFIG.usdToPenRate * 100) / 100;

    try {
      const payload = {
        descripcion: formData.nombre.trim(),
        categoria: formData.codigo.trim(),
        unidad_cobro: formData.aplicacion,
        tarifa_base: tarifaNum,
        tarifa_pen: tarifaPenNum,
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
            tarifa_base: tarifaNum,
            tarifa_pen: tarifaPenNum,
          };

      setServicios([nuevoServicio, ...servicios]);
      notificar(`Servicio "${nuevoServicio.nombre}" registrado con éxito`);
      setShowCreateModal(false);
      setFormData({
        codigo: `SERV-0${servicios.length + 2}`,
        nombre: '',
        tarifa: 'USD 150.00 / servicio',
        tarifa_num: '150.00',
        tarifa_pen_num: (150 * CULQI_CONFIG.usdToPenRate).toFixed(2),
        aplicacion: 'Por Maniobra',
        estado: 'Vigente',
      });
    } catch {
      const nuevoServicioLocal: Servicio = {
        id: Date.now(),
        codigo: formData.codigo,
        nombre: formData.nombre,
        tarifa: `USD ${tarifaNum.toFixed(2)} / ${formData.aplicacion}`,
        aplicacion: formData.aplicacion,
        estado: formData.estado,
        tarifa_base: tarifaNum,
        tarifa_pen: tarifaPenNum,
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
      notificar(tr("El nombre del servicio es requerido"));
      return;
    }

    const usdVal = parseFloat(editFormData.tarifa_num || '') || editFormData.tarifa_base || 0;
    const penVal =
      editFormData.tarifa_pen_num !== undefined &&
      editFormData.tarifa_pen_num !== '' &&
      !isNaN(parseFloat(editFormData.tarifa_pen_num))
        ? parseFloat(editFormData.tarifa_pen_num)
        : Math.round(usdVal * CULQI_CONFIG.usdToPenRate * 100) / 100;

    const updatedServicio: Servicio = {
      ...editFormData,
      tarifa_base: usdVal,
      tarifa_pen: penVal,
      tarifa: `USD ${usdVal.toFixed(2)} / ${editFormData.aplicacion}`,
    };

    try {
      const payload = {
        descripcion: editFormData.nombre.trim(),
        categoria: editFormData.codigo.trim(),
        unidad_cobro: editFormData.aplicacion,
        tarifa_base: usdVal,
        tarifa_pen: penVal,
      };

      await fetch(`${ENDPOINTS.SERVICIO}/${editFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setServicios(servicios.map((s) => (s.id === editFormData.id ? updatedServicio : s)));
      notificar(`Servicio "${editFormData.nombre}" actualizado correctamente`);
      setShowEditModal(false);
      if (selectedServicio && selectedServicio.id === editFormData.id) {
        setSelectedServicio(updatedServicio);
      }
    } catch {
      setServicios(servicios.map((s) => (s.id === editFormData.id ? updatedServicio : s)));
      notificar(`Servicio "${editFormData.nombre}" actualizado localmente`);
      setShowEditModal(false);
    }
  };

  // 3. ELIMINAR SERVICIO (DELETE)
  const handleDeleteServicio = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este servicio portuario?')) {
      return;
    }
    try {
      await fetch(`${ENDPOINTS.SERVICIO}/${id}`, {
        method: 'DELETE',
      });
      setServicios(servicios.filter((s) => s.id !== id));
      notificar(tr("Servicio portuario eliminado del tarifario"));
      setShowDetailModal(false);
    } catch {
      setServicios(servicios.filter((s) => s.id !== id));
      notificar(tr("Servicio eliminado"));
      setShowDetailModal(false);
    }
  };

  // Cálculo del Simulador (en USD o Soles PEN)
  const baseTarifaUsd =
    selectedServicio?.tarifa_base ||
    parseFloat(selectedServicio?.tarifa?.match(/\d+(\.\d+)?/)?.[0] || '100');
  const baseTarifaPen =
    selectedServicio?.tarifa_pen !== undefined && selectedServicio?.tarifa_pen !== null
      ? Number(selectedServicio.tarifa_pen)
      : Math.round(baseTarifaUsd * CULQI_CONFIG.usdToPenRate * 100) / 100;
  const baseTarifa = simMoneda === 'PEN' ? baseTarifaPen : baseTarifaUsd;
  const simPrefix = simMoneda === 'PEN' ? 'S/' : 'USD';
  const subtotalSimulado = Number((baseTarifa * simCantidad).toFixed(2));
  const igvSimulado = Number((subtotalSimulado * 0.18).toFixed(2));
  const totalSimulado = Number((subtotalSimulado + igvSimulado).toFixed(2));

  return (
    <IonPage>
      {/* 1. Header Nativo con Botón Agregar (+) estilo Postman */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>
            {categoriaFiltro === 'Servicios a la Nave'
              ? t('Servicios a la Nave', 'Vessel Services')
              : categoriaFiltro === 'Servicios a la Carga'
                ? t('Servicios a la Carga', 'Cargo Services')
                : categoriaFiltro === 'Servicios Complementarios'
                  ? t('Servicios Complementarios', 'Complementary Services')
                  : t('Servicios y Tarifas', 'Services & Rates')}
          </IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="serv-header-add-btn"
              onClick={() => {
                if (categoriaFiltro !== 'Todos') {
                  setFormData((prev) => ({ ...prev, codigo: categoriaFiltro }));
                }
                setShowCreateModal(true);
              }}
              title={tr("Nuevo Servicio")}
            >
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="serv-page-content">
        <div className="serv-page-container">

          {/* Spinner de Carga */}
          {loading && (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              <IonSpinner name="crescent" color="primary" />
              <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>{tr("Sincronizando servicios y tarifas ENAPU...")}</p>
            </div>
          )}

          {/* Grilla de Cards Rectangulares de Servicios */}
          {!loading && (
            <div className="serv-grid">
              {servicios
                .filter((s) => categoriaFiltro === 'Todos' || (s.categoria || s.codigo) === categoriaFiltro)
                .map((s) => {
                const fotoServicio = getServicioImage(s);
                const { monto, unidad } = parseTarifa(s);

                return (
                  <div
                    className="serv-card"
                    key={s.id}
                    onClick={() => abrirDetalle(s)}
                  >
                    {/* Portada Rectangular: Imagen con Título y Precio en Verdecito adentro */}
                    <div className="serv-card-img-wrap">
                      <img
                        src={fotoServicio}
                        alt={s.nombre}
                        className="serv-card-img"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80';
                        }}
                      />
                      {/* Degradado y Textos dentro de la imagen sin truncate ni backgrounds */}
                      <div className="serv-card-hero-overlay">
                        <h3 className="serv-card-title-inside" title={s.nombre}>
                          {s.nombre}
                        </h3>
                        <div className="serv-price-block" title={tr("Tarifa oficial")}>
                          <span className="serv-price-monto-green">{monto}</span>
                          <span className="serv-price-unidad-white">
                            S/ {(s.tarifa_pen !== undefined ? Number(s.tarifa_pen) : Number(s.tarifa_base || 0) * CULQI_CONFIG.usdToPenRate).toFixed(2)}
                            {unidad ? ` · ${unidad}` : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Categoría y descripción oficial del servicio */}
                    <div style={{ padding: '12px 14px 4px 14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <span
                        style={{
                          alignSelf: 'flex-start',
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background:
                            (s.categoria || s.codigo) === 'Servicios a la Carga'
                              ? '#ecfdf5'
                              : (s.categoria || s.codigo) === 'Servicios Complementarios'
                                ? '#f5f3ff'
                                : '#eff6ff',
                          color:
                            (s.categoria || s.codigo) === 'Servicios a la Carga'
                              ? '#047857'
                              : (s.categoria || s.codigo) === 'Servicios Complementarios'
                                ? '#6d28d9'
                                : '#0c66e4',
                          border:
                            (s.categoria || s.codigo) === 'Servicios a la Carga'
                              ? '1px solid #a7f3d0'
                              : (s.categoria || s.codigo) === 'Servicios Complementarios'
                                ? '1px solid #ddd6fe'
                                : '1px solid #bfdbfe',
                        }}
                      >
                        {s.categoria || s.codigo}
                      </span>
                      {s.descripcion && s.descripcion !== s.nombre && (
                        <div style={{ fontSize: '0.8rem', lineHeight: 1.48, color: '#475569', whiteSpace: 'pre-line' }}>
                          {s.descripcion}
                        </div>
                      )}
                    </div>

                    {/* Fila Inferior: Botón Simular Sutil y Tres Puntos */}
                    <div className="serv-card-bottom-bar">
                      <button
                        type="button"
                        className="serv-btn-simular-subtle"
                        onClick={(e) => {
                          e.stopPropagation();
                          abrirSimulador(s);
                        }}
                        title={tr("Simular cálculo de tarifa")}
                      >
                        <IonIcon icon={calculatorOutline} />
                        <span>{tr("Simular")}</span>
                      </button>

                      <button
                        type="button"
                        className="serv-dots-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPopoverState({
                            show: true,
                            event: e.nativeEvent,
                            servicio: s,
                          });
                        }}
                        title={tr("Opciones del servicio")}
                      >
                        <IonIcon icon={ellipsisVerticalOutline} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* ========================================================
            POPOVER DE ACCIONES (TRES PUNTOS DEL SERVICIO)
            ======================================================== */}
        <IonPopover
          isOpen={popoverState.show}
          event={popoverState.event}
          onDidDismiss={() => setPopoverState({ show: false, event: undefined, servicio: null })}
          dismissOnSelect={true}
          className="serv-popover"
        >
          <div className="serv-popover-content">
            <button
              type="button"
              className="serv-popover-item"
              onClick={() => {
                if (popoverState.servicio) abrirDetalle(popoverState.servicio);
              }}
            >
              <IonIcon icon={eyeOutline} style={{ color: '#0c66e4' }} />
              <span>{tr("Ver Ficha Técnica")}</span>
            </button>

            <button
              type="button"
              className="serv-popover-item"
              onClick={() => {
                if (popoverState.servicio) abrirSimulador(popoverState.servicio);
              }}
            >
              <IonIcon icon={calculatorOutline} style={{ color: '#0c66e4' }} />
              <span>{tr("Simular Precio")}</span>
            </button>

            <button
              type="button"
              className="serv-popover-item"
              onClick={() => {
                if (popoverState.servicio) abrirEditar(popoverState.servicio);
              }}
            >
              <IonIcon icon={createOutline} style={{ color: '#64748b' }} />
              <span>{tr("Editar Servicio")}</span>
            </button>

            <button
              type="button"
              className="serv-popover-item danger"
              onClick={() => {
                if (popoverState.servicio) handleDeleteServicio(popoverState.servicio.id);
              }}
            >
              <IonIcon icon={trashOutline} />
              <span>{tr("Eliminar Servicio")}</span>
            </button>
          </div>
        </IonPopover>

        {/* ========================================================
            MODAL 1: FICHA TÉCNICA DEL SERVICIO (ESTILO POSTMAN AZUL)
            ======================================================== */}
        <IonModal
          isOpen={showDetailModal}
          onDidDismiss={() => setShowDetailModal(false)}
          className="pm-term-sheet-modal"
        >
          {selectedServicio && (
            <div className="serv-modal-wrap">
              {/* Header Minimalista */}
              <div className="serv-modal-header">
                <div>
                  <h3 className="serv-modal-title">{selectedServicio.nombre}</h3>
                  <p className="serv-modal-sub">
                    {tr("Código:")} {selectedServicio.codigo} &bull; Sede Central ENAPU S.A.
                  </p>
                </div>
                <button
                  type="button"
                  className="serv-close-btn"
                  onClick={() => setShowDetailModal(false)}
                  title={tr("Cerrar")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* Foto Representativa */}
              <div className="serv-photo-wrap">
                <img
                  src={getServicioImage(selectedServicio)}
                  alt={selectedServicio.nombre}
                  className="serv-photo-img"
                />
              </div>

              {/* Lista Clave-Valor Minimalista Tipo Muelle */}
              <div className="serv-specs-list">
                <div className="serv-spec-row">
                  <span className="serv-spec-label">{tr("Estado de Vigencia")}</span>
                  <span style={{ color: '#059669', fontWeight: 700, fontSize: '0.84rem' }}>
                    &bull; {selectedServicio.estado}
                  </span>
                </div>

                <div className="serv-spec-row">
                  <span className="serv-spec-label">{tr("Tarifa Base Aprobada")} (USD)</span>
                  <span className="serv-spec-val highlight">{selectedServicio.tarifa}</span>
                </div>

                <div className="serv-spec-row">
                  <span className="serv-spec-label">{t('Tarifa en Soles (PEN)', 'Rate in Soles (PEN)')}</span>
                  <span className="serv-spec-val highlight">
                    S/ {(selectedServicio.tarifa_pen !== undefined ? Number(selectedServicio.tarifa_pen) : Number(selectedServicio.tarifa_base || 0) * CULQI_CONFIG.usdToPenRate).toFixed(2)} / {selectedServicio.aplicacion}
                  </span>
                </div>

                <div className="serv-spec-row">
                  <span className="serv-spec-label">{tr("Unidad de Cobro")}</span>
                  <span className="serv-spec-val">{selectedServicio.aplicacion}</span>
                </div>

                <div className="serv-spec-row">
                  <span className="serv-spec-label">{tr("Categoría Tarifaria")}</span>
                  <span className="serv-spec-val">{selectedServicio.codigo}</span>
                </div>

                <div className="serv-spec-row">
                  <span className="serv-spec-label">{tr("Moneda Regulatoria")}</span>
                  <span className="serv-spec-val">{t('USD y Soles (PEN)', 'USD & Soles (PEN)')}</span>
                </div>

                {selectedServicio.descripcion && selectedServicio.descripcion !== selectedServicio.nombre && (
                  <div style={{ padding: '12px 0 4px', borderTop: '1px solid #f1f5f9', marginTop: '4px' }}>
                    <span className="serv-spec-label" style={{ display: 'block', marginBottom: '6px' }}>
                      {tr("Descripción del Servicio")}
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {selectedServicio.descripcion.split('\n').map((linea, li) => (
                        <p key={li} style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.52, color: '#334155' }}>
                          {linea}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Botón Cerrar */}
              <div className="serv-modal-footer">
                <button
                  type="button"
                  className="serv-btn-close"
                  onClick={() => setShowDetailModal(false)}
                >
                  {tr("Cerrar Ficha")} </button>
              </div>
            </div>
          )}
        </IonModal>

        {/* ========================================================
            MODAL 2: SIMULADOR DE PRECIO / COTIZADOR RÁPIDO
            ======================================================== */}
        <IonModal
          isOpen={showSimuladorModal}
          onDidDismiss={() => setShowSimuladorModal(false)}
          className="pm-term-sheet-modal"
        >
          {selectedServicio && (
            <div className="serv-modal-wrap">
              <div className="serv-modal-header">
                <div>
                  <h3 className="serv-modal-title">{tr("Simulador de Precio Portuario")}</h3>
                  <p className="serv-modal-sub">
                    {selectedServicio.nombre} &bull; Tarifa: {selectedServicio.tarifa}
                  </p>
                </div>
                <button
                  type="button"
                  className="serv-close-btn"
                  onClick={() => setShowSimuladorModal(false)}
                  title={tr("Cerrar")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* Tarjeta de Cálculo */}
              <div className="serv-sim-card">
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  {(['USD', 'PEN'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSimMoneda(m)}
                      style={{
                        flex: 1,
                        padding: '7px 10px',
                        borderRadius: '8px',
                        border: simMoneda === m ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                        background: simMoneda === m ? '#eff6ff' : '#ffffff',
                        color: simMoneda === m ? '#0c66e4' : '#475569',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {m === 'USD' ? t('Dólares (USD)', 'US Dollars (USD)') : t('Soles (PEN · S/)', 'Soles (PEN · S/)')}
                    </button>
                  ))}
                </div>

                <div className="serv-sim-input-row">
                  <label className="serv-sim-label">
                    {tr("Cantidad a Contratar (")}{selectedServicio.aplicacion.replace('Por ', '')})
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={simCantidad}
                    onChange={(e) => setSimCantidad(Math.max(1, Number(e.target.value) || 1))}
                    className="serv-sim-input"
                  />

                  {/* Botones de Selección Rápida */}
                  <div className="serv-sim-chips">
                    {[1, 2, 4, 8, 12, 24].map((n) => (
                      <button
                        key={n}
                        type="button"
                        className="serv-sim-chip"
                        onClick={() => setSimCantidad(n)}
                      >
                        {n} {selectedServicio.aplicacion.replace('Por ', '').toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Desglose de Liquidación */}
                <div className="serv-sim-result-box">
                  <div className="serv-sim-result-row">
                    <span>{tr("Tarifa Unitaria:")}</span>
                    <span style={{ fontWeight: 600 }}>{simPrefix} {baseTarifa.toFixed(2)}</span>
                  </div>
                  <div className="serv-sim-result-row">
                    <span>{tr("Subtotal (")}{simCantidad} {tr("unid.):")}</span>
                    <span style={{ fontWeight: 600 }}>{simPrefix} {subtotalSimulado.toFixed(2)}</span>
                  </div>
                  <div className="serv-sim-result-row">
                    <span>I.G.V. (18%):</span>
                    <span style={{ fontWeight: 600 }}>{simPrefix} {igvSimulado.toFixed(2)}</span>
                  </div>
                  <div className="serv-sim-result-row total">
                    <span>{tr("Total Estimado a Facturar:")}</span>
                    <span>{simPrefix} {totalSimulado.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="serv-modal-footer">
                <button
                  type="button"
                  className="serv-btn-close"
                  onClick={() => setShowSimuladorModal(false)}
                >
                  {tr("Cerrar Simulador")} </button>
              </div>
            </div>
          )}
        </IonModal>

        {/* ========================================================
            MODAL 3: CREAR NUEVO SERVICIO (+ EN EL HEADER)
            ======================================================== */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
          className="pm-term-sheet-modal"
        >
          <div className="serv-modal-wrap">
            <div className="serv-modal-header">
              <div>
                <h3 className="serv-modal-title">{tr("Nuevo Servicio Portuario")}</h3>
                <p className="serv-modal-sub">{tr("Agregar partida al tarifario oficial ENAPU S.A.")}</p>
              </div>
              <button
                type="button"
                className="serv-close-btn"
                onClick={() => setShowCreateModal(false)}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            <form onSubmit={handleCreateServicio}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    {tr("Descripción del Servicio")} </label>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                      {tr("Código Regulatorio")} </label>
                    <IonInput
                      value={formData.codigo}
                      placeholder="Ej. SERV-06"
                      onIonInput={(e) => setFormData({ ...formData, codigo: e.detail.value!.toUpperCase() })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                      {tr("Unidad de Cobro")} </label>
                    <IonSelect
                      value={formData.aplicacion}
                      onIonChange={(e) => setFormData({ ...formData, aplicacion: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Por Nave">{tr("Por Nave")}</IonSelectOption>
                      <IonSelectOption value="Por Maniobra">{tr("Por Maniobra")}</IonSelectOption>
                      <IonSelectOption value="Por Carga">{tr("Por Carga")}</IonSelectOption>
                      <IonSelectOption value="Por Contenedor">{tr("Por Contenedor")}</IonSelectOption>
                      <IonSelectOption value="Por Hora">{tr("Por Hora")}</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                      {tr("Tarifa Base (USD)")} </label>
                    <IonInput
                      type="number"
                      step="0.01"
                      value={formData.tarifa_num}
                      placeholder="Ej. 150.00"
                      onIonInput={(e) => {
                        const val = e.detail.value || '';
                        const num = parseFloat(val);
                        setFormData((prev) => ({
                          ...prev,
                          tarifa_num: val,
                          tarifa_pen_num:
                            !isNaN(num) && num >= 0
                              ? (num * CULQI_CONFIG.usdToPenRate).toFixed(2)
                              : prev.tarifa_pen_num,
                        }));
                      }}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                      {t('Tarifa en Soles (PEN)', 'Rate in Soles (PEN)')} </label>
                    <IonInput
                      type="number"
                      step="0.01"
                      value={formData.tarifa_pen_num}
                      placeholder="Ej. 562.50"
                      onIonInput={(e) => setFormData({ ...formData, tarifa_pen_num: e.detail.value || '' })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    {tr("Estado")} </label>
                  <IonSelect
                    value={formData.estado}
                    onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="Vigente">{tr("Vigente - Aprobado")}</IonSelectOption>
                    <IonSelectOption value="En Revisión">{tr("En Revisión")}</IonSelectOption>
                    <IonSelectOption value="Suspendido">{tr("Suspendido")}</IonSelectOption>
                  </IonSelect>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  style={{ background: '#ffffff', border: '1px solid #cbd5e1', color: '#475569', padding: '8px 16px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => setShowCreateModal(false)}
                >
                  {tr("Cancelar")} </button>
                <button
                  type="submit"
                  style={{ background: '#0c66e4', border: '1px solid #0c66e4', color: '#ffffff', padding: '8px 20px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <IonIcon icon={saveOutline} />
                  <span>{tr("Guardar Servicio")}</span>
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* ========================================================
            MODAL 4: EDITAR SERVICIO (CRUD)
            ======================================================== */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
          className="pm-term-sheet-modal"
        >
          <div className="serv-modal-wrap">
            <div className="serv-modal-header">
              <div>
                <h3 className="serv-modal-title">{tr("Editar Servicio")}</h3>
                <p className="serv-modal-sub">{tr("Modificar partida tarifaria #")}{editFormData.id}</p>
              </div>
              <button
                type="button"
                className="serv-close-btn"
                onClick={() => setShowEditModal(false)}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            <form onSubmit={handleUpdateServicio}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    {tr("Nombre / Descripción")} </label>
                  <IonInput
                    value={editFormData.nombre}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                      {tr("Código Regulatorio")} </label>
                    <IonInput
                      value={editFormData.codigo}
                      onIonInput={(e) => setEditFormData({ ...editFormData, codigo: e.detail.value!.toUpperCase() })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                      {tr("Aplicación")} </label>
                    <IonSelect
                      value={editFormData.aplicacion}
                      onIonChange={(e) => setEditFormData({ ...editFormData, aplicacion: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Por Nave">{tr("Por Nave")}</IonSelectOption>
                      <IonSelectOption value="Por Maniobra">{tr("Por Maniobra")}</IonSelectOption>
                      <IonSelectOption value="Por Carga">{tr("Por Carga")}</IonSelectOption>
                      <IonSelectOption value="Por Contenedor">{tr("Por Contenedor")}</IonSelectOption>
                      <IonSelectOption value="Por Hora">{tr("Por Hora")}</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                      {tr("Tarifa Base (USD)")} </label>
                    <IonInput
                      type="number"
                      step="0.01"
                      value={editFormData.tarifa_num ?? ''}
                      onIonInput={(e) => {
                        const val = e.detail.value || '';
                        const num = parseFloat(val);
                        setEditFormData((prev) => ({
                          ...prev,
                          tarifa_num: val,
                          tarifa_base: isNaN(num) ? prev.tarifa_base : num,
                        }));
                      }}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                      {t('Tarifa en Soles (PEN)', 'Rate in Soles (PEN)')} </label>
                    <IonInput
                      type="number"
                      step="0.01"
                      value={editFormData.tarifa_pen_num ?? ''}
                      onIonInput={(e) => {
                        const val = e.detail.value || '';
                        const num = parseFloat(val);
                        setEditFormData((prev) => ({
                          ...prev,
                          tarifa_pen_num: val,
                          tarifa_pen: isNaN(num) ? prev.tarifa_pen : num,
                        }));
                      }}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    {tr("Estado")} </label>
                  <IonSelect
                    value={editFormData.estado}
                    onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="Vigente">{tr("Vigente - Aprobado")}</IonSelectOption>
                    <IonSelectOption value="En Revisión">{tr("En Revisión")}</IonSelectOption>
                    <IonSelectOption value="Suspendido">{tr("Suspendido")}</IonSelectOption>
                  </IonSelect>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  style={{ background: '#ffffff', border: '1px solid #cbd5e1', color: '#475569', padding: '8px 16px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => setShowEditModal(false)}
                >
                  {tr("Cancelar")} </button>
                <button
                  type="submit"
                  style={{ background: '#0c66e4', border: '1px solid #0c66e4', color: '#ffffff', padding: '8px 20px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <IonIcon icon={saveOutline} />
                  <span>{tr("Guardar Cambios")}</span>
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* TOAST */}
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

export default Servicios;
