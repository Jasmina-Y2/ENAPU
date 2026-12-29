// ========================================================
// PÁGINA: TERMINALES PORTUARIOS (src/pages/Terminales.tsx)
// Rediseño Postman White & Blue Edition - Hero Cards Minimalistas
// ========================================================
import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonHeader,
  IonContent,
  IonTitle,
  IonToolbar,
  IonSpinner,
  IonIcon,
  IonModal,
  IonToast,
  IonPopover,
  IonButtons,
  IonMenuButton,
} from '@ionic/react';
import {
  addOutline,
  boatOutline,
  locationOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  eyeOutline,
  imageOutline,
  layersOutline,
  chevronDownOutline,
  chevronUpOutline,
  ellipsisVerticalOutline,
  addCircleOutline,
  shieldCheckmarkOutline,
  speedometerOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import './Terminales.css';

interface Terminal {
  id_terminal: number;
  nombre: string;
  departamento: string;
  tipo_via: string;
  num_muelles: number;
  estado: string;
  imagen_url?: string;
}

// Catálogo de fotografías portuarias marítimas y fluviales de alta resolución
const DEFAULT_PORT_IMAGES: Record<string, string> = {
  ilo: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=800&q=80',
  iquitos: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80',
  yurimaguas: 'https://images.unsplash.com/photo-1605281317010-fe5ffe798166?auto=format&fit=crop&w=800&q=80',
  huacho: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
  supe: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
  arica: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
  callao: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=800&q=80',
  salaverry: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=800&q=80',
  chancay: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=800&q=80',
  paita: 'https://images.unsplash.com/photo-1516116211227-bbc8687a718b?auto=format&fit=crop&w=800&q=80',
  matarani: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80',
};

const getTerminalImage = (t: Terminal): string => {
  if (t.imagen_url && t.imagen_url.trim()) return t.imagen_url;
  const nom = (t.nombre || '').toLowerCase();
  const dep = (t.departamento || '').toLowerCase();
  const via = (t.tipo_via || '').toLowerCase();

  for (const [key, url] of Object.entries(DEFAULT_PORT_IMAGES)) {
    if (nom.includes(key) || dep.includes(key)) return url;
  }
  if (via.includes('fluv')) {
    return 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80';
  }
  return 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80';
};

// Galería de fotos realistas para muelles individuales
const DOCK_PHOTOS: string[] = [
  'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=400&q=80',
];

const getDockPhoto = (index: number): string => {
  return DOCK_PHOTOS[index % DOCK_PHOTOS.length];
};

export interface MuelleInfo {
  id: number;
  id_terminal?: number;
  nombre: string;
  codigo?: string;
  tipo?: string;
  tipo_estructura?: string;
  eslora?: string;
  calado?: string;
  tipoCarga?: string;
  operaciones?: string;
  estado: string;
  imagen_url?: string;
}

// Descripciones estratégicas oficiales para cada terminal de la red ENAPU
const TERMINAL_DESCRIPTIONS: Record<string, string> = {
  ilo: 'Terminal marítimo estratégico del sur peruano con conexión bioceánica, alta capacidad para minerales, graneles limpios y cabotaje comercial en el Pacífico.',
  iquitos: 'Principal puerto fluvial de la Amazonía peruana en la ribera del río Amazonas, nodo neurálgico del transporte multimodal de pasajeros y carga.',
  yurimaguas: 'Hub logístico fluvial en el río Huallaga, interconexión vital para la selva nororiental y el eje multimodal IIRSA Norte.',
  huacho: 'Puerto de la costa central del país con infraestructura para cabotaje marítimo regional, carga fraccionada y apoyo estratégico a la pesca industrial.',
  supe: 'Sede portuaria especializada en operaciones de lanchonaje y despacho costero para la producción pesquera y agroindustrial de Barranca.',
  arica: 'Muelle al servicio del comercio exterior y libre tránsito en el Pacífico sur, garantizando la operatividad según convenios internacionales.',
  callao: 'Complejo portuario multimodal más importante del Perú, concentrando el mayor volumen de contenedores y tráfico transoceánico del país.',
  chancay: 'Megapuerto multipropósito de aguas profundas, diseñado para buques Triple E y enlace comercial directo con la región Asia-Pacífico.',
  salaverry: 'Terminal multipropósito de La Libertad con muelles modernos para exportación agroindustrial, fertilizantes y concentrados del norte.',
  matarani: 'Puerto de alta eficiencia en la costa arequipeña, referente en transferencia mecanizada de minerales y graneles sólidos del sur.',
};

const getTerminalDescription = (t: Terminal): string => {
  const nom = (t.nombre || '').toLowerCase();
  const dep = (t.departamento || '').toLowerCase();
  for (const [key, desc] of Object.entries(TERMINAL_DESCRIPTIONS)) {
    if (nom.includes(key) || dep.includes(key)) return desc;
  }
  return `Terminal portuario de la red nacional ENAPU S.A. en ${t.departamento}, equipado con infraestructura especializada para operaciones de atraque, transferencia de carga y servicios a la nave.`;
};

const getTerminalMuelles = (t: Terminal): MuelleInfo[] => {
  const nom = (t.nombre || '').toLowerCase();
  const count = Math.max(1, Number(t.num_muelles) || 1);

  if (nom.includes('ilo')) {
    const muellesIlo: MuelleInfo[] = [
      {
        id: 1,
        nombre: 'Muelle Marginal (Amarradero 1A)',
        codigo: 'ILO-M1A',
        tipo: 'Marginal de Concreto Armado',
        eslora: '300 m',
        calado: '12.5 m',
        tipoCarga: 'Contenedores y Minerales',
        estado: 'Disponible',
      },
      {
        id: 2,
        nombre: 'Muelle Espigón (Amarradero 1B)',
        codigo: 'ILO-M1B',
        tipo: 'Espigón de Atraque Directo',
        eslora: '180 m',
        calado: '10.0 m',
        tipoCarga: 'Cabotaje y Graneles Limpios',
        estado: 'En Operación',
      },
    ];
    return muellesIlo.slice(0, count);
  }

  if (nom.includes('iquitos')) {
    const muellesIqt: MuelleInfo[] = [
      {
        id: 1,
        nombre: 'Muelle Flotante Principal',
        codigo: 'IQT-MF1',
        tipo: 'Flotante de Acero Estructural',
        eslora: '120 m',
        calado: '8.5 m',
        tipoCarga: 'Pasajeros y Carga Mixta Amazonía',
        estado: 'Disponible',
      },
      {
        id: 2,
        nombre: 'Muelle Auxiliar Pantalán',
        codigo: 'IQT-PAN2',
        tipo: 'Pantalán Fijo con Rampa',
        eslora: '85 m',
        calado: '6.0 m',
        tipoCarga: 'Carga General y Cabotaje Fluvial',
        estado: 'En Operación',
      },
    ];
    return muellesIqt.slice(0, count);
  }

  if (nom.includes('yurimaguas')) {
    return [
      {
        id: 1,
        nombre: 'Muelle Flotante Terminal La Boca',
        codigo: 'YUR-M1',
        tipo: 'Flotante Articulado',
        eslora: '90 m',
        calado: '6.5 m',
        tipoCarga: 'Carga Fraccionada y Contenedores Fluviales',
        estado: 'Disponible',
      },
    ].slice(0, count);
  }

  if (nom.includes('huacho')) {
    return [
      {
        id: 1,
        nombre: 'Muelle de Lanchonaje y Atraque',
        codigo: 'HUA-M1',
        tipo: 'Plataforma Fija de Concreto',
        eslora: '110 m',
        calado: '7.0 m',
        tipoCarga: 'Pesca Industrial y Graneles',
        estado: 'Disponible',
      },
    ].slice(0, count);
  }

  if (nom.includes('supe')) {
    return [
      {
        id: 1,
        nombre: 'Muelle de Lanchonaje San Nicolás',
        codigo: 'SUP-M1',
        tipo: 'Transferencia por Lanchonaje',
        eslora: '85 m',
        calado: '5.5 m',
        tipoCarga: 'Harina de Pescado y Derivados',
        estado: 'Disponible',
      },
    ].slice(0, count);
  }

  if (nom.includes('arica')) {
    return [
      {
        id: 1,
        nombre: 'Muelle de Atraque Directo MAS',
        codigo: 'ARI-MAS1',
        tipo: 'Atraque Directo Internacional',
        eslora: '220 m',
        calado: '10.5 m',
        tipoCarga: 'Tránsito Internacional y Fraccionada',
        estado: 'Disponible',
      },
    ].slice(0, count);
  }

  // Generador dinámico para cualquier otro terminal
  const isFluvial = (t.tipo_via || '').toLowerCase().includes('fluv');
  const muelles: MuelleInfo[] = [];
  for (let i = 1; i <= count; i++) {
    muelles.push({
      id: i,
      nombre: `Muelle ${i} - ${isFluvial ? 'Atraque Fluvial' : 'Atraque Multipropósito'}`,
      codigo: `${(t.nombre || 'TP').substring(0, 3).toUpperCase()}-M${i}`,
      tipo: isFluvial ? 'Flotante / Rampa Intermodal' : 'Marginal sobre Pilotes',
      eslora: `${isFluvial ? 80 + i * 20 : 150 + i * 40} m`,
      calado: `${isFluvial ? (5.0 + (i % 3) * 0.8).toFixed(1) : (9.5 + (i % 4) * 1.2).toFixed(1)} m`,
      tipoCarga: isFluvial ? 'Carga Fluvial y Pasajeros' : 'Carga General y Contenedores',
      estado: i % 2 === 0 ? 'En Operación' : 'Disponible',
    });
  }
  return muelles;
};

const Terminales: React.FC = () => {
  const { user } = useAuth();
  const { t, tr } = useLanguage();
  const [terminales, setTerminales] = useState<Terminal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedTerminalId, setExpandedTerminalId] = useState<number | null>(null);

  // Estados de Modales del Terminal
  const [selectedTerminal, setSelectedTerminal] = useState<Terminal | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Estado del Popover de Opciones (Tres puntos del terminal)
  const [popoverState, setPopoverState] = useState<{
    show: boolean;
    event?: any;
    terminal: Terminal | null;
  }>({
    show: false,
    event: undefined,
    terminal: null,
  });

  // Estado para persistencia y sincronización de Muelles desde Neon DB
  const [customMuelles, setCustomMuelles] = useState<Record<number, MuelleInfo[]>>({});
  const [dbMuelles, setDbMuelles] = useState<Record<number, MuelleInfo[]>>({});
  const [dbMuellesLoaded, setDbMuellesLoaded] = useState<boolean>(false);
  const [showCreateMuelleModal, setShowCreateMuelleModal] = useState<boolean>(false);
  const [showEditMuelleModal, setShowEditMuelleModal] = useState<boolean>(false);

  // Formulario Crear Muelle
  const [muelleFormData, setMuelleFormData] = useState({
    nombre: '',
    eslora: '220 m',
    calado: '11.0 m',
    tipo: 'Marginal de Concreto Armado',
    tipoCarga: 'Contenedores y Minerales',
    estado: 'Disponible',
  });

  // Formulario Editar Muelle
  const [editMuelleFormData, setEditMuelleFormData] = useState<MuelleInfo>({
    id: 0,
    nombre: '',
    tipo: 'Marginal de Concreto Armado',
    eslora: '200 m',
    calado: '10.0 m',
    tipoCarga: 'Carga General y Graneles',
    estado: 'Disponible',
  });

  // Popover de 3 puntos para cada Muelle (Ficha, Editar, Eliminar)
  const [muellePopoverState, setMuellePopoverState] = useState<{
    show: boolean;
    event?: any;
    muelle: MuelleInfo | null;
    terminal: Terminal | null;
    foto: string;
  }>({
    show: false,
    event: undefined,
    muelle: null,
    terminal: null,
    foto: '',
  });

  // Estado para ver Ficha / Detalle Completo del Muelle al presionar Tres Puntos
  const [selectedMuelleForDetails, setSelectedMuelleForDetails] = useState<{
    muelle: MuelleInfo;
    terminal: Terminal;
    foto: string;
  } | null>(null);
  const [showMuelleDetailsModal, setShowMuelleDetailsModal] = useState<boolean>(false);

  const abrirDetallesMuelle = (muelle: MuelleInfo, terminal: Terminal, foto: string) => {
    setSelectedMuelleForDetails({ muelle, terminal, foto });
    setShowMuelleDetailsModal(true);
  };

  const abrirEditarMuelle = (muelle: MuelleInfo, terminal: Terminal) => {
    setSelectedTerminal(terminal);
    setEditMuelleFormData({
      ...muelle,
      id_terminal: terminal.id_terminal,
      tipo: muelle.tipo || muelle.tipo_estructura || 'Marginal de Concreto Armado',
      tipoCarga: muelle.tipoCarga || muelle.operaciones || 'Carga General y Graneles',
    });
    setShowMuelleDetailsModal(false);
    setShowEditMuelleModal(true);
  };

  const getMuellesForTerminal = (t: Terminal): MuelleInfo[] => {
    // Si la base de datos ya cargó, devolvemos EXACTAMENTE lo que está en Neon DB
    if (dbMuelles[t.id_terminal] !== undefined) {
      return dbMuelles[t.id_terminal];
    }
    if (customMuelles[t.id_terminal] && customMuelles[t.id_terminal].length > 0) {
      return customMuelles[t.id_terminal];
    }
    // Si aún no ha cargado, fallback suave
    return dbMuellesLoaded ? [] : getTerminalMuelles(t);
  };

  // Estados de Formulario para Crear Terminal
  const [formData, setFormData] = useState({
    nombre: '',
    departamento: '',
    tipo_via: 'Marítimo',
    num_muelles: 2,
    estado: 'Operativo',
    imagen_url: '',
  });

  // Estados de Formulario para Editar Terminal
  const [editFormData, setEditFormData] = useState<Terminal>({
    id_terminal: 0,
    nombre: '',
    departamento: '',
    tipo_via: 'Marítimo',
    num_muelles: 1,
    estado: 'Operativo',
    imagen_url: '',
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
      const [response, sedesRes] = await Promise.all([
        fetch(ENDPOINTS.TERMINAL),
        user?.id_usuario
          ? fetch(`${ENDPOINTS.MENU}/sedes/${user.id_usuario}`).then((r) => r.json()).catch(() => null)
          : Promise.resolve(null),
      ]);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        let lista: Terminal[] = json.data;
        if (sedesRes?.success && sedesRes.data?.usuario) {
          const modo = sedesRes.data.usuario.acceso_sedes;
          const sedesIds: number[] = Array.isArray(sedesRes.data.sedesAsignadas)
            ? sedesRes.data.sedesAsignadas.map((id: unknown) => Number(id)).filter((id: number) => Number.isInteger(id) && id > 0)
            : [];
          if (modo !== 'TODAS_SEDES') {
            const allowed = new Set<number>([
              ...sedesIds,
              ...(sedesIds.length === 0 && sedesRes.data.usuario.id_terminal ? [Number(sedesRes.data.usuario.id_terminal)] : []),
            ]);
            if (allowed.size > 0) {
              lista = lista.filter((t) => allowed.has(Number(t.id_terminal)));
            }
          }
        } else if (user?.acceso_sedes && user.acceso_sedes !== 'TODAS_SEDES') {
          const allowed = new Set<number>([
            ...(user.sedes_asignadas || []),
            ...((!user.sedes_asignadas || user.sedes_asignadas.length === 0) && user.id_terminal ? [Number(user.id_terminal)] : []),
          ]);
          if (allowed.size > 0) {
            lista = lista.filter((t) => allowed.has(Number(t.id_terminal)));
          }
        }
        setTerminales(lista);
      } else {
        setError('No se pudo obtener la lista de terminales');
      }
    } catch (err: any) {
      setError(`Error de conexión: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const cargarMuellesDB = async () => {
    try {
      const response = await fetch(ENDPOINTS.MUELLE);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        const agrupados: Record<number, MuelleInfo[]> = {};
        json.data.forEach((m: any) => {
          const idTerm = Number(m.id_terminal);
          if (!agrupados[idTerm]) agrupados[idTerm] = [];
          agrupados[idTerm].push({
            id: Number(m.id_muelle),
            id_terminal: Number(m.id_terminal),
            nombre: m.nombre,
            codigo: `${(m.terminal_nombre || 'TP').substring(0, 3).toUpperCase()}-M${m.id_muelle}`,
            tipo: m.tipo_estructura || 'Marginal de Concreto Armado',
            tipo_estructura: m.tipo_estructura || 'Marginal de Concreto Armado',
            eslora: m.eslora || '200 m',
            calado: m.calado || '10.0 m',
            tipoCarga: m.operaciones || 'Carga General y Graneles',
            operaciones: m.operaciones || 'Carga General y Graneles',
            estado: m.estado || 'Disponible',
          });
        });
        setDbMuelles(agrupados);
        setDbMuellesLoaded(true);
      }
    } catch (err) {
      console.warn('Error al cargar muelles desde Neon DB:', err);
    }
  };

  useEffect(() => {
    cargarTerminales();
    cargarMuellesDB();
  }, [user?.id_usuario]);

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
      notificar(tr("Por favor complete el nombre y departamento"));
      return;
    }

    try {
      const response = await fetch(ENDPOINTS.TERMINAL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await response.json();

      if (json.success && json.data) {
        setTerminales((prev) => [json.data, ...prev]);
        setShowCreateModal(false);
        setFormData({
          nombre: '',
          departamento: '',
          tipo_via: 'Marítimo',
          num_muelles: 2,
          estado: 'Operativo',
          imagen_url: '',
        });
        notificar(`Terminal "${json.data.nombre}" creado exitosamente`);
      } else {
        notificar(json.message || 'Error al crear terminal portuario');
      }
    } catch (err: any) {
      const tempId = Date.now();
      const nuevo: Terminal = {
        id_terminal: tempId,
        nombre: formData.nombre,
        departamento: formData.departamento,
        tipo_via: formData.tipo_via,
        num_muelles: formData.num_muelles,
        estado: formData.estado,
        imagen_url: formData.imagen_url,
      };
      setTerminales((prev) => [nuevo, ...prev]);
      setShowCreateModal(false);
      setFormData({
        nombre: '',
        departamento: '',
        tipo_via: 'Marítimo',
        num_muelles: 2,
        estado: 'Operativo',
        imagen_url: '',
      });
      notificar(`Terminal "${nuevo.nombre}" registrado localmente`);
    }
  };

  // 2. ACTUALIZAR TERMINAL (PUT)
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
      notificar(tr("Terminal eliminado exitosamente"));
    } catch (err: any) {
      setTerminales((prev) => prev.filter((t) => t.id_terminal !== id));
      setShowDetailModal(false);
      setShowEditModal(false);
      notificar(tr("Terminal removido del sistema"));
    }
  };

  // 4. CREAR NUEVO MUELLE PARA EL TERMINAL (CONECTADO DIRECTO A NEON DB)
  const handleCreateMuelle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTerminal || !muelleFormData.nombre.trim()) {
      notificar(tr("Por favor ingrese el nombre del muelle"));
      return;
    }

    try {
      const res = await fetch(ENDPOINTS.MUELLE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_terminal: selectedTerminal.id_terminal,
          nombre: muelleFormData.nombre.trim(),
          tipo_estructura: muelleFormData.tipo,
          eslora: muelleFormData.eslora.includes('m') ? muelleFormData.eslora : `${muelleFormData.eslora} m`,
          calado: muelleFormData.calado.includes('m') ? muelleFormData.calado : `${muelleFormData.calado} m`,
          estado: muelleFormData.estado,
          operaciones: muelleFormData.tipoCarga,
        }),
      });

      const resData = await res.json();
      if (resData.success && resData.data) {
        notificar(`Muelle "${resData.data.nombre}" creado exitosamente en Neon DB`);
        await cargarMuellesDB();
        await cargarTerminales();
      } else {
        notificar(resData.message || 'Error al guardar muelle');
      }
    } catch (err) {
      console.error('Error al persistir muelle en Neon DB:', err);
      notificar(tr("Error de conexión al crear muelle"));
    }

    setExpandedTerminalId(selectedTerminal.id_terminal);
    setShowCreateMuelleModal(false);
  };

  // 5. EDITAR MUELLE EXISTENTE (PUT DIRECTO A NEON DB)
  const handleUpdateMuelle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editMuelleFormData.id || !editMuelleFormData.nombre.trim()) {
      notificar(tr("Nombre del muelle es requerido"));
      return;
    }

    try {
      const res = await fetch(`${ENDPOINTS.MUELLE}/${editMuelleFormData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: editMuelleFormData.nombre.trim(),
          tipo_estructura: editMuelleFormData.tipo || editMuelleFormData.tipo_estructura,
          eslora: editMuelleFormData.eslora,
          calado: editMuelleFormData.calado,
          estado: editMuelleFormData.estado,
          operaciones: editMuelleFormData.tipoCarga || editMuelleFormData.operaciones,
        }),
      });

      const resData = await res.json();
      if (resData.success) {
        notificar(`Muelle "${editMuelleFormData.nombre}" actualizado en Neon DB`);
        await cargarMuellesDB();
        setShowEditMuelleModal(false);
        setShowMuelleDetailsModal(false);
      } else {
        notificar(resData.message || 'Error al actualizar muelle');
      }
    } catch (err) {
      console.error('Error al actualizar muelle en Neon DB:', err);
      notificar(tr("Error al actualizar muelle"));
    }
  };

  // 6. ELIMINAR MUELLE (DELETE DIRECTO DE NEON DB)
  const handleDeleteMuelle = async (muelleId: number, terminalId?: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este muelle de la base de datos Neon?')) {
      return;
    }

    try {
      const res = await fetch(`${ENDPOINTS.MUELLE}/${muelleId}`, {
        method: 'DELETE',
      });
      const resData = await res.json();
      if (resData.success) {
        notificar(tr("Muelle eliminado exitosamente de Neon DB"));
        await cargarMuellesDB();
        await cargarTerminales();
        setShowMuelleDetailsModal(false);
      } else {
        notificar(resData.message || 'Error al eliminar muelle');
      }
    } catch (err) {
      console.error('Error al eliminar muelle en Neon DB:', err);
      notificar(tr("Error al eliminar muelle"));
    }
  };

  const toggleExpanded = (id: number) => {
    setExpandedTerminalId((prev) => (prev === id ? null : id));
  };

  return (
    <IonPage>
      {/* 1. Barra de Título Superior Nativa con Botón Agregar (+) estilo Postman */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Terminales Portuarios', 'Port Terminals')}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="term-header-add-btn"
              onClick={() => setShowCreateModal(true)}
              title={tr("Nuevo Terminal")}
            >
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="term-page-content">
        <div className="term-page-container">

          {/* ESTADO: CARGANDO */}
          {loading && (
            <div className="term-state-box">
              <IonSpinner name="crescent" color="primary" />
              <p>{tr("Sincronizando terminales portuarios con Neon Database...")}</p>
            </div>
          )}

          {/* ESTADO: ERROR */}
          {error && !loading && (
            <div className="term-state-box error">
              <p>{error}</p>
              <button
                type="button"
                className="term-btn-refresh"
                onClick={cargarTerminales}
              >
                {tr("Reintentar Conexión")} </button>
            </div>
          )}

          {/* LISTADO DE TERMINALES EN HERO CARDS */}
          {!loading && !error && (
            <div className="pm-term-grid">
              {terminales.map((terminal) => {
                const fotoCover = getTerminalImage(terminal);
                const isExpanded = expandedTerminalId === terminal.id_terminal;
                const muelles = getMuellesForTerminal(terminal);
                const descripcion = getTerminalDescription(terminal);

                return (
                  <div
                    className={`pm-term-card ${isExpanded ? 'is-expanded' : ''}`}
                    key={terminal.id_terminal}
                    onClick={() => toggleExpanded(terminal.id_terminal)}
                  >
                    {/* FOTO GRANDE PREMIUM CON TODA LA INFORMACIÓN Y DESCRIPCIÓN DENTRO */}
                    <div className="pm-term-hero-cover">
                      <img
                        src={fotoCover}
                        alt={terminal.nombre}
                        className="pm-term-hero-img"
                        loading="lazy"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80';
                        }}
                      />

                      {/* Gradiente Oscuro Dark Glassmorphism para Contraste y Legibilidad Premium */}
                      <div className="pm-term-hero-gradient">
                        <div className="pm-term-hero-bottom-info">
                          <div className="pm-term-loc-row">
                            <IonIcon icon={locationOutline} className="pm-term-loc-pin" />
                            <span>{terminal.departamento} &bull; Perú</span>
                          </div>

                          <h3 className="pm-term-hero-title">{terminal.nombre}</h3>

                          <p className="pm-term-hero-desc">
                            {descripcion}
                          </p>

                          {/* Barra de Acciones y Despliegue de Muelles dentro de la Imagen */}
                          <div className="pm-term-hero-action-bar">
                            <button
                              type="button"
                              className={`pm-term-toggle-muelles-btn ${isExpanded ? 'active' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleExpanded(terminal.id_terminal);
                              }}
                              title={tr("Desplegar todos los muelles de este terminal")}
                            >
                              <IonIcon icon={layersOutline} />
                              <span>
                                {isExpanded
                                  ? 'Ocultar Muelles'
                                  : `Ver ${muelles.length} ${muelles.length === 1 ? 'Muelle' : 'Muelles'}`}
                              </span>
                              <IonIcon
                                icon={isExpanded ? chevronUpOutline : chevronDownOutline}
                                className="pm-toggle-chevron"
                              />
                            </button>

                            <button
                              type="button"
                              className="pm-term-dots-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPopoverState({
                                  show: true,
                                  event: e.nativeEvent,
                                  terminal,
                                });
                              }}
                              title={tr("Opciones del terminal")}
                            >
                              <IonIcon icon={ellipsisVerticalOutline} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* DESPLIEGUE DE TODOS LOS MUELLES AL PRESIONAR EL TERMINAL */}
                    {isExpanded && (
                      <div
                        className="pm-term-muelles-drawer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* Cabecera Limpia con Botón Crear Muelle */}
                        <div className="pm-muelles-drawer-header">
                          <div className="pm-muelles-drawer-title-group">
                            <div className="pm-muelles-icon-wrap">
                              <IonIcon icon={boatOutline} />
                            </div>
                            <h4 className="pm-muelles-drawer-title">
                              {tr("Muelles de")} {terminal.nombre} ({muelles.length})
                            </h4>
                          </div>
                          <button
                            type="button"
                            className="pm-btn-add-muelle-header"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTerminal(terminal);
                              setMuelleFormData({
                                nombre: `Muelle ${muelles.length + 1} - ${terminal.nombre.replace('Terminal Portuario de ', '')}`,
                                eslora: '220 m',
                                calado: '11.0 m',
                                tipo: 'Marginal de Concreto Armado',
                                tipoCarga: 'Contenedores y Minerales',
                                estado: 'Disponible',
                              });
                              setShowCreateMuelleModal(true);
                            }}
                            title={tr("Crear nuevo muelle en Neon DB")}
                          >
                            <IonIcon icon={addOutline} />
                            <span>{tr("Crear Muelle")}</span>
                          </button>
                        </div>

                        {/* Grilla de Muelles traídos de la base de datos Neon */}
                        <div className="pm-muelles-grid">
                          {muelles.length === 0 ? (
                            <div style={{ padding: '24px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem', gridColumn: '1 / -1' }}>
                              {tr("No hay muelles registrados para este terminal en la base de datos.")} </div>
                          ) : (
                            muelles.map((m, idx) => {
                              const fotoMuelle = m.imagen_url || getDockPhoto(idx);
                              const muelleTitle = m.nombre || `Muelle ${idx + 1}`;

                              return (
                                <div
                                  className="pm-muelle-card"
                                  key={m.id || idx}
                                  onClick={() => abrirDetallesMuelle(m, terminal, fotoMuelle)}
                                  title={tr("Toca para ver ficha técnica del muelle")}
                                >
                                  <div className="pm-muelle-left-info">
                                    <img
                                      src={fotoMuelle}
                                      alt={muelleTitle}
                                      className="pm-muelle-thumb"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src =
                                          'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=400&q=80';
                                      }}
                                    />
                                    <div className="pm-muelle-text-col">
                                      <span className="pm-muelle-num-title">{muelleTitle}</span>
                                      <span
                                        className={`pm-muelle-status-pill ${
                                          m.estado === 'Disponible'
                                            ? 'available'
                                            : m.estado === 'En Operación'
                                            ? 'busy'
                                            : 'maintenance'
                                        }`}
                                      >
                                        <span className="pm-status-dot" />
                                        {m.estado || 'Disponible'}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="pm-muelle-actions">
                                    <button
                                      type="button"
                                      className="pm-muelle-dots-btn"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setMuellePopoverState({
                                          show: true,
                                          event: e.nativeEvent,
                                          muelle: m,
                                          terminal,
                                          foto: fotoMuelle,
                                        });
                                      }}
                                      title={tr("Opciones del muelle")}
                                    >
                                      <IonIcon icon={ellipsisVerticalOutline} />
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        <div className="pm-muelles-drawer-footer">
                          <button
                            type="button"
                            className="pm-muelles-collapse-btn"
                            onClick={() => toggleExpanded(terminal.id_terminal)}
                          >
                            <IonIcon icon={chevronUpOutline} />
                            <span>{tr("Plegar Muelles")}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* ========================================================
            POPOVER DE ACCIONES (TRES PUNTOS DEL TERMINAL)
            ======================================================== */}
        <IonPopover
          isOpen={popoverState.show}
          event={popoverState.event}
          onDidDismiss={() => setPopoverState({ show: false, event: undefined, terminal: null })}
          dismissOnSelect={true}
          className="pm-term-popover"
        >
          <div className="pm-popover-content">
            <button
              type="button"
              className="pm-popover-item create-muelle"
              onClick={() => {
                if (popoverState.terminal) {
                  setSelectedTerminal(popoverState.terminal);
                  setMuelleFormData({
                    nombre: `Muelle ${(getMuellesForTerminal(popoverState.terminal).length || 0) + 1} - ${popoverState.terminal.nombre.replace('Terminal Portuario de ', '')}`,
                    eslora: '220 m',
                    calado: '11.0 m',
                    tipo: 'Marginal de Concreto Armado',
                    tipoCarga: 'Contenedores y Minerales',
                    estado: 'Disponible',
                  });
                  setShowCreateMuelleModal(true);
                }
              }}
            >
              <IonIcon icon={addCircleOutline} className="pm-popover-icon text-primary" />
              <span>{tr("Crear Muelle")}</span>
            </button>

            <button
              type="button"
              className="pm-popover-item"
              onClick={() => {
                if (popoverState.terminal) abrirDetalle(popoverState.terminal);
              }}
            >
              <IonIcon icon={eyeOutline} className="pm-popover-icon" />
              <span>{tr("Ver Ficha Técnica")}</span>
            </button>

            <button
              type="button"
              className="pm-popover-item"
              onClick={() => {
                if (popoverState.terminal) abrirEditar(popoverState.terminal);
              }}
            >
              <IonIcon icon={createOutline} className="pm-popover-icon" />
              <span>{tr("Editar Terminal")}</span>
            </button>

            <button
              type="button"
              className="pm-popover-item danger"
              onClick={() => {
                if (popoverState.terminal) handleDeleteTerminal(popoverState.terminal.id_terminal);
              }}
            >
              <IonIcon icon={trashOutline} className="pm-popover-icon" />
              <span>{tr("Eliminar Terminal")}</span>
            </button>
          </div>
        </IonPopover>

        {/* ========================================================
            MODAL 1: DETALLE DE FICHA TÉCNICA (TERMINAL)
            Diseño minimalista idéntico a la ficha técnica de muelles
            ======================================================== */}
        <IonModal
          isOpen={showDetailModal}
          onDidDismiss={() => setShowDetailModal(false)}
          className="pm-term-sheet-modal"
        >
          {selectedTerminal && (
            <div className="pm-min-modal-wrap">
              {/* Header Minimalista: Título, Sede y Botón Cerrar */}
              <div className="pm-min-modal-header">
                <div>
                  <h3 className="pm-min-modal-title">
                    {selectedTerminal.nombre}
                  </h3>
                  <p className="pm-min-modal-sub">
                    {tr("Sede")} {selectedTerminal.departamento} &bull; Vía {selectedTerminal.tipo_via}
                  </p>
                </div>
                <button
                  type="button"
                  className="pm-min-close-btn"
                  onClick={() => setShowDetailModal(false)}
                  title={tr("Cerrar")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* Foto Limpia del Terminal */}
              <div className="pm-min-photo-wrap">
                <img
                  src={getTerminalImage(selectedTerminal)}
                  alt={selectedTerminal.nombre}
                  className="pm-min-photo-img"
                />
              </div>

              {/* Especificaciones Claras y Descansadas a la Vista */}
              <div className="pm-min-specs-list">
                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Estado Operativo")}</span>
                  <span
                    className={`pm-min-status-badge ${
                      selectedTerminal.estado === 'Operativo' || selectedTerminal.estado === 'Activo'
                        ? 'available'
                        : 'busy'
                    }`}
                  >
                    <span className="pm-status-dot" />
                    {selectedTerminal.estado}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Muelles Registrados")}</span>
                  <span className="pm-min-spec-val highlight">
                    {selectedTerminal.num_muelles} {Number(selectedTerminal.num_muelles) === 1 ? tr("Muelle") : 'Muelles'}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Tipo de Vía")}</span>
                  <span className="pm-min-spec-val">
                    {selectedTerminal.tipo_via}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Región Portuaria")}</span>
                  <span className="pm-min-spec-val">
                    {selectedTerminal.departamento}
                  </span>
                </div>

                <div className="pm-min-spec-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
                  <span className="pm-min-spec-label">{tr("Misión y Rol Estratégico")}</span>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#334155', lineHeight: 1.5 }}>
                    {getTerminalDescription(selectedTerminal)}
                  </p>
                </div>
              </div>

              {/* Botones de Acción: Editar, Eliminar y Cerrar */}
              <div className="pm-min-modal-footer" style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="pm-btn-cancel"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  onClick={() => {
                    abrirEditar(selectedTerminal);
                  }}
                >
                  <IonIcon icon={createOutline} />
                  <span>{tr("Editar Terminal")}</span>
                </button>

                <button
                  type="button"
                  className="pm-btn-cancel"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#dc2626', borderColor: '#fca5a5' }}
                  onClick={() => {
                    handleDeleteTerminal(selectedTerminal.id_terminal);
                  }}
                >
                  <IonIcon icon={trashOutline} />
                  <span>{tr("Eliminar")}</span>
                </button>

                <button
                  type="button"
                  className="pm-min-btn-close"
                  style={{ width: 'auto', minWidth: '100px' }}
                  onClick={() => setShowDetailModal(false)}
                >
                  {tr("Cerrar")} </button>
              </div>
            </div>
          )}
        </IonModal>

        {/* ========================================================
            MODAL 2: CREAR NUEVO TERMINAL PORTUARIO
            ======================================================== */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
          className="pm-term-sheet-modal"
        >
          <div className="pm-term-modal-wrap">
            <div className="pm-term-modal-header">
              <div className="pm-term-modal-title-box">
                <div className="pm-modal-icon-badge">
                  <IonIcon icon={addOutline} />
                </div>
                <div>
                  <h3 className="pm-term-modal-title">{tr("Nuevo Terminal Portuario")}</h3>
                  <p className="pm-term-modal-subtitle">
                    {tr("Registrar una nueva sede en la red nacional de ENAPU S.A.")} </p>
                </div>
              </div>
              <button
                type="button"
                className="pm-term-modal-close"
                onClick={() => setShowCreateModal(false)}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateTerminal}>
              <div className="pm-term-modal-body">
                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Nombre Oficial del Terminal")}</label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej. Terminal Portuario de Paita"
                    className="pm-form-input"
                    required
                  />
                </div>

                <div className="pm-form-row">
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Departamento / Región")}</label>
                    <input
                      type="text"
                      value={formData.departamento}
                      onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
                      placeholder="Ej. Piura"
                      className="pm-form-input"
                      required
                    />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Tipo de Vía de Navegación")}</label>
                    <select
                      value={formData.tipo_via}
                      onChange={(e) => setFormData({ ...formData, tipo_via: e.target.value })}
                      className="pm-form-select"
                    >
                      <option value="Marítimo">{tr("Marítimo")}</option>
                      <option value="Fluvial">{tr("Fluvial")}</option>
                      <option value="Lacustre">{tr("Lacustre")}</option>
                    </select>
                  </div>
                </div>

                <div className="pm-form-row">
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Número de Muelles Inicial")}</label>
                    <input
                      type="number"
                      value={formData.num_muelles}
                      onChange={(e) =>
                        setFormData({ ...formData, num_muelles: Number(e.target.value) || 1 })
                      }
                      min="1"
                      className="pm-form-input"
                      required
                    />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Estado Operativo")}</label>
                    <select
                      value={formData.estado}
                      onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                      className="pm-form-select"
                    >
                      <option value="Operativo">{tr("Operativo")}</option>
                      <option value="Activo">{tr("Activo")}</option>
                      <option value="En Mantenimiento">{tr("En Mantenimiento")}</option>
                    </select>
                  </div>
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("URL de Imagen del Terminal (Opcional)")}</label>
                  <div className="pm-input-icon-wrap">
                    <IonIcon icon={imageOutline} className="pm-input-left-icon" />
                    <input
                      type="url"
                      value={formData.imagen_url}
                      onChange={(e) => setFormData({ ...formData, imagen_url: e.target.value })}
                      placeholder="https://ejemplo.com/foto-puerto.jpg"
                      className="pm-form-input with-icon"
                    />
                  </div>
                </div>
              </div>

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-btn-cancel"
                  onClick={() => setShowCreateModal(false)}
                >
                  {tr("Cancelar")} </button>
                <button type="submit" className="pm-btn-submit">
                  <IonIcon icon={saveOutline} />
                  <span>{tr("Guardar Terminal")}</span>
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* ========================================================
            MODAL 3: EDITAR TERMINAL PORTUARIO EXISTENTE
            ======================================================== */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
          className="pm-term-sheet-modal"
        >
          <div className="pm-term-modal-wrap">
            <div className="pm-term-modal-header">
              <div className="pm-term-modal-title-box">
                <div className="pm-modal-icon-badge">
                  <IonIcon icon={createOutline} />
                </div>
                <div>
                  <h3 className="pm-term-modal-title">{tr("Editar Terminal Portuario")}</h3>
                  <p className="pm-term-modal-subtitle">
                    {tr("Actualizar información estratégica de la sede")} </p>
                </div>
              </div>
              <button
                type="button"
                className="pm-term-modal-close"
                onClick={() => setShowEditModal(false)}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleUpdateTerminal}>
              <div className="pm-term-modal-body">
                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Nombre Oficial del Terminal")}</label>
                  <input
                    type="text"
                    value={editFormData.nombre}
                    onChange={(e) => setEditFormData({ ...editFormData, nombre: e.target.value })}
                    className="pm-form-input"
                    required
                  />
                </div>

                <div className="pm-form-row">
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Departamento / Región")}</label>
                    <input
                      type="text"
                      value={editFormData.departamento}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, departamento: e.target.value })
                      }
                      className="pm-form-input"
                      required
                    />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Tipo de Vía")}</label>
                    <select
                      value={editFormData.tipo_via}
                      onChange={(e) => setEditFormData({ ...editFormData, tipo_via: e.target.value })}
                      className="pm-form-select"
                    >
                      <option value="Marítimo">{tr("Marítimo")}</option>
                      <option value="Fluvial">{tr("Fluvial")}</option>
                      <option value="Lacustre">{tr("Lacustre")}</option>
                    </select>
                  </div>
                </div>

                <div className="pm-form-row">
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Número de Muelles")}</label>
                    <input
                      type="number"
                      value={editFormData.num_muelles}
                      onChange={(e) =>
                        setEditFormData({
                          ...editFormData,
                          num_muelles: Number(e.target.value) || 1,
                        })
                      }
                      min="1"
                      className="pm-form-input"
                      required
                    />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Estado Operativo")}</label>
                    <select
                      value={editFormData.estado}
                      onChange={(e) => setEditFormData({ ...editFormData, estado: e.target.value })}
                      className="pm-form-select"
                    >
                      <option value="Operativo">{tr("Operativo")}</option>
                      <option value="Activo">{tr("Activo")}</option>
                      <option value="En Mantenimiento">{tr("En Mantenimiento")}</option>
                    </select>
                  </div>
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("URL de Imagen del Terminal")}</label>
                  <div className="pm-input-icon-wrap">
                    <IonIcon icon={imageOutline} className="pm-input-left-icon" />
                    <input
                      type="url"
                      value={editFormData.imagen_url || ''}
                      onChange={(e) =>
                        setEditFormData({ ...editFormData, imagen_url: e.target.value })
                      }
                      placeholder="https://ejemplo.com/foto-puerto.jpg"
                      className="pm-form-input with-icon"
                    />
                  </div>
                </div>
              </div>

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-btn-cancel"
                  onClick={() => setShowEditModal(false)}
                >
                  {tr("Cancelar")} </button>
                <button type="submit" className="pm-btn-submit">
                  <IonIcon icon={saveOutline} />
                  <span>{tr("Guardar Cambios")}</span>
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* ========================================================
            MODAL 4: CREAR NUEVO MUELLE PARA EL TERMINAL
            ======================================================== */}
        <IonModal
          isOpen={showCreateMuelleModal}
          onDidDismiss={() => setShowCreateMuelleModal(false)}
          className="pm-term-sheet-modal"
        >
          <div className="pm-term-modal-wrap">
            <div className="pm-term-modal-header">
              <div className="pm-term-modal-title-box">
                <div className="pm-modal-icon-badge">
                  <IonIcon icon={boatOutline} />
                </div>
                <div>
                  <h3 className="pm-term-modal-title">{tr("Crear Nuevo Muelle")}</h3>
                  <p className="pm-term-modal-subtitle">
                    {selectedTerminal?.nombre} &bull; Vía {selectedTerminal?.tipo_via}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="pm-term-modal-close"
                onClick={() => setShowCreateMuelleModal(false)}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateMuelle}>
              <div className="pm-term-modal-body">
                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Nombre / Denominación del Muelle")}</label>
                  <input
                    type="text"
                    value={muelleFormData.nombre}
                    onChange={(e) => setMuelleFormData({ ...muelleFormData, nombre: e.target.value })}
                    placeholder="Ej. Muelle 3 - Atraque Operativo"
                    className="pm-form-input"
                    required
                  />
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Tipo de Estructura")}</label>
                  <select
                    value={muelleFormData.tipo}
                    onChange={(e) => setMuelleFormData({ ...muelleFormData, tipo: e.target.value })}
                    className="pm-form-select"
                  >
                    <option value="Marginal de Concreto Armado">{tr("Marginal de Concreto Armado")}</option>
                    <option value="Espigón de Atraque Directo">{tr("Espigón de Atraque Directo")}</option>
                    <option value="Flotante de Acero Estructural">{tr("Flotante de Acero Estructural")}</option>
                    <option value="Pantalán Fijo con Rampa">{tr("Pantalán Fijo con Rampa")}</option>
                    <option value="Duque de Alba / Plataforma">{tr("Duque de Alba / Plataforma")}</option>
                  </select>
                </div>

                <div className="pm-form-row">
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Eslora Máxima (Longitud)")}</label>
                    <input
                      type="text"
                      value={muelleFormData.eslora}
                      onChange={(e) => setMuelleFormData({ ...muelleFormData, eslora: e.target.value })}
                      placeholder="Ej. 220 m"
                      className="pm-form-input"
                      required
                    />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Calado Operativo (Profundidad)")}</label>
                    <input
                      type="text"
                      value={muelleFormData.calado}
                      onChange={(e) => setMuelleFormData({ ...muelleFormData, calado: e.target.value })}
                      placeholder="Ej. 11.0 m"
                      className="pm-form-input"
                      required
                    />
                  </div>
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Estado Operativo")}</label>
                  <select
                    value={muelleFormData.estado}
                    onChange={(e) => setMuelleFormData({ ...muelleFormData, estado: e.target.value })}
                    className="pm-form-select"
                  >
                    <option value="Disponible">{tr("Disponible")}</option>
                    <option value="En Operación">{tr("En Operación")}</option>
                    <option value="Mantenimiento">{tr("Mantenimiento")}</option>
                  </select>
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Operaciones / Carga Autorizada")}</label>
                  <input
                    type="text"
                    value={muelleFormData.tipoCarga}
                    onChange={(e) => setMuelleFormData({ ...muelleFormData, tipoCarga: e.target.value })}
                    placeholder="Ej. Contenedores y Minerales"
                    className="pm-form-input"
                    required
                  />
                </div>
              </div>

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-btn-cancel"
                  onClick={() => setShowCreateMuelleModal(false)}
                >
                  {tr("Cancelar")} </button>
                <button type="submit" className="pm-btn-submit">
                  <IonIcon icon={saveOutline} />
                  <span>{tr("Guardar Muelle")}</span>
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* ========================================================
            MODAL 5: FICHA TÉCNICA DEL MUELLE (MINIMALISTA POSTMAN AZUL)
            ======================================================== */}
        <IonModal
          isOpen={showMuelleDetailsModal}
          onDidDismiss={() => setShowMuelleDetailsModal(false)}
          className="pm-term-sheet-modal"
        >
          {selectedMuelleForDetails && (
            <div className="pm-min-modal-wrap">
              {/* Header Minimalista: Título, Sede y Botón Cerrar */}
              <div className="pm-min-modal-header">
                <div>
                  <h3 className="pm-min-modal-title">
                    {selectedMuelleForDetails.muelle.nombre}
                  </h3>
                  <p className="pm-min-modal-sub">
                    {selectedMuelleForDetails.terminal.nombre} &bull; Sede {selectedMuelleForDetails.terminal.departamento}
                  </p>
                </div>
                <button
                  type="button"
                  className="pm-min-close-btn"
                  onClick={() => setShowMuelleDetailsModal(false)}
                  title={tr("Cerrar")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* Foto Limpia del Muelle */}
              <div className="pm-min-photo-wrap">
                <img
                  src={selectedMuelleForDetails.foto}
                  alt={selectedMuelleForDetails.muelle.nombre}
                  className="pm-min-photo-img"
                />
              </div>

              {/* Especificaciones Claras y Descansadas a la Vista */}
              <div className="pm-min-specs-list">
                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Estado Operativo")}</span>
                  <span
                    className={`pm-min-status-badge ${
                      selectedMuelleForDetails.muelle.estado === 'Disponible'
                        ? 'available'
                        : 'busy'
                    }`}
                  >
                    <span className="pm-status-dot" />
                    {selectedMuelleForDetails.muelle.estado || 'Disponible'}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Eslora Máxima")}</span>
                  <span className="pm-min-spec-val highlight">
                    {selectedMuelleForDetails.muelle.eslora || '200 m'}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Calado Operativo")}</span>
                  <span className="pm-min-spec-val highlight">
                    {selectedMuelleForDetails.muelle.calado || '10.0 m'}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Tipo de Estructura")}</span>
                  <span className="pm-min-spec-val">
                    {selectedMuelleForDetails.muelle.tipo || 'Marginal de Concreto Armado'}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Operaciones y Carga")}</span>
                  <span className="pm-min-spec-val">
                    {selectedMuelleForDetails.muelle.tipoCarga || 'Carga General, Graneles y Contenedores'}
                  </span>
                </div>
              </div>

              {/* Botones de Acción: Editar, Eliminar y Cerrar */}
              <div className="pm-min-modal-footer" style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="pm-btn-cancel"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                  onClick={() => {
                    if (selectedMuelleForDetails) {
                      abrirEditarMuelle(selectedMuelleForDetails.muelle, selectedMuelleForDetails.terminal);
                    }
                  }}
                >
                  <IonIcon icon={createOutline} />
                  <span>{tr("Editar")}</span>
                </button>

                <button
                  type="button"
                  className="pm-btn-cancel"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#dc2626', borderColor: '#fca5a5' }}
                  onClick={() => {
                    if (selectedMuelleForDetails) {
                      handleDeleteMuelle(selectedMuelleForDetails.muelle.id, selectedMuelleForDetails.terminal.id_terminal);
                    }
                  }}
                >
                  <IonIcon icon={trashOutline} />
                  <span>{tr("Eliminar")}</span>
                </button>

                <button
                  type="button"
                  className="pm-min-btn-close"
                  onClick={() => setShowMuelleDetailsModal(false)}
                >
                  {tr("Cerrar")} </button>
              </div>
            </div>
          )}
        </IonModal>

        {/* ========================================================
            MODAL 6: EDITAR MUELLE (PUT A NEON POSTGRESQL)
            ======================================================== */}
        <IonModal
          isOpen={showEditMuelleModal}
          onDidDismiss={() => setShowEditMuelleModal(false)}
          className="pm-term-sheet-modal"
        >
          <div className="pm-modal-content">
            <div className="pm-modal-header">
              <div className="pm-modal-title-group">
                <IonIcon icon={createOutline} className="pm-modal-header-icon" />
                <div>
                  <h3 className="pm-modal-title">{tr("Editar Muelle Portuario")}</h3>
                  <p className="pm-modal-subtitle">{tr("Actualizar especificaciones técnicas en Neon PostgreSQL")}</p>
                </div>
              </div>
              <button
                type="button"
                className="pm-modal-close-btn"
                onClick={() => setShowEditMuelleModal(false)}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            <form onSubmit={handleUpdateMuelle} className="pm-modal-form">
              <div className="pm-form-body">
                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Nombre del Muelle")}</label>
                  <input
                    type="text"
                    value={editMuelleFormData.nombre}
                    onChange={(e) => setEditMuelleFormData({ ...editMuelleFormData, nombre: e.target.value })}
                    className="pm-form-input"
                    required
                  />
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Tipo de Estructura")}</label>
                  <select
                    value={editMuelleFormData.tipo || editMuelleFormData.tipo_estructura}
                    onChange={(e) => setEditMuelleFormData({ ...editMuelleFormData, tipo: e.target.value, tipo_estructura: e.target.value })}
                    className="pm-form-select"
                  >
                    <option value="Marginal de Concreto Armado">{tr("Marginal de Concreto Armado")}</option>
                    <option value="Espigón de Atraque Directo">{tr("Espigón de Atraque Directo")}</option>
                    <option value="Flotante de Acero Estructural">{tr("Flotante de Acero Estructural")}</option>
                    <option value="Pantalán Fijo con Rampa">{tr("Pantalán Fijo con Rampa")}</option>
                    <option value="Plataforma Fija de Pilotes">{tr("Plataforma Fija de Pilotes")}</option>
                  </select>
                </div>

                <div className="pm-form-grid-2">
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Eslora Máxima")}</label>
                    <input
                      type="text"
                      value={editMuelleFormData.eslora}
                      onChange={(e) => setEditMuelleFormData({ ...editMuelleFormData, eslora: e.target.value })}
                      className="pm-form-input"
                      required
                    />
                  </div>
                  <div className="pm-form-group">
                    <label className="pm-form-label">{tr("Calado Operativo")}</label>
                    <input
                      type="text"
                      value={editMuelleFormData.calado}
                      onChange={(e) => setEditMuelleFormData({ ...editMuelleFormData, calado: e.target.value })}
                      className="pm-form-input"
                      required
                    />
                  </div>
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Estado Operativo")}</label>
                  <select
                    value={editMuelleFormData.estado}
                    onChange={(e) => setEditMuelleFormData({ ...editMuelleFormData, estado: e.target.value })}
                    className="pm-form-select"
                  >
                    <option value="Disponible">{tr("Disponible")}</option>
                    <option value="En Operación">{tr("En Operación")}</option>
                    <option value="Mantenimiento">{tr("Mantenimiento")}</option>
                  </select>
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Operaciones y Carga Autorizada")}</label>
                  <input
                    type="text"
                    value={editMuelleFormData.tipoCarga || editMuelleFormData.operaciones}
                    onChange={(e) => setEditMuelleFormData({ ...editMuelleFormData, tipoCarga: e.target.value, operaciones: e.target.value })}
                    className="pm-form-input"
                    required
                  />
                </div>
              </div>

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-btn-cancel"
                  onClick={() => setShowEditMuelleModal(false)}
                >
                  {tr("Cancelar")} </button>
                <button type="submit" className="pm-btn-submit">
                  <IonIcon icon={saveOutline} />
                  <span>{tr("Guardar Cambios")}</span>
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* ========================================================
            POPOVER DE ACCIONES DE CADA MUELLE (TRES PUNTOS)
            ======================================================== */}
        <IonPopover
          isOpen={muellePopoverState.show}
          event={muellePopoverState.event}
          onDidDismiss={() => setMuellePopoverState({ show: false, event: undefined, muelle: null, terminal: null, foto: '' })}
          dismissOnSelect={true}
          className="pm-term-popover"
        >
          <div className="pm-popover-content">
            <button
              type="button"
              className="pm-popover-item"
              onClick={() => {
                if (muellePopoverState.muelle && muellePopoverState.terminal) {
                  abrirDetallesMuelle(muellePopoverState.muelle, muellePopoverState.terminal, muellePopoverState.foto);
                }
              }}
            >
              <IonIcon icon={eyeOutline} className="pm-popover-icon text-primary" />
              <span>{tr("Ver Ficha Técnica")}</span>
            </button>

            <button
              type="button"
              className="pm-popover-item"
              onClick={() => {
                if (muellePopoverState.muelle && muellePopoverState.terminal) {
                  abrirEditarMuelle(muellePopoverState.muelle, muellePopoverState.terminal);
                }
              }}
            >
              <IonIcon icon={createOutline} className="pm-popover-icon" />
              <span>{tr("Editar Muelle")}</span>
            </button>

            <button
              type="button"
              className="pm-popover-item danger"
              onClick={() => {
                if (muellePopoverState.muelle) {
                  handleDeleteMuelle(muellePopoverState.muelle.id, muellePopoverState.terminal?.id_terminal);
                }
              }}
            >
              <IonIcon icon={trashOutline} className="pm-popover-icon text-danger" />
              <span>{tr("Eliminar Muelle")}</span>
            </button>
          </div>
        </IonPopover>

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
