import React, { useState, useEffect, useRef } from 'react';
import jsQR from 'jsqr';
import QRCode from 'qrcode';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonSearchbar,
  IonButton,
  IonIcon,
  IonModal,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonPopover,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  cameraOutline,
  imageOutline,
  cloudUploadOutline,
  qrCodeOutline,
  scanOutline,
  flashOutline,
  boatOutline,
  shieldCheckmarkOutline,
  closeCircleOutline,
  timeOutline,
  alertCircleOutline,
  chevronForwardOutline,
  ellipsisVerticalOutline,
  flagOutline,
  calendarOutline,
  speedometerOutline,
  cubeOutline,
  businessOutline,
  eyeOutline,
  chevronUpOutline,
  chevronDownOutline,
  shareSocialOutline,
  copyOutline,
  downloadOutline,
  navigateOutline,
  mapOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useFleet } from '../context/FleetContext';
import './Clientes.css';

export interface NaveEmpresa {
  id_nave: number;
  id_cliente: number;
  nombre_nave: string;
  matricula: string;
  tipo_nave: string;
  bandera: string;
  trb: string;
  estado_validacion: 'Validada' | 'Pendiente' | 'Rechazada';
  fecha_llegada: string;
  validado_por?: string;
  observaciones?: string;
  foto_url?: string;
}

export interface ClienteDemo {
  id: number;
  ruc: string;
  razon_social: string;
  pais: string;
  tipo: string;
  estado: string;
  foto_url?: string;
}

export interface RutaEscalaItem {
  id_ruta: number;
  id_cliente: number;
  id_nave: number | null;
  nombre_nave?: string;
  matricula?: string;
  tipo_nave?: string;
  bandera?: string;
  cliente_nombre?: string;
  orden_escala: number;
  puerto_nombre: string;
  pais: string;
  codigo_puerto?: string;
  estado_escala: string;
  fecha_arribo?: string;
  fecha_zarpe?: string | null;
  dias_travesia: number;
  distancia_nm: number;
  actividad?: string;
}

// Catálogo de Naves vinculadas a empresas (1 Empresa tiene Muchas Naves)
const DEFAULT_NAVES_EMPRESA: NaveEmpresa[] = [
  {
    id_nave: 1,
    id_cliente: 1,
    nombre_nave: 'CSAV TOCONAO',
    matricula: 'IMO 9529243',
    tipo_nave: 'Granelero',
    bandera: 'Liberia',
    trb: '82,500 TRB',
    estado_validacion: 'Validada',
    fecha_llegada: '2026-11-18 08:30',
    validado_por: 'Administrador ENAPU',
    observaciones: 'Documentación de atraque y seguridad aprobada',
  },
  {
    id_nave: 2,
    id_cliente: 1,
    nombre_nave: 'CSAV TRAIGUEN',
    matricula: 'IMO 9627916',
    tipo_nave: 'Portacontenedores',
    bandera: 'Liberia',
    trb: '94,000 TRB',
    estado_validacion: 'Pendiente',
    fecha_llegada: '2026-11-20 14:00',
    observaciones: 'Inspección de manifiesto pendiente al arribar',
  },
  {
    id_nave: 3,
    id_cliente: 2,
    nombre_nave: 'MAERSK DANUBE',
    matricula: 'IMO 9632064',
    tipo_nave: 'Portacontenedores',
    bandera: 'Dinamarca',
    trb: '95,000 TRB',
    estado_validacion: 'Validada',
    fecha_llegada: '2026-11-17 11:00',
    validado_por: 'Jefe de Terminal',
    observaciones: 'Calado y eslora aptos para Muelle 1',
  },
  {
    id_nave: 4,
    id_cliente: 2,
    nombre_nave: 'MAERSK MC-KINNEY MOLLER',
    matricula: 'IMO 9619907',
    tipo_nave: 'Portacontenedores',
    bandera: 'Dinamarca',
    trb: '165,000 TRB',
    estado_validacion: 'Pendiente',
    fecha_llegada: '2026-11-22 06:00',
    observaciones: 'Por validar certificados de lastre y sanidad',
  },
  {
    id_nave: 5,
    id_cliente: 3,
    nombre_nave: 'MSC KATIE',
    matricula: 'IMO 9235282',
    tipo_nave: 'Portacontenedores',
    bandera: 'Panamá',
    trb: '110,000 TRB',
    estado_validacion: 'Validada',
    fecha_llegada: '2026-11-16 19:45',
    validado_por: 'Supervisor de Operaciones',
    observaciones: 'Verificación de IMO y carga peligrosa conforme',
  },
  {
    id_nave: 6,
    id_cliente: 3,
    nombre_nave: 'MSC GULSUN',
    matricula: 'IMO 9839430',
    tipo_nave: 'Portacontenedores',
    bandera: 'Panamá',
    trb: '210,000 TRB',
    estado_validacion: 'Pendiente',
    fecha_llegada: '2026-11-24 16:30',
    observaciones: 'Arribo programado; pendiente de validación por autoridad portuaria',
  },
  {
    id_nave: 7,
    id_cliente: 4,
    nombre_nave: 'CHINALCO CARRIER I',
    matricula: 'IMO 9741028',
    tipo_nave: 'Granelero Minero',
    bandera: 'Hong Kong',
    trb: '76,000 TRB',
    estado_validacion: 'Validada',
    fecha_llegada: '2026-11-18 10:15',
    validado_por: 'Administrador ENAPU',
    observaciones: 'Embarque de concentrado de cobre autorizado',
  },
  {
    id_nave: 8,
    id_cliente: 5,
    nombre_nave: 'SOUTHERN PROSPERITY',
    matricula: 'IMO 9382011',
    tipo_nave: 'Granelero Mineral',
    bandera: 'Perú',
    trb: '64,000 TRB',
    estado_validacion: 'Validada',
    fecha_llegada: '2026-11-19 12:00',
    validado_por: 'Jefe de Terminal Ilo',
    observaciones: 'Muelle de minerales listo',
  },
  {
    id_nave: 9,
    id_cliente: 5,
    nombre_nave: 'PACIFIC COPPER V',
    matricula: 'IMO 9124089',
    tipo_nave: 'Granelero',
    bandera: 'Panamá',
    trb: '45,000 TRB',
    estado_validacion: 'Rechazada',
    fecha_llegada: '2026-11-15 09:00',
    validado_por: 'Supervisor Portuario',
    observaciones: 'Certificado de calado y fumigación vencido. Requiere subsanación.',
  },
];

// Logotipos y fotografías corporativas marítimas/logísticas predeterminadas
const DEFAULT_CLIENT_LOGOS = [
  'https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=250&auto=format&fit=crop&q=80', // Maersk Blue / Portacontenedores
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=250&auto=format&fit=crop&q=80', // Mediterranean / Buque en alta mar
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=250&auto=format&fit=crop&q=80', // Centro logístico y corporativo
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=250&auto=format&fit=crop&q=80', // Minería y granel
  'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=250&auto=format&fit=crop&q=80', // Almacén y fletes internacionales
];

// Fotografías realistas para naves de la flota (Estilo Muelles)
const DEFAULT_SHIP_PHOTOS = [
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=400&q=80',
];

const Clientes: React.FC = () => {
  const { t, tr } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('todos');

  // Modales
  const [selectedCliente, setSelectedCliente] = useState<ClienteDemo | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showQRModal, setShowQRModal] = useState<boolean>(false);

  // Modal de Ruta Marítima e Historial de Puertos por Nave / Flota
  const [showRutaModal, setShowRutaModal] = useState<boolean>(false);
  const [rutaCliente, setRutaCliente] = useState<ClienteDemo | null>(null);
  const [rutaNave, setRutaNave] = useState<NaveEmpresa | null>(null);
  const [rutaItems, setRutaItems] = useState<RutaEscalaItem[]>([]);
  const [loadingRuta, setLoadingRuta] = useState<boolean>(false);
  const [showAddEscalaForm, setShowAddEscalaForm] = useState<boolean>(false);
  const [savingEscala, setSavingEscala] = useState<boolean>(false);
  const [escalaForm, setEscalaForm] = useState({
    puerto_nombre: '',
    pais: '',
    codigo_puerto: '',
    fecha_arribo: '',
    fecha_zarpe: '',
    dias_travesia: '3',
    distancia_nm: '650',
    estado_escala: 'Escala Completada',
    actividad: '',
  });

  // Estados para Escáner de Cámara QR en Pantalla Completa
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [hasTorch, setHasTorch] = useState<boolean>(false);

  // Resultado del escaneo de cliente y su respectiva naviera
  const [scannedResult, setScannedResult] = useState<{
    cliente: ClienteDemo;
    naveSeleccionada?: NaveEmpresa | null;
    naves: NaveEmpresa[];
    rawCode: string;
    matchedBy?: 'ruc' | 'matricula' | 'ambos' | 'id' | 'nombre';
    matchedRuc?: string;
    matchedMatricula?: string;
  } | null>(null);
  const [showScannedResultModal, setShowScannedResultModal] = useState<boolean>(false);

  // Estado para Compartir Código QR de Nave y Empresa
  const [showShareQRModal, setShowShareQRModal] = useState<boolean>(false);
  const [shareQRData, setShareQRData] = useState<{
    nave: NaveEmpresa;
    empresa: ClienteDemo;
    qrImageUrl: string;
    payloadText: string;
  } | null>(null);

  // Lista de Clientes inicial enriquecida con fotos de muestra
  const [clientes, setClientes] = useState<ClienteDemo[]>([
    {
      id: 1,
      ruc: '20100047218',
      razon_social: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.',
      pais: 'Perú',
      tipo: 'Línea Naviera',
      estado: 'Activo',
      foto_url: DEFAULT_CLIENT_LOGOS[0],
    },
    {
      id: 2,
      ruc: '20512836201',
      razon_social: 'MAERSK PERU S.A.',
      pais: 'Dinamarca',
      tipo: 'Línea Naviera',
      estado: 'Activo',
      foto_url: DEFAULT_CLIENT_LOGOS[1],
    },
    {
      id: 3,
      ruc: '20254053891',
      razon_social: 'MEDITERRANEAN SHIPPING COMPANY DEL PERU S.A.C.',
      pais: 'Suiza',
      tipo: 'Línea Naviera',
      estado: 'Activo',
      foto_url: DEFAULT_CLIENT_LOGOS[2],
    },
    {
      id: 4,
      ruc: '20305849204',
      razon_social: 'MINERA CHINALCO PERU S.A.',
      pais: 'Perú',
      tipo: 'Cliente Exportador',
      estado: 'Activo',
      foto_url: DEFAULT_CLIENT_LOGOS[3],
    },
    {
      id: 5,
      ruc: '20504938201',
      razon_social: 'SOUTHERN PERU COPPER CORPORATION',
      pais: 'Perú',
      tipo: 'Cliente Minero',
      estado: 'Activo',
      foto_url: DEFAULT_CLIENT_LOGOS[4],
    },
  ]);

  // Formulario Crear
  const [formData, setFormData] = useState({
    ruc: '',
    razon_social: '',
    pais: 'Perú',
    tipo: 'Línea Naviera',
    estado: 'Activo',
    foto_url: DEFAULT_CLIENT_LOGOS[0],
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<ClienteDemo>({
    id: 0,
    ruc: '',
    razon_social: '',
    pais: 'Perú',
    tipo: 'Línea Naviera',
    estado: 'Activo',
    foto_url: '',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const { user } = useAuth();
  const { naves: fleetNaves, refreshFleetsFromDB } = useFleet();

  // Estados de Flota y Naves de Empresas (1 Empresa tiene Muchas Naves)
  const [naves, setNaves] = useState<NaveEmpresa[]>(DEFAULT_NAVES_EMPRESA);

  const [showFlotaModal, setShowFlotaModal] = useState<boolean>(false);
  const [showCreateNaveModal, setShowCreateNaveModal] = useState<boolean>(false);
  const [empresaForFlota, setEmpresaForFlota] = useState<ClienteDemo | null>(null);
  const [filterValidacion, setFilterValidacion] = useState<'todas' | 'Validada' | 'Pendiente' | 'Rechazada'>('todas');

  // Formulario para Registrar Nueva Nave
  const [naveFormData, setNaveFormData] = useState({
    nombre_nave: '',
    matricula: '',
    tipo_nave: 'Portacontenedores',
    bandera: 'Panamá',
    trb: '55,000 TRB',
    fecha_llegada: new Date().toISOString().slice(0, 16).replace('T', ' '),
    observaciones: '',
  });

  // Popover de tres puntos para opciones de empresa
  const [showClientPopover, setShowClientPopover] = useState<boolean>(false);
  const [popoverClient, setPopoverClient] = useState<ClienteDemo | null>(null);
  const [popoverEvent, setPopoverEvent] = useState<any>(null);

  // Popover de tres puntos para naves (Idéntico al de Muelles)
  const [navePopoverState, setNavePopoverState] = useState<{
    show: boolean;
    event?: any;
    nave: NaveEmpresa | null;
    empresa: ClienteDemo | null;
    foto: string;
  }>({
    show: false,
    nave: null,
    empresa: null,
    foto: '',
  });

  // Modal de Ficha Técnica de Nave (Idéntico a Ficha de Muelles)
  const [selectedNaveForDetails, setSelectedNaveForDetails] = useState<{
    nave: NaveEmpresa;
    empresa: ClienteDemo;
    foto: string;
  } | null>(null);
  const [showNaveDetailsModal, setShowNaveDetailsModal] = useState<boolean>(false);
  const [detailsNaveQR, setDetailsNaveQR] = useState<string>('');

  const generarQRDeNave = async (nave: NaveEmpresa, empresa: ClienteDemo) => {
    try {
      const payload = JSON.stringify({
        ruc: empresa.ruc,
        matricula: nave.matricula,
        id_cliente: empresa.id,
        razon_social: empresa.razon_social,
        id_nave: nave.id_nave,
        nombre_nave: nave.nombre_nave,
        tipo_nave: nave.tipo_nave,
        estado: nave.estado_validacion,
      });
      const url = await QRCode.toDataURL(payload, {
        width: 280,
        margin: 1,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      });
      setDetailsNaveQR(url);
    } catch (e) {
      console.error('Error generando QR de ficha técnica:', e);
    }
  };

  const abrirDetallesNave = (nave: NaveEmpresa, empresa: ClienteDemo, foto: string) => {
    setSelectedNaveForDetails({ nave, empresa, foto });
    setShowNaveDetailsModal(true);
    generarQRDeNave(nave, empresa);
  };

  const handleToggleValidation = (checked: boolean) => {
    if (!selectedNaveForDetails) return;
    const nuevoEstado = checked ? 'Validada' : 'Pendiente';
    validarNave(selectedNaveForDetails.nave.id_nave, nuevoEstado);
    const updatedNave = { ...selectedNaveForDetails.nave, estado_validacion: nuevoEstado as 'Validada' | 'Pendiente' };
    setSelectedNaveForDetails({
      ...selectedNaveForDetails,
      nave: updatedNave,
    });
    generarQRDeNave(updatedNave, selectedNaveForDetails.empresa);
  };

  // Estado para expandir las naves directamente debajo de la empresa
  const [expandedClienteId, setExpandedClienteId] = useState<number | null>(null);

  // Nave seleccionada en la ficha comercial y detección de nave no registrada
  const [highlightedNaveId, setHighlightedNaveId] = useState<number | null>(null);
  const [unregisteredNaveInfo, setUnregisteredNaveInfo] = useState<{
    matricula: string;
    nombre_nave?: string;
  } | null>(null);

  const toggleFlotaExpand = (id: number) => {
    setExpandedClienteId((prev) => (prev === id ? null : id));
  };

  // Helper para consultar naves de una empresa (1 empresa -> N naves)
  const getNavesByCliente = (id_cliente: number): NaveEmpresa[] => {
    return naves.filter((n) => n.id_cliente === id_cliente);
  };

  const abrirFlotaEmpresa = (c: ClienteDemo) => {
    setEmpresaForFlota(c);
    setFilterValidacion('todas');
    setShowFlotaModal(true);
  };

  const abrirCrearNave = (c: ClienteDemo, prefill?: { matricula?: string; nombre_nave?: string }) => {
    setEmpresaForFlota(c);
    setNaveFormData({
      nombre_nave: prefill?.nombre_nave || '',
      matricula: prefill?.matricula || '',
      tipo_nave: 'Portacontenedores',
      bandera: 'Panamá',
      trb: '55,000 TRB',
      fecha_llegada: new Date().toISOString().slice(0, 16).replace('T', ' '),
      observaciones: prefill?.matricula ? `Detectada por escáner con matrícula ${prefill.matricula}` : '',
    });
    setShowCreateNaveModal(true);
  };

  const handleCreateNave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empresaForFlota) return;
    if (!naveFormData.nombre_nave.trim() || !naveFormData.matricula.trim()) {
      notificar(tr("Por favor ingrese el nombre del buque y su matrícula/IMO"));
      return;
    }

    let realNaveId = Date.now() % 100000;
    try {
      const resp = await fetch(ENDPOINTS.NAVE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_cliente: empresaForFlota.id,
          nombre_nave: naveFormData.nombre_nave.toUpperCase().trim(),
          matricula: naveFormData.matricula.toUpperCase().trim(),
          tipo_nave: naveFormData.tipo_nave,
          trb: parseInt(String(naveFormData.trb).replace(/[^0-9]/g, ''), 10) || 50000,
          bandera: naveFormData.bandera,
          estado_validacion: 'Pendiente',
          fecha_llegada: naveFormData.fecha_llegada,
          observaciones: naveFormData.observaciones || 'Arribo programado; pendiente de inspección y validación',
        }),
      }).then((r) => r.json());
      if (resp?.success && resp.data?.id_nave) {
        realNaveId = Number(resp.data.id_nave);
      }
      void refreshFleetsFromDB();
    } catch (e) {}

    const nuevaNave: NaveEmpresa = {
      id_nave: realNaveId,
      id_cliente: empresaForFlota.id,
      nombre_nave: naveFormData.nombre_nave.toUpperCase().trim(),
      matricula: naveFormData.matricula.toUpperCase().trim(),
      tipo_nave: naveFormData.tipo_nave,
      bandera: naveFormData.bandera,
      trb: naveFormData.trb,
      estado_validacion: 'Pendiente', // Toda nueva nave entra como PENDIENTE
      fecha_llegada: naveFormData.fecha_llegada,
      observaciones: naveFormData.observaciones || 'Arribo programado; pendiente de inspección y validación',
    };

    const updated = [nuevaNave, ...naves];
    setNaves(updated);

    setShowCreateNaveModal(false);
    notificar(`Nave "${nuevaNave.nombre_nave}" agregada a ${empresaForFlota.razon_social}. Estado: PENDIENTE de validación`);
  };

  const validarNave = (id_nave: number, nuevoEstado: 'Validada' | 'Pendiente' | 'Rechazada', motivo?: string) => {
    const validador = user?.nombres_apellidos
      ? `${user.nombres_apellidos} (${user.rol || 'Administrador'})`
      : 'Administrador ENAPU';
    const targetNave = naves.find((n) => n.id_nave === id_nave);
    const nextObs =
      motivo ||
      targetNave?.observaciones ||
      (nuevoEstado === 'Validada' ? 'Aprobada para operaciones portuarias' : 'Observación en inspección');

    const updated = naves.map((n) => {
      if (n.id_nave === id_nave) {
        return {
          ...n,
          estado_validacion: nuevoEstado,
          validado_por: nuevoEstado === 'Pendiente' ? undefined : validador,
          observaciones: nextObs,
        };
      }
      return n;
    });

    setNaves(updated);

    void fetch(`${ENDPOINTS.NAVE}/${id_nave}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        estado_validacion: nuevoEstado,
        validado_por: nuevoEstado === 'Pendiente' ? null : validador,
        observaciones: nextObs,
      }),
    }).catch(() => {});

    if (nuevoEstado === 'Validada') {
      notificar(`¡Nave validada y autorizada por ${validador}!`);
    } else if (nuevoEstado === 'Rechazada') {
      notificar(tr("Nave marcada como RECHAZADA"));
    } else {
      notificar(tr("Nave puesta en revisión (Pendiente)"));
    }
  };

  const handleDeleteNave = async (id_nave: number) => {
    if (!window.confirm('¿Confirma que desea eliminar esta nave de la flota?')) return;
    try {
      await fetch(`${ENDPOINTS.NAVE}/${id_nave}`, { method: 'DELETE' });
    } catch {
      // Actualización reactiva
    }
    const updated = naves.filter((n) => n.id_nave !== id_nave);
    setNaves(updated);
    notificar(tr("Nave eliminada de la flota de la empresa"));
  };

  // Cargar clientes, empresas usuarias y flotas reales desde Neon PostgreSQL + FleetContext
  const syncClientesYFlotas = async () => {
    const norm = (v?: string | null) => (v || '').trim().toLowerCase().replace(/\s+/g, ' ');
    try {
      const [cliResp, naveResp, usuResp] = await Promise.all([
        fetch(ENDPOINTS.CLIENTE).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.NAVE).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.USUARIO).then((r) => r.json()).catch(() => null),
      ]);

      const dbClientes: any[] = cliResp?.success && Array.isArray(cliResp.data) ? cliResp.data : [];
      const dbNaves: any[] = naveResp?.success && Array.isArray(naveResp.data) ? naveResp.data : [];
      const dbUsuarios: any[] = usuResp?.success && Array.isArray(usuResp.data) ? usuResp.data : [];

      const empresaUsers = dbUsuarios.filter(
        (u) => u.rol === 'Empresa' || u.tipo_cuenta === 'empresa' || u.tipo_persona === 'JURIDICA'
      );
      const flotaUsers = dbUsuarios.filter(
        (u) => u.rol === 'Flota' || u.rol === 'Armador' || u.tipo_cuenta === 'persona' || u.tipo_persona === 'NATURAL'
      );

      let mappedClientes: ClienteDemo[] = [];
      if (dbClientes.length > 0) {
        mappedClientes = dbClientes.map((c: any, index: number) => {
          const idCli = Number(c.id_cliente || c.id || index + 1);
          const matchingEmpUser = empresaUsers.find(
            (u) =>
              (c.ruc && (u.ruc || u.numero_documento) === String(c.ruc).trim()) ||
              norm(u.razon_social || u.empresa_nombre || u.nombres_apellidos) === norm(c.razon_social)
          );
          return {
            id: idCli,
            ruc: c.ruc || '20000000000',
            razon_social: c.razon_social || c.nombre || 'Empresa Portuaria',
            pais: c.pais || 'Perú',
            tipo: c.tipo_cliente || c.tipo || 'Línea Naviera',
            estado: matchingEmpUser?.estado || c.estado || 'Activo',
            foto_url:
              matchingEmpUser?.foto_url ||
              c.foto_url ||
              DEFAULT_CLIENT_LOGOS[index % DEFAULT_CLIENT_LOGOS.length],
          };
        });
      }

      // Incluir empresas creadas en Usuarios/Registro que aún no tengan fila en 'cliente'
      empresaUsers.forEach((eu, idx) => {
        const raz = (eu.razon_social || eu.empresa_nombre || eu.nombres_apellidos || '').trim();
        const rucStr = String(eu.ruc || eu.numero_documento || '').trim();
        if (!raz) return;
        const alreadyExists = mappedClientes.some(
          (mc) => (rucStr && mc.ruc === rucStr) || norm(mc.razon_social) === norm(raz)
        );
        if (!alreadyExists) {
          const fallbackId = 9000 + Number(eu.id_usuario || idx);
          mappedClientes.unshift({
            id: fallbackId,
            ruc: rucStr || '20000000000',
            razon_social: raz,
            pais: 'Perú',
            tipo: 'Línea Naviera',
            estado: eu.estado || 'Activo',
            foto_url:
              eu.foto_url ||
              DEFAULT_CLIENT_LOGOS[idx % DEFAULT_CLIENT_LOGOS.length],
          });
        }
      });

      if (mappedClientes.length > 0) {
        setClientes(mappedClientes);
      }

      const findClientId = (idCli?: number | null, cliName?: string): number => {
        if (idCli && mappedClientes.some((mc) => mc.id === Number(idCli))) return Number(idCli);
        const byName = mappedClientes.find((mc) => norm(mc.razon_social) === norm(cliName));
        if (byName) return byName.id;
        return Number(idCli) || 0;
      };

      const mergedNaves: NaveEmpresa[] = dbNaves.map((n: any) => {
        const resolvedCliId = findClientId(n.id_cliente, n.cliente_nombre);
        const fleetMatch = fleetNaves.find(
          (fn) =>
            Number(fn.id) === Number(n.id_nave) ||
            (n.matricula && norm(fn.imo) === norm(n.matricula)) ||
            norm(fn.nombre) === norm(n.nombre_nave)
        );
        const matNorm = norm(n.matricula);
        const flotaUserMatch = flotaUsers.find((fu) => {
          const dni = norm(fu.dni || fu.numero_documento);
          return Boolean(dni && matNorm && matNorm.includes(dni));
        });

        const trbStr =
          typeof n.trb === 'number' || /^\d+$/.test(String(n.trb || '').trim())
            ? `${Number(n.trb).toLocaleString()} TRB`
            : String(n.trb || '10,000 TRB');

        const defaultValidation: 'Validada' | 'Pendiente' | 'Rechazada' =
          n.estado_validacion === 'Pendiente' || n.estado_validacion === 'Rechazada' || n.estado_validacion === 'Validada'
            ? n.estado_validacion
            : fleetMatch?.estado === 'Rechazada'
              ? 'Rechazada'
              : fleetMatch?.estado === 'Pendiente de Aprobación'
                ? 'Pendiente'
                : 'Validada';

        return {
          id_nave: Number(n.id_nave),
          id_cliente: resolvedCliId,
          nombre_nave: n.nombre_nave || 'Nave Portuaria',
          matricula: n.matricula || `NAV-${n.id_nave}`,
          tipo_nave: n.tipo_nave || 'Portacontenedores',
          bandera: n.bandera || 'Perú',
          trb: trbStr,
          estado_validacion: defaultValidation,
          fecha_llegada: n.fecha_llegada || new Date().toISOString().slice(0, 16).replace('T', ' '),
          validado_por:
            n.validado_por ||
            (defaultValidation === 'Validada'
              ? fleetMatch?.empresa_nombre || n.cliente_nombre || 'Empresa / ENAPU'
              : undefined),
          observaciones:
            n.observaciones ||
            (flotaUserMatch
              ? `Flota afiliada: ${flotaUserMatch.nombres_apellidos} (@${flotaUserMatch.nombre_usuario})`
              : 'Registrada en base de datos'),
          foto_url: n.imagen_url || fleetMatch?.imagen_url || flotaUserMatch?.foto_url,
        };
      });

      // Combinar también flotas aceptadas de FleetContext y cuentas Flota activadas en DB
      fleetNaves.forEach((fn) => {
        if (fn.estado === 'Pendiente de Aprobación' || fn.estado === 'Rechazada') return;
        const targetCliId = findClientId(undefined, fn.empresa_nombre);
        if (!targetCliId) return;
        const already = mergedNaves.some(
          (mn) =>
            Number(mn.id_nave) === Number(fn.id) ||
            (fn.imo && norm(mn.matricula) === norm(fn.imo)) ||
            (mn.id_cliente === targetCliId && norm(mn.nombre_nave) === norm(fn.nombre))
        );
        if (!already) {
          mergedNaves.unshift({
            id_nave: fn.id,
            id_cliente: targetCliId,
            nombre_nave: fn.nombre,
            matricula: fn.imo,
            tipo_nave: fn.tipo,
            bandera: fn.bandera,
            trb: fn.trb,
            estado_validacion: 'Validada',
            fecha_llegada: fn.fecha_creacion || new Date().toISOString().slice(0, 16).replace('T', ' '),
            validado_por: fn.empresa_nombre || 'Empresa',
            observaciones: fn.propietario_nombre ? `Propietario: ${fn.propietario_nombre}` : 'Flota incorporada',
            foto_url: fn.imagen_url,
          });
        }
      });

      if (mergedNaves.length > 0 || dbNaves.length > 0) {
        setNaves(mergedNaves);
      }
    } catch (err) {
      // Mantiene la lista enriquecida local
    }
  };

  useEffect(() => {
    void syncClientesYFlotas();
  }, [fleetNaves]);

  // Helper para obtener el logo desde base de datos o respaldo por defecto
  const getClientLogo = (c: ClienteDemo) => {
    if (c.foto_url) return c.foto_url;
    return DEFAULT_CLIENT_LOGOS[Math.abs(c.id) % DEFAULT_CLIENT_LOGOS.length];
  };

  // Manejo de carga de imagen desde archivo
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (isEdit) {
        setEditFormData((prev) => ({ ...prev, foto_url: result }));
      } else {
        setFormData((prev) => ({ ...prev, foto_url: result }));
      }
      notificar(tr("Imagen cargada correctamente"));
    };
    reader.readAsDataURL(file);
  };

  // Cambio directo de foto en el modal de detalle
  const handleDirectDetailImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCliente) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const result = reader.result as string;
      let finalUrl = result;
      try {
        const upRes = await fetch(`${ENDPOINTS.UPLOAD}/documento/${selectedCliente.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base64: result,
            filename: file.name || `cliente-${selectedCliente.id}.jpg`,
            mimeType: file.type || 'image/jpeg',
          }),
        });
        const upJson = await upRes.json().catch(() => null);
        if (upRes.ok && upJson?.success && upJson?.url) {
          finalUrl = upJson.url;
        }
        await fetch(`${ENDPOINTS.CLIENTE}/${selectedCliente.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foto_url: finalUrl }),
        });
      } catch {
        // Mantiene cambio visual si falla la red
      }
      const updatedClient = { ...selectedCliente, foto_url: finalUrl };
      setSelectedCliente(updatedClient);
      setClientes((prev) => prev.map((c) => (c.id === selectedCliente.id ? updatedClient : c)));
      notificar(tr("Logotipo actualizado en base de datos"));
    };
    reader.readAsDataURL(file);
  };

  // ========================================================
  // FUNCIONES DE ESCÁNER DE CÁMARA QR (PANTALLA COMPLETA)
  // ========================================================
  const abrirEscanerQR = () => {
    setShowQRModal(true);
    setTimeout(() => {
      iniciarCamara('environment');
    }, 250);
  };

  const detenerCamara = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setTorchOn(false);
  };

  const iniciarCamara = async (mode: 'environment' | 'user' = 'environment') => {
    setCameraError(null);
    setFacingMode(mode);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Su navegador no soporta captura de video en vivo.');
        return;
      }

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (firstErr: any) {
        if (firstErr?.name === 'NotAllowedError' || firstErr?.name === 'PermissionDeniedError') {
          throw firstErr;
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        setCameraActive(true);

        const track = stream.getVideoTracks()[0];
        const caps: any = track.getCapabilities ? track.getCapabilities() : {};
        setHasTorch(Boolean(caps.torch));

        escanearFotogramas();
      }
    } catch (err: any) {
      console.error('Error al encender cámara:', err);
      setCameraActive(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraError('Permiso de cámara denegado. Conceda permiso para escanear el QR.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraError('No se encontró ninguna cámara disponible en este equipo.');
      } else {
        setCameraError(`Cámara no disponible: ${err.message || 'Error desconocido'}`);
      }
    }
  };

  const alternarCamara = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    iniciarCamara(nextMode);
  };

  const alternarLinterna = async () => {
    if (!streamRef.current || !hasTorch) return;
    try {
      const track = streamRef.current.getVideoTracks()[0];
      const nextTorch = !torchOn;
      await (track as any).applyConstraints({
        advanced: [{ torch: nextTorch }],
      });
      setTorchOn(nextTorch);
    } catch (e) {
      console.warn('No se pudo alternar linterna:', e);
    }
  };

  const escanearFotogramas = () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      animationFrameRef.current = requestAnimationFrame(escanearFotogramas);
      return;
    }

    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    if (ctx && video.videoWidth > 0 && video.videoHeight > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imgData.data, imgData.width, imgData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code && code.data && code.data.trim()) {
        procesarCodigoQR(code.data.trim());
        return;
      }
    }

    animationFrameRef.current = requestAnimationFrame(escanearFotogramas);
  };

  const procesarCodigoQR = (rawText: string) => {
    detenerCamara();
    setShowQRModal(false);

    try {
      if (navigator.vibrate) navigator.vibrate(200);
    } catch (e) {}

    let targetId: number | null = null;
    let targetRuc: string = '';
    let targetMatricula: string = '';
    let targetName: string = '';
    let targetNaveName: string = '';

    const trimmed = String(rawText || '').trim();

    // 1. Detección Inteligente del Payload (JSON u objeto o texto plano)
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === 'number') {
        const numStr = String(parsed);
        if (numStr.length === 11) {
          targetRuc = numStr;
        } else {
          targetId = parsed;
        }
      } else if (parsed && typeof parsed === 'object') {
        if (parsed.ruc) targetRuc = String(parsed.ruc).trim();
        if (parsed.matricula) targetMatricula = String(parsed.matricula).trim();
        if (parsed.id || parsed.id_cliente) targetId = Number(parsed.id || parsed.id_cliente);
        if (parsed.razon_social || parsed.nombre) targetName = String(parsed.razon_social || parsed.nombre).trim();
        if (parsed.nombre_nave || parsed.nave) targetNaveName = String(parsed.nombre_nave || parsed.nave).trim();
      } else if (typeof parsed === 'string') {
        if (/^\d{11}$/.test(parsed)) targetRuc = parsed;
        else if (/^\d{1,5}$/.test(parsed)) targetId = Number(parsed);
      }
    } catch (e) {
      if (/^\d{11}$/.test(trimmed)) {
        targetRuc = trimmed;
      } else if (/^\d{1,5}$/.test(trimmed)) {
        targetId = Number(trimmed);
      } else {
        const matchRuc = trimmed.match(/(?:ruc[:\s#-]*)?([12]\d{10})/i);
        if (matchRuc) targetRuc = matchRuc[1];

        const matchMat = trimmed.match(/(?:matricula|imo)[:\s#-]*([a-zA-Z0-9\s-]+)/i);
        if (matchMat) {
          targetMatricula = matchMat[1].trim();
        } else if (/^(?:imo\s*)?[0-9]{5,9}$/i.test(trimmed)) {
          targetMatricula = trimmed;
        }

        const matchId = trimmed.match(/(?:id|cliente|id_cliente)[:#\s-]*(\d+)/i);
        if (matchId) {
          targetId = Number(matchId[1]);
        } else if (!targetRuc && !targetMatricula) {
          targetName = trimmed;
        }
      }
    }

    // Normalizadores
    const cleanAlphaNum = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const cleanDigits = (s: string) => s.replace(/\D/g, '');

    // A. BÚSQUEDA POR MATRÍCULA DE NAVE (NAVIERA)
    let naveEncontrada: NaveEmpresa | undefined = undefined;

    if (targetMatricula) {
      const cleanTargetMat = cleanAlphaNum(targetMatricula);
      naveEncontrada = naves.find((n) => {
        const cleanN = cleanAlphaNum(n.matricula);
        return cleanN === cleanTargetMat || cleanTargetMat.includes(cleanN) || cleanN.includes(cleanTargetMat);
      });
    }

    // Si aún no se encontró nave, buscar si el texto plano contiene la matrícula de alguna nave registrada
    if (!naveEncontrada && trimmed) {
      const cleanRaw = cleanAlphaNum(trimmed);
      naveEncontrada = naves.find((n) => {
        const cleanN = cleanAlphaNum(n.matricula);
        return cleanN.length >= 5 && cleanRaw.includes(cleanN);
      });
    }

    // B. BÚSQUEDA POR RUC (CLIENTE / EMPRESA)
    let clienteEncontrado: ClienteDemo | undefined = undefined;

    if (targetRuc) {
      const digitsTarget = cleanDigits(targetRuc);
      clienteEncontrado = clientes.find((c) => cleanDigits(c.ruc) === digitsTarget);
    }

    // Si aún no se encontró cliente, buscar si el texto plano contiene los 11 dígitos del RUC
    if (!clienteEncontrado && trimmed) {
      const digitsRaw = cleanDigits(trimmed);
      if (digitsRaw.length >= 11) {
        clienteEncontrado = clientes.find((c) => digitsRaw.includes(cleanDigits(c.ruc)));
      }
    }

    // C. VINCULACIÓN ENTRE NAVE Y SU RESPECTIVA NAVIERA / EMPRESA
    // Si reconocimos la nave por matrícula pero no teníamos el cliente, vincular con su empresa
    if (naveEncontrada && !clienteEncontrado) {
      clienteEncontrado = clientes.find((c) => c.id === naveEncontrada?.id_cliente);
    }

    // D. FALLBACKS POR ID O NOMBRE
    if (!clienteEncontrado && targetId !== null) {
      clienteEncontrado = clientes.find((c) => c.id === targetId);
    }

    if (!clienteEncontrado && targetName) {
      clienteEncontrado = clientes.find((c) =>
        c.razon_social.toLowerCase().includes(targetName.toLowerCase())
      );
    }

    // Si se encontró cliente:
    if (clienteEncontrado) {
      const navesAsociadas = getNavesByCliente(clienteEncontrado.id);

      // Si no teníamos nave específica pero en el QR venía nombre de nave o es la única nave
      if (!naveEncontrada && targetNaveName) {
        naveEncontrada = navesAsociadas.find((n) =>
          n.nombre_nave.toLowerCase().includes(targetNaveName.toLowerCase())
        );
      }

      // Determinar criterio de reconocimiento
      let matchedBy: 'ruc' | 'matricula' | 'ambos' | 'id' | 'nombre' = 'id';
      if ((targetRuc || cleanDigits(trimmed).includes(cleanDigits(clienteEncontrado.ruc))) && naveEncontrada) {
        matchedBy = 'ambos';
      } else if (naveEncontrada) {
        matchedBy = 'matricula';
      } else if (targetRuc || cleanDigits(trimmed).includes(cleanDigits(clienteEncontrado.ruc))) {
        matchedBy = 'ruc';
      } else if (targetId !== null) {
        matchedBy = 'id';
      } else {
        matchedBy = 'nombre';
      }

      setSearchTerm('');
      setExpandedClienteId(clienteEncontrado.id);
      setScannedResult({
        cliente: clienteEncontrado,
        naveSeleccionada: naveEncontrada || null,
        naves: navesAsociadas,
        rawCode: trimmed,
        matchedBy,
        matchedRuc: clienteEncontrado.ruc,
        matchedMatricula: naveEncontrada?.matricula || targetMatricula,
      });

      // Si la nave existe en la lista de la empresa: seleccionarla; si no: ofrecer agregarla
      if (naveEncontrada) {
        setHighlightedNaveId(naveEncontrada.id_nave);
        setUnregisteredNaveInfo(null);
        notificar(`¡Nave identificada! ${naveEncontrada.nombre_nave} seleccionada en la ficha comercial de ${clienteEncontrado.razon_social}`);
      } else if (targetMatricula || targetNaveName) {
        setHighlightedNaveId(null);
        setUnregisteredNaveInfo({
          matricula: targetMatricula || trimmed,
          nombre_nave: targetNaveName,
        });
        notificar(`Embarcación detectada no registrada en ${clienteEncontrado.razon_social}. Puede agregarla a la flota.`);
      } else {
        setHighlightedNaveId(null);
        setUnregisteredNaveInfo(null);
        notificar(`¡Cliente identificado! ${clienteEncontrado.razon_social}`);
      }

      // Desplegar directamente la Ficha Comercial con la nave seleccionada
      setSelectedCliente(clienteEncontrado);
      setShowDetailModal(true);
      setShowScannedResultModal(false);
    } else {
      if ((targetMatricula || /imo/i.test(trimmed)) && clientes.length > 0) {
        const fallbackClient = clientes[0];
        setHighlightedNaveId(null);
        setUnregisteredNaveInfo({
          matricula: targetMatricula || trimmed,
          nombre_nave: targetNaveName,
        });
        setSelectedCliente(fallbackClient);
        setShowDetailModal(true);
        notificar(`Nave no registrada detectada. Puede agregarla a la flota de ${fallbackClient.razon_social}.`);
      } else {
        notificar(`Código QR leído: "${trimmed}", no coincide con ningún RUC ni matrícula de naviera registrada.`);
      }
    }
  };

  // ========================================================
  // COMPARTIR QR DE LA NAVE Y EMPRESA (GENERADO CON QRCODE)
  // ========================================================
  const abrirCompartirQR = async (nave: NaveEmpresa, empresa: ClienteDemo) => {
    setNavePopoverState({ show: false, nave: null, empresa: null, foto: '' });

    const payload = JSON.stringify({
      ruc: empresa.ruc,
      matricula: nave.matricula,
      id_cliente: empresa.id,
      razon_social: empresa.razon_social,
      id_nave: nave.id_nave,
      nombre_nave: nave.nombre_nave,
      tipo_nave: nave.tipo_nave,
      estado: nave.estado_validacion,
    });

    try {
      const url = await QRCode.toDataURL(payload, {
        width: 320,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      });

      setShareQRData({
        nave,
        empresa,
        qrImageUrl: url,
        payloadText: payload,
      });
      setShowShareQRModal(true);
    } catch (err) {
      console.error('Error generando QR:', err);
      notificar(tr("No se pudo generar el código QR"));
    }
  };

  const copiarDatosQR = () => {
    if (!shareQRData) return;
    navigator.clipboard.writeText(shareQRData.payloadText);
    notificar(tr("Datos y código QR copiados al portapapeles"));
  };

  const descargarImagenQR = () => {
    if (!shareQRData) return;
    const a = document.createElement('a');
    a.href = shareQRData.qrImageUrl;
    a.download = `QR_${shareQRData.empresa.razon_social.replace(/\s+/g, '_')}_${shareQRData.nave.nombre_nave.replace(/\s+/g, '_')}.png`;
    a.click();
    notificar(tr("Imagen QR descargada con éxito"));
  };

  const compartirNaveQR = async () => {
    if (!shareQRData) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `ENAPU - ${shareQRData.nave.nombre_nave} (${shareQRData.empresa.razon_social})`,
          text: `Embarcación ${shareQRData.nave.nombre_nave} - ${shareQRData.nave.matricula} de ${shareQRData.empresa.razon_social} (ID #${shareQRData.empresa.id}).`,
          url: window.location.href,
        });
        notificar(tr("Compartido con éxito"));
      } catch (e) {}
    } else {
      copiarDatosQR();
    }
  };

  const abrirDetalle = (c: ClienteDemo) => {
    const term = searchTerm.toLowerCase().trim();
    if (term) {
      const naveMatch = getNavesByCliente(c.id).find(
        (n) =>
          n.nombre_nave.toLowerCase().includes(term) ||
          n.matricula.toLowerCase().includes(term)
      );
      if (naveMatch) {
        setHighlightedNaveId(naveMatch.id_nave);
        setUnregisteredNaveInfo(null);
      } else {
        setHighlightedNaveId(null);
        setUnregisteredNaveInfo(null);
      }
    } else {
      setHighlightedNaveId(null);
      setUnregisteredNaveInfo(null);
    }
    setSelectedCliente(c);
    setShowDetailModal(true);
  };

  const abrirEditar = (c: ClienteDemo) => {
    setEditFormData({ ...c, foto_url: getClientLogo(c) });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  const formatRutaFecha = (iso?: string | null): string => {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 16).replace('T', ' ');
    return d.toLocaleString('es-PE', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  const calcEstadiaLabel = (arribo?: string | null, zarpe?: string | null): string | null => {
    if (!arribo || !zarpe) return null;
    const tA = new Date(arribo).getTime();
    const tZ = new Date(zarpe).getTime();
    if (isNaN(tA) || isNaN(tZ) || tZ <= tA) return null;
    const totalHoras = Math.round((tZ - tA) / (1000 * 60 * 60));
    if (totalHoras < 24) return `${totalHoras} h en puerto`;
    const dias = Math.floor(totalHoras / 24);
    const horasRestantes = totalHoras % 24;
    return horasRestantes > 0 ? `${dias} d ${horasRestantes} h en puerto` : `${dias} d en puerto`;
  };

  const abrirRutaNave = async (nave: NaveEmpresa, empresa: ClienteDemo) => {
    setRutaNave(nave);
    setRutaCliente(empresa);
    setShowAddEscalaForm(false);
    setShowRutaModal(true);
    setLoadingRuta(true);
    try {
      const resp = await fetch(`${ENDPOINTS.RUTA_NAVE}?id_nave=${nave.id_nave}`).then((r) => r.json());
      const rows: RutaEscalaItem[] =
        resp?.success && Array.isArray(resp.data) ? resp.data : [];
      setRutaItems(rows);
    } catch {
      setRutaItems([]);
      notificar(tr("No se pudo cargar la ruta desde PostgreSQL."));
    } finally {
      setLoadingRuta(false);
    }
  };

  const handleAgregarEscalaRuta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rutaCliente || !rutaNave || savingEscala) return;
    if (!escalaForm.puerto_nombre.trim() || !escalaForm.pais.trim()) {
      notificar(tr("Ingresa el puerto y el país de la escala."));
      return;
    }
    setSavingEscala(true);
    try {
      const resp = await fetch(ENDPOINTS.RUTA_NAVE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_cliente: rutaCliente.id,
          id_nave: rutaNave.id_nave,
          puerto_nombre: escalaForm.puerto_nombre.trim(),
          pais: escalaForm.pais.trim(),
          codigo_puerto: escalaForm.codigo_puerto.trim().toUpperCase() || null,
          estado_escala: escalaForm.estado_escala,
          fecha_arribo: escalaForm.fecha_arribo
            ? new Date(escalaForm.fecha_arribo).toISOString()
            : new Date().toISOString(),
          fecha_zarpe: escalaForm.fecha_zarpe
            ? new Date(escalaForm.fecha_zarpe).toISOString()
            : null,
          dias_travesia: Number(escalaForm.dias_travesia || 1),
          distancia_nm: Number(escalaForm.distancia_nm || 0),
          actividad: escalaForm.actividad.trim() || 'Escala operativa registrada en ENAPU',
        }),
      }).then((r) => r.json());
      if (resp?.success) {
        setEscalaForm({
          puerto_nombre: '',
          pais: '',
          codigo_puerto: '',
          fecha_arribo: '',
          fecha_zarpe: '',
          dias_travesia: '3',
          distancia_nm: '650',
          estado_escala: 'Escala Completada',
          actividad: '',
        });
        setShowAddEscalaForm(false);
        notificar(tr("Movimiento agregado a PostgreSQL"));
        await abrirRutaNave(rutaNave, rutaCliente);
      } else {
        notificar(resp?.message || 'No se pudo registrar la escala.');
      }
    } catch {
      notificar(tr("Error de conexión al guardar la escala."));
    } finally {
      setSavingEscala(false);
    }
  };

  const handleEliminarEscalaRuta = async (idRuta: number) => {
    if (!rutaNave || !rutaCliente) return;
    try {
      const resp = await fetch(`${ENDPOINTS.RUTA_NAVE}/${idRuta}`, {
        method: 'DELETE',
      }).then((r) => r.json());
      if (resp?.success) {
        setRutaItems((prev) => prev.filter((item) => item.id_ruta !== idRuta));
        notificar(tr("Escala eliminada del historial"));
      }
    } catch {
      notificar(tr("No se pudo eliminar la escala."));
    }
  };

  // 1. CREAR CLIENTE (POST)
  const handleCreateCliente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.razon_social.trim() || !formData.ruc.trim()) {
      notificar(tr("Por favor ingrese la razón social y el RUC"));
      return;
    }

    let createdId = Date.now() % 100000;
    try {
      const resp = await fetch(ENDPOINTS.CLIENTE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razon_social: formData.razon_social.trim(),
          ruc: formData.ruc.trim(),
          tipo_cliente: formData.tipo || 'Línea Naviera',
          pais: formData.pais || 'Perú',
        }),
      }).then((r) => r.json());

      if (!resp || !resp.success) {
        notificar(resp?.message || resp?.error || 'No se pudo registrar la empresa en la base de datos.');
        return;
      }
      if (resp.data?.id_cliente) {
        createdId = Number(resp.data.id_cliente);
      }
    } catch (err) {
      notificar(tr("Error de conexión al guardar la empresa."));
      return;
    }

    const nuevo: ClienteDemo = {
      id: createdId,
      ...formData,
      razon_social: formData.razon_social.trim(),
      ruc: formData.ruc.trim(),
    };

    setClientes((prev) => [nuevo, ...prev]);
    setShowCreateModal(false);
    setFormData({
      ruc: '',
      razon_social: '',
      pais: 'Perú',
      tipo: 'Línea Naviera',
      estado: 'Activo',
      foto_url: DEFAULT_CLIENT_LOGOS[0],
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
        body: JSON.stringify({
          razon_social: editFormData.razon_social,
          ruc: editFormData.ruc,
          tipo_cliente: editFormData.tipo || 'Línea Naviera',
          pais: editFormData.pais || 'Perú',
          foto_url: editFormData.foto_url || undefined,
        }),
      });
    } catch (err) {
      // Procede con actualización reactiva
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
    notificar(tr("Cliente eliminado de la cartera comercial"));
  };

  const filteredClientes = clientes.filter((c) => {
    const term = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !term ||
      c.razon_social.toLowerCase().includes(term) ||
      c.ruc.includes(term) ||
      c.tipo.toLowerCase().includes(term) ||
      c.pais.toLowerCase().includes(term) ||
      getNavesByCliente(c.id).some(
        (n) =>
          n.nombre_nave.toLowerCase().includes(term) ||
          n.matricula.toLowerCase().includes(term)
      );
    const matchesTipo =
      filterTipo === 'todos' || c.tipo.toLowerCase().includes(filterTipo.toLowerCase());
    return matchesSearch && matchesTipo;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista con botón "+" estilo Servicios */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Clientes y Flotas', 'Clients & Fleets')}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="clients-header-add-btn"
              onClick={() => setShowCreateModal(true)}
              title={tr("Nuevo Cliente")}
            >
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="clients-page-container">
          {/* 2. Barra de búsqueda y Botón Escáner QR */}
          <div className="clients-search-row">
            <div className="clients-searchbar-wrap">
              <IonSearchbar
                value={searchTerm}
                onIonInput={(e) => setSearchTerm(e.detail.value!)}
                placeholder={tr("Buscar por Razón Social, RUC, país...")}
                debounce={150}
                style={{ padding: 0 }}
              />
            </div>
            <button
              type="button"
              className="clients-qr-btn"
              onClick={abrirEscanerQR}
              title={tr("Escanear Código QR con la cámara")}
            >
              <IonIcon icon={qrCodeOutline} />
              <span className="clients-qr-btn-text">{tr("Escanear QR")}</span>
            </button>
          </div>

          {/* 4. Grilla de Cards Minimalistas con Logo e Identidad Corporativa */}
          {filteredClientes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              {tr("No se encontraron empresas con el criterio de búsqueda especificado.")} </div>
          ) : (
            <div className="clients-grid">
              {filteredClientes.map((c) => {
                const logoSrc = getClientLogo(c);
                const inicial = c.razon_social ? c.razon_social.charAt(0).toUpperCase() : 'E';
                const navesEmpresa = getNavesByCliente(c.id);
                const nValidadas = navesEmpresa.filter((n) => n.estado_validacion === 'Validada').length;
                const nPendientes = navesEmpresa.filter((n) => n.estado_validacion === 'Pendiente').length;

                return (
                  <div
                    key={c.id}
                    className="pm-client-card"
                    onClick={() => abrirDetalle(c)}
                    title={tr("Clic para ver ficha comercial")}
                  >
                    {/* Header estilo Postman: Logo cuadrado + Razón Social + RUC + Menú 3 puntos */}
                    <div className="pm-client-header">
                      <div className="pm-client-logo-wrap">
                        {logoSrc ? (
                          <img
                            src={logoSrc}
                            alt={c.razon_social}
                            className="pm-client-logo-img"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="pm-client-logo-fallback">{inicial}</div>
                        )}
                      </div>

                      <div className="pm-client-title-block">
                        <div className="pm-client-title-row">
                          <h3 className="pm-client-title" title={c.razon_social}>
                            {c.razon_social}
                          </h3>
                          <button
                            type="button"
                            className="pm-client-menu-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPopoverClient(c);
                              setPopoverEvent(e.nativeEvent);
                              setShowClientPopover(true);
                            }}
                            title={tr("Opciones de empresa")}
                          >
                            <IonIcon icon={ellipsisVerticalOutline} />
                          </button>
                        </div>
                        <div className="pm-client-meta">
                          <span className="pm-client-ruc">RUC {c.ruc}</span>
                          <span className="pm-client-sep">&bull;</span>
                          <span className="pm-client-country">{c.pais}</span>
                        </div>
                      </div>
                    </div>

                    {/* Fila de Estadísticas de Flota: Formato Postman sobrio y claro */}
                    <div className="pm-client-stats-bar">
                      <div className="pm-stat-item">
                        <span className="pm-stat-value">{navesEmpresa.length}</span>
                        <span className="pm-stat-label">{tr("Flota")}</span>
                      </div>
                      <div className="pm-stat-divider" />
                      <div className="pm-stat-item">
                        <span className="pm-stat-value valid">{nValidadas}</span>
                        <span className="pm-stat-label">{tr("Validadas")}</span>
                      </div>
                      <div className="pm-stat-divider" />
                      <div className="pm-stat-item">
                        <span className="pm-stat-value pending">{nPendientes}</span>
                        <span className="pm-stat-label">{tr("Por Validar")}</span>
                      </div>
                    </div>

                    {/* Botones de Acción Postman: Rectangulares con Azul Postman */}
                    <div className="pm-client-footer-actions">
                      <button
                        type="button"
                        className="pm-btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFlotaExpand(c.id);
                        }}
                        title={tr("Ver naves asignadas a esta empresa")}
                      >
                        <IonIcon icon={expandedClienteId === c.id ? chevronUpOutline : boatOutline} />
                        <span>
                          {expandedClienteId === c.id
                            ? 'Ocultar Flota'
                            : `Flota de Naves (${navesEmpresa.length})`}
                        </span>
                      </button>

                      <button
                        type="button"
                        className="pm-btn-outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          abrirCrearNave(c);
                        }}
                        title={tr("Agregar nave a esta empresa")}
                      >
                        <IonIcon icon={addOutline} />
                        <span>{tr("Nueva Nave")}</span>
                      </button>
                    </div>

                    {/* Despliegue de naves DEBAJO al presionar Flota de Naves: Foto, Nombre, Matrícula y Estado */}
                    {expandedClienteId === c.id && (
                      <div className="pm-client-flota-drawer">
                        {navesEmpresa.length === 0 ? (
                          <div className="pm-flota-empty">{tr("Sin embarcaciones registradas")}</div>
                        ) : (
                          navesEmpresa.map((n, idx) => {
                            const fotoNave = n.foto_url || DEFAULT_SHIP_PHOTOS[idx % DEFAULT_SHIP_PHOTOS.length];
                            return (
                              <div
                                key={n.id_nave}
                                className="pm-nave-simple-row"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  abrirDetallesNave(n, c, fotoNave);
                                }}
                                title={tr("Clic para ver ficha técnica y validar nave")}
                              >
                                {/* 1. Foto */}
                                <img
                                  src={fotoNave}
                                  alt={n.nombre_nave}
                                  className="pm-nave-simple-thumb"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80';
                                  }}
                                />

                                {/* 2. Nombre y Matrícula */}
                                <div className="pm-nave-simple-info">
                                  <span className="pm-nave-simple-name">{n.nombre_nave}</span>
                                  <span className="pm-nave-simple-matricula">{n.matricula}</span>
                                </div>

                                {/* 3. Switch de Validación y 3 Puntos */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <label
                                    className="pm-toggle-switch"
                                    style={{ transform: 'scale(0.85)', margin: 0 }}
                                    title={tr("Alternar validación rápida de la nave")}
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={n.estado_validacion === 'Validada'}
                                      onChange={(e) => {
                                        e.stopPropagation();
                                        validarNave(n.id_nave, e.target.checked ? 'Validada' : 'Pendiente');
                                      }}
                                    />
                                    <span className="pm-toggle-slider" />
                                  </label>

                                  <button
                                    type="button"
                                    className="pm-fleet-dots-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setNavePopoverState({
                                        show: true,
                                        event: e.nativeEvent,
                                        nave: n,
                                        empresa: c,
                                        foto: fotoNave,
                                      });
                                    }}
                                    title={tr("Opciones de la nave y compartir QR")}
                                  >
                                    <IonIcon icon={ellipsisVerticalOutline} />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 5. MODAL DETALLE DE CLIENTE CON FOTO / LOGO Y FLOTA DE EMBARCACIONES */}
        <IonModal
          isOpen={showDetailModal}
          onDidDismiss={() => {
            setShowDetailModal(false);
            setHighlightedNaveId(null);
            setUnregisteredNaveInfo(null);
          }}
          initialBreakpoint={0.9}
          breakpoints={[0, 0.5, 0.9, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #cbd5e1', flexShrink: 0 }}>
                  <img
                    src={selectedCliente ? getClientLogo(selectedCliente) : DEFAULT_CLIENT_LOGOS[0]}
                    alt="Logo"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>{tr("Ficha Comercial")}</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{selectedCliente?.razon_social}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedCliente && (
              <div>
                {/* Herramienta rápida para cambiar imagen en caliente */}
                <div style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '10px', padding: '12px 16px', marginBottom: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <IonIcon icon={cameraOutline} style={{ fontSize: '20px', color: '#0c66e4' }} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>{tr("Cambiar imagen / logo de la empresa")}</span>
                  </div>
                  <label style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '6px 12px', fontSize: '0.78rem', fontWeight: 600, color: '#0c66e4', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <IonIcon icon={cloudUploadOutline} />
                    {tr("Subir Nueva Foto")} <input
                      type="file"
                      accept="image/*"
                      onChange={handleDirectDetailImageChange}
                      style={{ display: 'none' }}
                    />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>RUC</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{selectedCliente.ruc}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("País de Origen")}</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0c66e4' }}>{selectedCliente.pais}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Clasificación")}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedCliente.tipo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Estado")}</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedCliente.estado}</div>
                  </div>
                </div>

                {/* ========================================================
                    FLOTA DE NAVES DE ESTA EMPRESA (DEBAJO DE LA FICHA COMERCIAL)
                    ======================================================== */}
                <div style={{ marginBottom: '24px', marginTop: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', paddingBottom: '8px', borderBottom: '1px solid #e2e8f0', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                      {tr("Flota Embarcaciones")} </h3>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        className="pm-btn-outline"
                        style={{ padding: '5px 12px', fontSize: '0.76rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        onClick={() => {
                          setShowDetailModal(false);
                          abrirCrearNave(selectedCliente);
                        }}
                        title={tr("Registrar nueva nave para esta empresa")}
                      >
                        <IonIcon icon={addOutline} />
                        <span>{tr("Nueva Nave")}</span>
                      </button>
                    </div>
                  </div>

                  {/* ALERTA DE NAVE NO REGISTRADA CON BOTÓN AGREGAR */}
                  {unregisteredNaveInfo && (
                    <div className="pm-unregistered-nave-alert">
                      <div className="pm-unregistered-left">
                        <IonIcon icon={alertCircleOutline} className="pm-unregistered-icon" />
                        <div>
                          <span className="pm-unregistered-title">
                            {tr("Embarcación Detectada No Registrada en esta Empresa")} </span>
                          <span className="pm-unregistered-sub">
                            {tr("Matrícula:")} <strong>{unregisteredNaveInfo.matricula}</strong>
                            {unregisteredNaveInfo.nombre_nave && ` • ${unregisteredNaveInfo.nombre_nave}`}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="pm-btn-primary"
                        style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                        onClick={() => {
                          setShowDetailModal(false);
                          abrirCrearNave(selectedCliente, unregisteredNaveInfo);
                        }}
                      >
                        <IonIcon icon={addOutline} />
                        <span>{tr("Agregar Nueva Nave")}</span>
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {getNavesByCliente(selectedCliente.id).length === 0 ? (
                      <div className="pm-flota-empty">
                        {tr("Esta empresa no cuenta con embarcaciones registradas en su flota.")} </div>
                    ) : (
                      getNavesByCliente(selectedCliente.id).map((n, idx) => {
                        const fotoNave = DEFAULT_SHIP_PHOTOS[idx % DEFAULT_SHIP_PHOTOS.length];
                        const isSelectedNave = highlightedNaveId === n.id_nave;
                        return (
                          <div
                            key={n.id_nave}
                            className={`pm-nave-simple-row ${isSelectedNave ? 'selected-nave' : ''}`}
                            onClick={() => {
                              setShowDetailModal(false);
                              abrirDetallesNave(n, selectedCliente, fotoNave);
                            }}
                            title={tr("Clic para ver ficha técnica y QR de la embarcación")}
                            style={{ cursor: 'pointer' }}
                          >
                            <img
                              src={fotoNave}
                              alt={n.nombre_nave}
                              className="pm-nave-simple-thumb"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80';
                              }}
                            />

                            <div className="pm-nave-simple-info">
                              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px' }}>
                                <span className="pm-nave-simple-name">{n.nombre_nave}</span>
                                {isSelectedNave && (
                                  <span className="pm-nave-selected-tag">
                                    <IonIcon icon={checkmarkCircleOutline} />
                                    {tr("Seleccionada")} </span>
                                )}
                              </div>
                              <span className="pm-nave-simple-matricula">
                                {n.matricula} &bull; {n.tipo_nave} &bull; {n.trb}
                              </span>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setShowDetailModal(false);
                                  void abrirRutaNave(n, selectedCliente);
                                }}
                                style={{
                                  padding: '4px 9px',
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  borderRadius: '7px',
                                  border: '1px solid #bfdbfe',
                                  background: '#eff6ff',
                                  color: '#0c66e4',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                }}
                                title={tr("Ver ruta de esta nave")}
                              >
                                <IonIcon icon={navigateOutline} style={{ fontSize: '13px' }} />
                                <span>{tr("Ver Ruta")}</span>
                              </button>

                              {/* Switch de Validación */}
                              <label
                                className="pm-toggle-switch"
                                style={{ transform: 'scale(0.85)', margin: 0 }}
                                title={tr("Alternar validación rápida de la nave")}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  type="checkbox"
                                  checked={n.estado_validacion === 'Validada'}
                                  onChange={(e) => {
                                    e.stopPropagation();
                                    validarNave(n.id_nave, e.target.checked ? 'Validada' : 'Pendiente');
                                  }}
                                />
                                <span className="pm-toggle-slider" />
                              </label>

                              {/* Botón 3 puntos para Compartir QR y opciones */}
                              <button
                                type="button"
                                className="pm-fleet-dots-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setNavePopoverState({
                                    show: true,
                                    event: e.nativeEvent,
                                    nave: n,
                                    empresa: selectedCliente,
                                    foto: fotoNave,
                                  });
                                }}
                                title={tr("Compartir QR o gestionar nave")}
                              >
                                <IonIcon icon={ellipsisVerticalOutline} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap', paddingTop: '14px', borderTop: '1px solid #f1f5f9' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteCliente(selectedCliente.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> {tr("Eliminar")} </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedCliente)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={createOutline} /> {tr("Editar")} </IonButton>
                  <IonButton color="medium" fill="outline" style={{ '--border-radius': '8px' }} onClick={() => setShowDetailModal(false)}>
                    {tr("Cerrar")} </IonButton>
                </div>
              </div>
            )}
          </div>
        </IonModal>

        {/* 6. MODAL CREAR NUEVO CLIENTE CON SUBIDA DE IMAGEN */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
          initialBreakpoint={0.9}
          breakpoints={[0, 0.6, 0.9, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Nuevo Cliente Portuario")}</h2>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Incorporación con logotipo corporativo a la cartera de ENAPU")}</span>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateCliente}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                {/* Subida y Selección de Imagen / Logo */}
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    {tr("Logotipo o Imagen de la Empresa")} </label>
                  <div className="client-logo-upload-box">
                    <div className="client-logo-preview">
                      {formData.foto_url ? (
                        <img src={formData.foto_url} alt="Vista previa" />
                      ) : (
                        <IonIcon icon={imageOutline} style={{ fontSize: '24px', color: '#94a3b8' }} />
                      )}
                    </div>
                    <div className="client-upload-input-wrap">
                      <span style={{ fontSize: '0.76rem', color: '#64748b', display: 'block' }}>{tr("Subir imagen desde tu dispositivo:")}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileChange(e, false)}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '10px' }}>
                    <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>{tr("O elige un logo corporativo sugerido:")}</span>
                    <div className="client-preset-logos">
                      {DEFAULT_CLIENT_LOGOS.map((url, i) => (
                        <div
                          key={i}
                          className={`client-preset-item ${formData.foto_url === url ? 'selected' : ''}`}
                          onClick={() => setFormData({ ...formData, foto_url: url })}
                        >
                          <img src={url} alt={`Sugerencia ${i + 1}`} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Razón Social / Empresa")}</label>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("País de Origen")}</label>
                    <IonInput
                      value={formData.pais}
                      placeholder="Ej. Perú, Japón, Dinamarca..."
                      onIonInput={(e) => setFormData({ ...formData, pais: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Clasificación")}</label>
                    <IonSelect
                      value={formData.tipo}
                      onIonChange={(e) => setFormData({ ...formData, tipo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Línea Naviera">{tr("Línea Naviera")}</IonSelectOption>
                      <IonSelectOption value="Cliente Minero">{tr("Cliente Minero")}</IonSelectOption>
                      <IonSelectOption value="Cliente Exportador">{tr("Exportador")}</IonSelectOption>
                      <IonSelectOption value="Agencia Aduanera">{tr("Agencia Aduanera")}</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Estado")}</label>
                    <IonSelect
                      value={formData.estado}
                      onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Activo">{tr("Activo")}</IonSelectOption>
                      <IonSelectOption value="Inactivo">{tr("Inactivo")}</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    {tr("Cancelar")} </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> {tr("Guardar Cliente")} </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 7. MODAL EDITAR CLIENTE CON ACTUALIZACIÓN DE IMAGEN */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
          initialBreakpoint={0.9}
          breakpoints={[0, 0.6, 0.9, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Editar Cliente")}</h2>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Actualización de ID #")}{editFormData.id}</span>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateCliente}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                {/* Subida de Imagen en Edición */}
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>
                    {tr("Actualizar Logotipo o Foto de la Empresa")} </label>
                  <div className="client-logo-upload-box">
                    <div className="client-logo-preview">
                      {editFormData.foto_url ? (
                        <img src={editFormData.foto_url} alt="Vista previa" />
                      ) : (
                        <IonIcon icon={imageOutline} style={{ fontSize: '24px', color: '#94a3b8' }} />
                      )}
                    </div>
                    <div className="client-upload-input-wrap">
                      <span style={{ fontSize: '0.76rem', color: '#64748b', display: 'block' }}>{tr("Subir nueva imagen:")}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileChange(e, true)}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '10px' }}>
                    <span style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>{tr("O elige de las sugerencias:")}</span>
                    <div className="client-preset-logos">
                      {DEFAULT_CLIENT_LOGOS.map((url, i) => (
                        <div
                          key={i}
                          className={`client-preset-item ${editFormData.foto_url === url ? 'selected' : ''}`}
                          onClick={() => setEditFormData({ ...editFormData, foto_url: url })}
                        >
                          <img src={url} alt={`Sugerencia ${i + 1}`} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Razón Social")}</label>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("País")}</label>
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
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Clasificación")}</label>
                    <IonSelect
                      value={editFormData.tipo}
                      onIonChange={(e) => setEditFormData({ ...editFormData, tipo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Línea Naviera">{tr("Línea Naviera")}</IonSelectOption>
                      <IonSelectOption value="Cliente Minero">{tr("Cliente Minero")}</IonSelectOption>
                      <IonSelectOption value="Cliente Exportador">{tr("Exportador")}</IonSelectOption>
                      <IonSelectOption value="Agencia Aduanera">{tr("Agencia Aduanera")}</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Estado")}</label>
                    <IonSelect
                      value={editFormData.estado}
                      onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Activo">{tr("Activo")}</IonSelectOption>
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

        {/* ========================================================
            MODAL ESCÁNER QR CON CÁMARA EN PANTALLA COMPLETA
            ======================================================== */}
        <IonModal
          isOpen={showQRModal}
          onDidDismiss={() => {
            detenerCamara();
            setShowQRModal(false);
          }}
          className="qr-fullscreen-modal"
        >
          <div className="qr-fs-container">
            {/* 1. Video en tiempo real capturado por la cámara */}
            <video
              ref={videoRef}
              className="qr-fs-video"
              playsInline
              muted
              autoPlay
            />

            {/* 2. Capa de oscurecimiento, visor y controles */}
            <div className="qr-fs-overlay">
              {/* Barra superior con botón volver y controles */}
              <div className="qr-fs-topbar">
                <button
                  type="button"
                  className="qr-fs-icon-btn close"
                  onClick={() => {
                    detenerCamara();
                    setShowQRModal(false);
                  }}
                  title={tr("Cerrar cámara")}
                >
                  <IonIcon icon={closeOutline} />
                </button>

                <div className="qr-fs-title-box">
                  <h3 className="qr-fs-title">{tr("Escáner QR")}</h3>
                </div>

                <div className="qr-fs-actions-top">
                  {hasTorch && (
                    <button
                      type="button"
                      className={`qr-fs-icon-btn ${torchOn ? 'active' : ''}`}
                      onClick={alternarLinterna}
                      title={tr("Linterna")}
                    >
                      <IonIcon icon={flashOutline} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="qr-fs-icon-btn"
                    onClick={alternarCamara}
                    title={tr("Alternar cámara frontal/trasera")}
                  >
                    <IonIcon icon={refreshOutline} />
                  </button>
                </div>
              </div>

              {/* Centro: Marco de enfoque con esquinas azules y láser animado */}
              <div className="qr-fs-target-wrap">
                <div className="qr-fs-target-box">
                  <div className="qr-corner top-left" />
                  <div className="qr-corner top-right" />
                  <div className="qr-corner bottom-left" />
                  <div className="qr-corner bottom-right" />
                  <div className="qr-fs-laser-line" />
                </div>
              </div>

              {/* Barra inferior: Únicamente 3 botones de prueba rápidos */}
              <div className="qr-fs-bottombar">
                <div className="qr-fs-pills-row">
                  {/* 1. Prueba por RUC */}
                  <button
                    type="button"
                    className="qr-fs-sim-pill"
                    onClick={() => procesarCodigoQR(clientes[0]?.ruc || '20100047218')}
                    title={tr("Probar por RUC")}
                  >
                    <span>RUC: {clientes[0]?.ruc || '20100047218'}</span>
                  </button>

                  {/* 2. Prueba por Matrícula */}
                  <button
                    type="button"
                    className="qr-fs-sim-pill"
                    onClick={() => procesarCodigoQR(naves[0]?.matricula || 'IMO 9529243')}
                    title={tr("Probar por Matrícula")}
                  >
                    <span>{tr("Matrícula:")} {naves[0]?.matricula || 'IMO 9529243'}</span>
                  </button>

                  {/* 3. Prueba Nave No Registrada */}
                  <button
                    type="button"
                    className="qr-fs-sim-pill"
                    style={{ borderColor: '#f59e0b', background: 'rgba(254, 243, 199, 0.22)', color: '#fef3c7' }}
                    onClick={() =>
                      procesarCodigoQR(
                        JSON.stringify({
                          matricula: 'IMO 9988771',
                          nombre_nave: 'PACIFIC HORIZON',
                        })
                      )
                    }
                    title={tr("Probar Nave No Registrada")}
                  >
                    <span>Nueva: IMO 9988771</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </IonModal>

        {/* ========================================================
            MODAL RESULTADO DE CLIENTE Y SU NAVIERA IDENTIFICADOS VÍA QR
            ======================================================== */}
        <IonModal
          isOpen={showScannedResultModal}
          onDidDismiss={() => setShowScannedResultModal(false)}
          className="pm-term-sheet-modal"
        >
          {scannedResult && (
            <div className="pm-term-modal-wrap">
              <div className="pm-term-modal-header">
                <div className="pm-term-modal-title-group">
                  <div className="pm-term-modal-icon-badge" style={{ background: '#ecfdf5', borderColor: '#a7f3d0', color: '#059669' }}>
                    <IonIcon icon={checkmarkCircleOutline} />
                  </div>
                  <div>
                    <h3 className="pm-term-modal-title">{tr("Cliente y Naviera Identificados")}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
                      {scannedResult.matchedBy === 'ambos' && (
                        <span className="pm-scanned-match-badge ambos">
                          <IonIcon icon={shieldCheckmarkOutline} />
                          {tr("Reconocido por RUC (")}{scannedResult.matchedRuc}) y Matrícula ({scannedResult.matchedMatricula})
                        </span>
                      )}
                      {scannedResult.matchedBy === 'matricula' && (
                        <span className="pm-scanned-match-badge matricula">
                          <IonIcon icon={boatOutline} />
                          {tr("Reconocido por Matrícula (Naviera):")} {scannedResult.matchedMatricula}
                        </span>
                      )}
                      {scannedResult.matchedBy === 'ruc' && (
                        <span className="pm-scanned-match-badge ruc">
                          <IonIcon icon={businessOutline} />
                          {tr("Reconocido por RUC:")} {scannedResult.matchedRuc}
                        </span>
                      )}
                      {(scannedResult.matchedBy === 'id' || !scannedResult.matchedBy) && (
                        <span className="pm-scanned-match-badge id">
                          <IonIcon icon={qrCodeOutline} />
                          {tr("Detectado por ID #")}{scannedResult.cliente.id}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="pm-term-close-btn"
                  onClick={() => setShowScannedResultModal(false)}
                  title={tr("Cerrar")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* Si se reconoció una nave específica por Matrícula o por el QR de la nave */}
              {scannedResult.naveSeleccionada && (
                <div className="pm-scanned-nave-highlight">
                  <div className="pm-scanned-nave-header">
                    <span className="pm-scanned-nave-tag">
                      <IonIcon icon={boatOutline} />
                      {tr("Nave Identificada por Matrícula")} </span>
                    <span className={`pm-nave-simple-status ${scannedResult.naveSeleccionada.estado_validacion.toLowerCase()}`}>
                      <span className="pm-status-dot" />
                      <span>{scannedResult.naveSeleccionada.estado_validacion}</span>
                    </span>
                  </div>

                  <div className="pm-scanned-nave-body">
                    <img
                      src={DEFAULT_SHIP_PHOTOS[scannedResult.naveSeleccionada.id_nave % DEFAULT_SHIP_PHOTOS.length]}
                      alt={scannedResult.naveSeleccionada.nombre_nave}
                      className="pm-scanned-nave-img"
                    />
                    <div className="pm-scanned-nave-info">
                      <h4 className="pm-scanned-nave-title">{scannedResult.naveSeleccionada.nombre_nave}</h4>
                      <span className="pm-scanned-nave-matricula-badge">
                        {tr("Matrícula:")} {scannedResult.naveSeleccionada.matricula}
                      </span>
                      <span className="pm-scanned-nave-details">
                        {scannedResult.naveSeleccionada.tipo_nave} &bull; Bandera: {scannedResult.naveSeleccionada.bandera} &bull; {scannedResult.naveSeleccionada.trb}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Ficha del Cliente Identificado */}
              <div className="pm-client-scanned-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <img
                    src={getClientLogo(scannedResult.cliente)}
                    alt={scannedResult.cliente.razon_social}
                    className="pm-client-logo-img"
                    style={{ width: '56px', height: '56px', borderRadius: '10px', objectFit: 'cover' }}
                  />
                  <div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                      {scannedResult.cliente.tipo}
                    </span>
                    <h4 style={{ margin: '2px 0', fontSize: '1.12rem', fontWeight: 800, color: '#0f172a' }}>
                      {scannedResult.cliente.razon_social}
                    </h4>
                    <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      RUC {scannedResult.cliente.ruc} &bull; Sede / País: {scannedResult.cliente.pais}
                    </span>
                  </div>
                </div>
              </div>

              {/* Su Respectiva Naviera y Flota de Naves */}
              <div className="pm-muelles-drawer-header" style={{ marginTop: '18px' }}>
                <div className="pm-muelles-drawer-title-group">
                  <div className="pm-muelles-icon-wrap">
                    <IonIcon icon={boatOutline} />
                  </div>
                  <h4 className="pm-muelles-drawer-title">
                    Su Respectiva Naviera & Flota ({scannedResult.naves.length} {tr("naves)")} </h4>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                {scannedResult.naves.length === 0 ? (
                  <div className="pm-flota-empty">{tr("No cuenta con embarcaciones registradas")}</div>
                ) : (
                  scannedResult.naves.map((n, idx) => {
                    const fotoNave = DEFAULT_SHIP_PHOTOS[idx % DEFAULT_SHIP_PHOTOS.length];
                    const isHighlighted = scannedResult.naveSeleccionada?.id_nave === n.id_nave;
                    return (
                      <div
                        key={n.id_nave}
                        className="pm-nave-simple-row"
                        style={isHighlighted ? { border: '1.5px solid #0c66e4', background: '#eff6ff' } : {}}
                      >
                        <img src={fotoNave} alt={n.nombre_nave} className="pm-nave-simple-thumb" />
                        <div className="pm-nave-simple-info">
                          <span className="pm-nave-simple-name">
                            {n.nombre_nave} {isHighlighted && <strong style={{ color: '#0c66e4', fontSize: '0.75rem' }}>(Escaneada)</strong>}
                          </span>
                          <span className="pm-nave-simple-matricula">{n.matricula}</span>
                        </div>
                        <span className={`pm-nave-simple-status ${n.estado_validacion.toLowerCase()}`}>
                          <span className="pm-status-dot" />
                          <span>{n.estado_validacion}</span>
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="pm-min-modal-footer">
                <button
                  type="button"
                  className="pm-btn-submit"
                  onClick={() => setShowScannedResultModal(false)}
                >
                  <IonIcon icon={checkmarkCircleOutline} />
                  <span>{tr("Ver en el Directorio")}</span>
                </button>
              </div>
            </div>
          )}
        </IonModal>

        {/* ========================================================
            MODAL FLOTA DE NAVES (DISEÑO LIMPIO Y SOBRIO ESTILO MUELLES)
            ======================================================== */}
        <IonModal
          isOpen={showFlotaModal}
          onDidDismiss={() => setShowFlotaModal(false)}
          className="pm-term-sheet-modal"
        >
          {empresaForFlota && (
            <div className="pm-term-modal-wrap">
              {/* Header Minimalista Estilo Muelles */}
              <div className="pm-term-modal-header">
                <div className="pm-term-modal-title-group">
                  <div className="pm-term-modal-icon-badge">
                    <IonIcon icon={boatOutline} />
                  </div>
                  <div>
                    <h3 className="pm-term-modal-title">{tr("Flota de Embarcaciones")}</h3>
                    <p className="pm-term-modal-sub">
                      {empresaForFlota.razon_social} &bull; RUC {empresaForFlota.ruc} &bull; {empresaForFlota.pais}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="pm-term-close-btn"
                  onClick={() => setShowFlotaModal(false)}
                  title={tr("Cerrar")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* Cabecera de la Sección con Botón Registrar Nave (Sin Filtros) */}
              <div className="pm-muelles-drawer-header">
                <div className="pm-muelles-drawer-title-group">
                  <div className="pm-muelles-icon-wrap">
                    <IonIcon icon={boatOutline} />
                  </div>
                  <h4 className="pm-muelles-drawer-title">
                    {tr("Embarcaciones Asignadas (")}{getNavesByCliente(empresaForFlota.id).length})
                  </h4>
                </div>
                <button
                  type="button"
                  className="pm-btn-add-muelle-header"
                  onClick={() => abrirCrearNave(empresaForFlota)}
                  title={tr("Registrar nueva nave para esta empresa")}
                >
                  <IonIcon icon={addOutline} />
                  <span>{tr("Registrar Nave")}</span>
                </button>
              </div>

              {/* Grilla de Naves Idéntica al Diseño de Muelles */}
              <div className="pm-muelles-grid">
                {getNavesByCliente(empresaForFlota.id).length === 0 ? (
                  <div style={{ padding: '32px 20px', textAlign: 'center', color: '#64748b', fontSize: '0.9rem', gridColumn: '1 / -1', background: '#f8fafc', borderRadius: '8px' }}>
                    {tr("No hay embarcaciones registradas para")} {empresaForFlota.razon_social}.
                  </div>
                ) : (
                  getNavesByCliente(empresaForFlota.id).map((n, idx) => {
                    const fotoNave = DEFAULT_SHIP_PHOTOS[idx % DEFAULT_SHIP_PHOTOS.length];
                    const isValidada = n.estado_validacion === 'Validada';
                    const isPendiente = n.estado_validacion === 'Pendiente';

                    return (
                      <div
                        className="pm-muelle-card"
                        key={n.id_nave}
                        onClick={() => abrirDetallesNave(n, empresaForFlota, fotoNave)}
                        title={tr("Clic para ver ficha técnica y validar nave")}
                      >
                        <div className="pm-muelle-left-info">
                          <img
                            src={fotoNave}
                            alt={n.nombre_nave}
                            className="pm-muelle-thumb"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80';
                            }}
                          />
                          <div className="pm-muelle-text-col">
                            <span className="pm-muelle-num-title">{n.nombre_nave}</span>
                            <span className="pm-nave-simple-matricula">{n.matricula}</span>
                            <span
                              className={`pm-muelle-status-pill ${
                                isValidada ? 'available' : isPendiente ? 'busy' : 'maintenance'
                              }`}
                            >
                              <span className="pm-status-dot" />
                              {n.estado_validacion}
                            </span>
                          </div>
                        </div>

                        <div className="pm-muelle-actions" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowFlotaModal(false);
                              void abrirRutaNave(n, empresaForFlota);
                            }}
                            style={{
                              padding: '5px 9px',
                              borderRadius: '8px',
                              border: '1px solid #bfdbfe',
                              background: '#eff6ff',
                              color: '#0c66e4',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                            title={t('Ver ruta marítima e historial de puertos de esta nave', 'View maritime route and port history for this vessel')}
                          >
                            <IonIcon icon={navigateOutline} style={{ fontSize: '13px' }} />
                            <span>{tr("Ver Ruta")}</span>
                          </button>

                          <button
                            type="button"
                            className="pm-muelle-dots-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setNavePopoverState({
                                show: true,
                                event: e.nativeEvent,
                                nave: n,
                                empresa: empresaForFlota,
                                foto: fotoNave,
                              });
                            }}
                            title={tr("Opciones de la nave")}
                          >
                            <IonIcon icon={ellipsisVerticalOutline} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </IonModal>

        {/* ========================================================
            MODAL REGISTRAR NUEVA NAVE (DISEÑO LIMPIO POSTMAN)
            ======================================================== */}
        <IonModal
          isOpen={showCreateNaveModal}
          onDidDismiss={() => setShowCreateNaveModal(false)}
          className="pm-term-sheet-modal"
        >
          <div className="pm-term-modal-wrap">
            <div className="pm-term-modal-header">
              <div className="pm-term-modal-title-group">
                <div className="pm-term-modal-icon-badge">
                  <IonIcon icon={boatOutline} />
                </div>
                <div>
                  <h3 className="pm-term-modal-title">{tr("Registrar Embarcación")}</h3>
                  <p className="pm-term-modal-sub">
                    {empresaForFlota?.razon_social} &bull; Se registrará como Pendiente
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="pm-term-close-btn"
                onClick={() => setShowCreateNaveModal(false)}
                title={tr("Cerrar")}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            <form onSubmit={handleCreateNave}>
              <div className="pm-form-group">
                <label className="pm-form-label">{tr("Nombre del Buque / Embarcación")}</label>
                <input
                  type="text"
                  value={naveFormData.nombre_nave}
                  onChange={(e) => setNaveFormData({ ...naveFormData, nombre_nave: e.target.value })}
                  placeholder="Ej. MAERSK VALENCIA"
                  className="pm-form-input"
                  required
                />
              </div>

              <div className="pm-form-row">
                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Matrícula / Código IMO")}</label>
                  <input
                    type="text"
                    value={naveFormData.matricula}
                    onChange={(e) => setNaveFormData({ ...naveFormData, matricula: e.target.value })}
                    placeholder="Ej. IMO 9732150"
                    className="pm-form-input"
                    required
                  />
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Tipo de Nave")}</label>
                  <select
                    value={naveFormData.tipo_nave}
                    onChange={(e) => setNaveFormData({ ...naveFormData, tipo_nave: e.target.value })}
                    className="pm-form-select"
                  >
                    <option value="Portacontenedores">{tr("Portacontenedores")}</option>
                    <option value="Granelero">{tr("Granelero")}</option>
                    <option value="Granelero Minero">{tr("Granelero Minero")}</option>
                    <option value="Tanquero / Petrolero">{tr("Tanquero / Petrolero")}</option>
                    <option value="Carga General">{tr("Carga General")}</option>
                    <option value="Barcaza Fluvial">{tr("Barcaza Fluvial")}</option>
                    <option value="Roll-On / Roll-Off">{tr("Roll-On / Roll-Off")}</option>
                    <option value="Remolcador">{tr("Remolcador")}</option>
                  </select>
                </div>
              </div>

              <div className="pm-form-row">
                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Bandera de Registro")}</label>
                  <input
                    type="text"
                    value={naveFormData.bandera}
                    onChange={(e) => setNaveFormData({ ...naveFormData, bandera: e.target.value })}
                    placeholder="Ej. Panamá, Liberia, Perú, Dinamarca"
                    className="pm-form-input"
                    required
                  />
                </div>

                <div className="pm-form-group">
                  <label className="pm-form-label">{tr("Capacidad (TRB)")}</label>
                  <input
                    type="text"
                    value={naveFormData.trb}
                    onChange={(e) => setNaveFormData({ ...naveFormData, trb: e.target.value })}
                    placeholder="Ej. 85,000 TRB"
                    className="pm-form-input"
                    required
                  />
                </div>
              </div>

              <div className="pm-form-group">
                <label className="pm-form-label">{tr("Fecha y Hora Estimada de Llegada")}</label>
                <input
                  type="datetime-local"
                  value={naveFormData.fecha_llegada}
                  onChange={(e) => setNaveFormData({ ...naveFormData, fecha_llegada: e.target.value })}
                  className="pm-form-input"
                  required
                />
              </div>

              <div className="pm-form-group">
                <label className="pm-form-label">{tr("Observaciones Iniciales")}</label>
                <input
                  type="text"
                  value={naveFormData.observaciones}
                  onChange={(e) => setNaveFormData({ ...naveFormData, observaciones: e.target.value })}
                  placeholder="Ej. Manifiesto presentado, pendiente inspección"
                  className="pm-form-input"
                />
              </div>

              <div className="pm-form-footer">
                <button
                  type="button"
                  className="pm-btn-cancel"
                  onClick={() => setShowCreateNaveModal(false)}
                >
                  {tr("Cancelar")} </button>
                <button type="submit" className="pm-btn-submit">
                  <IonIcon icon={saveOutline} />
                  <span>{tr("Guardar Embarcación")}</span>
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* ========================================================
            MODAL FICHA TÉCNICA DE LA NAVE (IDÉNTICO A MUELLES)
            ======================================================== */}
        <IonModal
          isOpen={showNaveDetailsModal}
          onDidDismiss={() => setShowNaveDetailsModal(false)}
          className="pm-term-sheet-modal"
        >
          {selectedNaveForDetails && (
            <div className="pm-min-modal-wrap">
              <div className="pm-min-modal-header">
                <div>
                  <h3 className="pm-min-modal-title">
                    {selectedNaveForDetails.nave.nombre_nave}
                  </h3>
                  <p className="pm-min-modal-sub">
                    {selectedNaveForDetails.empresa.razon_social} &bull; Matrícula {selectedNaveForDetails.nave.matricula}
                  </p>
                </div>
                <button
                  type="button"
                  className="pm-min-close-btn"
                  onClick={() => setShowNaveDetailsModal(false)}
                  title={tr("Cerrar")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* 1. SWITCH DE ESTADO DE VALIDACIÓN (PARTE SUPERIOR) */}
              <div className="pm-validation-switch-card">
                <div className="pm-switch-info">
                  <span className="pm-switch-title">{tr("Estado de Validación")}</span>
                  <span className={`pm-switch-status-text ${selectedNaveForDetails.nave.estado_validacion.toLowerCase()}`}>
                    {selectedNaveForDetails.nave.estado_validacion === 'Validada' ? (
                      <>
                        <IonIcon icon={shieldCheckmarkOutline} />
                        <span>{tr("Nave Validada")}</span>
                      </>
                    ) : selectedNaveForDetails.nave.estado_validacion === 'Rechazada' ? (
                      <>
                        <IonIcon icon={closeCircleOutline} />
                        <span>{tr("Nave Rechazada")}</span>
                      </>
                    ) : (
                      <>
                        <IonIcon icon={timeOutline} />
                        <span>{tr("Pendiente de Validación")}</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="pm-switch-controls-group">
                  <label className="pm-toggle-switch" title={tr("Alternar Estado de Validación")}>
                    <input
                      type="checkbox"
                      checked={selectedNaveForDetails.nave.estado_validacion === 'Validada'}
                      onChange={(e) => handleToggleValidation(e.target.checked)}
                    />
                    <span className="pm-toggle-slider" />
                  </label>
                </div>
              </div>

              {/* 2. QR EN EL CENTRO CON LA IMAGEN DE FONDO EN BLUR */}
              <div className="pm-min-photo-blur-banner">
                {/* Imagen de fondo con desenfoque (blur) */}
                <img
                  src={selectedNaveForDetails.foto}
                  alt={selectedNaveForDetails.nave.nombre_nave}
                  className="pm-min-photo-blur-bg"
                />
                <div className="pm-min-photo-blur-overlay" />

                {/* Código QR nítido en el centro */}
                <div className="pm-min-qr-center-box">
                  {detailsNaveQR ? (
                    <img
                      src={detailsNaveQR}
                      alt={`QR ${selectedNaveForDetails.nave.nombre_nave}`}
                      className="pm-min-qr-img"
                    />
                  ) : (
                    <div className="pm-min-qr-placeholder">
                      <IonIcon icon={qrCodeOutline} />
                      <span>{tr("Generando QR...")}</span>
                    </div>
                  )}
                  <div className="pm-min-qr-caption">
                    <IonIcon icon={qrCodeOutline} />
                    <span>{selectedNaveForDetails.nave.matricula}</span>
                  </div>
                </div>
              </div>

              <div className="pm-min-specs-list">

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Tipo de Nave")}</span>
                  <span className="pm-min-spec-val highlight">
                    {selectedNaveForDetails.nave.tipo_nave}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Bandera de Registro")}</span>
                  <span className="pm-min-spec-val">
                    {selectedNaveForDetails.nave.bandera}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Capacidad de Carga")}</span>
                  <span className="pm-min-spec-val highlight">
                    {selectedNaveForDetails.nave.trb}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Fecha Estimada de Llegada")}</span>
                  <span className="pm-min-spec-val">
                    {selectedNaveForDetails.nave.fecha_llegada}
                  </span>
                </div>

                {selectedNaveForDetails.nave.validado_por && (
                  <div className="pm-min-spec-row">
                    <span className="pm-min-spec-label">{tr("Validado por")}</span>
                    <span className="pm-min-spec-val highlight">
                      {selectedNaveForDetails.nave.validado_por}
                    </span>
                  </div>
                )}

                {selectedNaveForDetails.nave.observaciones && (
                  <div className="pm-min-spec-row">
                    <span className="pm-min-spec-label">{tr("Observaciones")}</span>
                    <span className="pm-min-spec-val">
                      {selectedNaveForDetails.nave.observaciones}
                    </span>
                  </div>
                )}
              </div>

              <div className="pm-min-modal-footer">
                <button
                  type="button"
                  className="pm-btn-cancel"
                  style={{ color: '#0c66e4', borderColor: '#bfdbfe', background: '#eff6ff' }}
                  onClick={() => {
                    const naveRef = selectedNaveForDetails.nave;
                    const empresaRef = selectedNaveForDetails.empresa;
                    setShowNaveDetailsModal(false);
                    void abrirRutaNave(naveRef, empresaRef);
                  }}
                >
                  <IonIcon icon={navigateOutline} />
                  <span>{tr("Ver Ruta Marítima")}</span>
                </button>

                {selectedNaveForDetails.nave.estado_validacion !== 'Validada' && (
                  <button
                    type="button"
                    className="pm-btn-submit"
                    onClick={() => {
                      validarNave(selectedNaveForDetails.nave.id_nave, 'Validada');
                      setShowNaveDetailsModal(false);
                    }}
                  >
                    <IonIcon icon={shieldCheckmarkOutline} />
                    <span>{tr("Validar Nave")}</span>
                  </button>
                )}

                {selectedNaveForDetails.nave.estado_validacion !== 'Rechazada' && (
                  <button
                    type="button"
                    className="pm-btn-cancel"
                    style={{ color: '#dc2626', borderColor: '#fca5a5' }}
                    onClick={() => {
                      const motivo = window.prompt('Motivo de rechazo (opcional):', 'Observación técnica o documental');
                      if (motivo !== null) {
                        validarNave(selectedNaveForDetails.nave.id_nave, 'Rechazada', motivo);
                        setShowNaveDetailsModal(false);
                      }
                    }}
                  >
                    <IonIcon icon={closeCircleOutline} />
                    <span>{tr("Rechazar")}</span>
                  </button>
                )}

                <button
                  type="button"
                  className="pm-min-btn-close"
                  onClick={() => setShowNaveDetailsModal(false)}
                >
                  {tr("Cerrar")} </button>
              </div>
            </div>
          )}
        </IonModal>

        {/* ========================================================
            POPOVER DE ACCIONES DE LA NAVE (ESTILO MUELLES)
            ======================================================== */}
        <IonPopover
          isOpen={navePopoverState.show}
          event={navePopoverState.event}
          onDidDismiss={() => setNavePopoverState({ show: false, event: undefined, nave: null, empresa: null, foto: '' })}
          dismissOnSelect={true}
        >
          <div style={{ padding: '6px', display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '200px', background: '#ffffff' }}>
            <button
              type="button"
              className="client-popover-item"
              onClick={() => {
                if (navePopoverState.nave && navePopoverState.empresa) {
                  abrirDetallesNave(navePopoverState.nave, navePopoverState.empresa, navePopoverState.foto);
                }
              }}
            >
              <IonIcon icon={eyeOutline} />
              <span>{tr("Ver Ficha Técnica")}</span>
            </button>

            <button
              type="button"
              className="client-popover-item"
              onClick={() => {
                if (navePopoverState.nave && navePopoverState.empresa) {
                  setShowFlotaModal(false);
                  void abrirRutaNave(navePopoverState.nave, navePopoverState.empresa);
                }
              }}
            >
              <IonIcon icon={navigateOutline} style={{ color: '#0c66e4' }} />
              <span>{tr("Ver Ruta Marítima")}</span>
            </button>

            {/* Opción para Compartir QR de la Nave y la Empresa */}
            <button
              type="button"
              className="client-popover-item"
              onClick={() => {
                if (navePopoverState.nave && navePopoverState.empresa) {
                  abrirCompartirQR(navePopoverState.nave, navePopoverState.empresa);
                }
              }}
            >
              <IonIcon icon={qrCodeOutline} style={{ color: '#0c66e4' }} />
              <span>{tr("Compartir Código QR")}</span>
            </button>

            {navePopoverState.nave?.estado_validacion !== 'Validada' && (
              <button
                type="button"
                className="client-popover-item"
                onClick={() => {
                  if (navePopoverState.nave) {
                    validarNave(navePopoverState.nave.id_nave, 'Validada');
                  }
                }}
              >
                <IonIcon icon={shieldCheckmarkOutline} style={{ color: '#059669' }} />
                <span>{tr("Validar Nave")}</span>
              </button>
            )}

            {navePopoverState.nave?.estado_validacion !== 'Pendiente' && (
              <button
                type="button"
                className="client-popover-item"
                onClick={() => {
                  if (navePopoverState.nave) {
                    validarNave(navePopoverState.nave.id_nave, 'Pendiente');
                  }
                }}
              >
                <IonIcon icon={timeOutline} style={{ color: '#d97706' }} />
                <span>{tr("Poner Pendiente")}</span>
              </button>
            )}

            {navePopoverState.nave?.estado_validacion !== 'Rechazada' && (
              <button
                type="button"
                className="client-popover-item"
                onClick={() => {
                  if (navePopoverState.nave) {
                    const motivo = window.prompt('Motivo de rechazo (opcional):', 'Observación técnica o documental');
                    if (motivo !== null) {
                      validarNave(navePopoverState.nave.id_nave, 'Rechazada', motivo);
                    }
                  }
                }}
              >
                <IonIcon icon={closeCircleOutline} style={{ color: '#dc2626' }} />
                <span>{tr("Rechazar Nave")}</span>
              </button>
            )}

            <button
              type="button"
              className="client-popover-item danger"
              onClick={() => {
                if (navePopoverState.nave) {
                  handleDeleteNave(navePopoverState.nave.id_nave);
                }
              }}
            >
              <IonIcon icon={trashOutline} />
              <span>{tr("Eliminar Nave")}</span>
            </button>
          </div>
        </IonPopover>

        {/* POPOVER DE OPCIONES DE EMPRESA */}
        <IonPopover
          isOpen={showClientPopover}
          event={popoverEvent}
          onDidDismiss={() => setShowClientPopover(false)}
        >
          <div style={{ padding: '6px', display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '190px', background: '#ffffff' }}>
            <button
              type="button"
              className="client-popover-item"
              onClick={() => {
                setShowClientPopover(false);
                if (popoverClient) abrirDetalle(popoverClient);
              }}
            >
              <IonIcon icon={businessOutline} />
              <span>{tr("Ver Ficha Comercial")}</span>
            </button>
            <button
              type="button"
              className="client-popover-item"
              onClick={() => {
                setShowClientPopover(false);
                if (popoverClient) abrirFlotaEmpresa(popoverClient);
              }}
            >
              <IonIcon icon={boatOutline} />
              <span>{tr("Gestionar Flota de Naves")}</span>
            </button>
            <button
              type="button"
              className="client-popover-item"
              onClick={() => {
                setShowClientPopover(false);
                if (popoverClient) abrirEditar(popoverClient);
              }}
            >
              <IonIcon icon={createOutline} />
              <span>{tr("Editar Empresa")}</span>
            </button>
            <button
              type="button"
              className="client-popover-item danger"
              onClick={() => {
                setShowClientPopover(false);
                if (popoverClient) handleDeleteCliente(popoverClient.id);
              }}
            >
              <IonIcon icon={trashOutline} />
              <span>{tr("Eliminar Empresa")}</span>
            </button>
          </div>
        </IonPopover>

        {/* ========================================================
            MODAL COMPARTIR CÓDIGO QR DE LA NAVE Y EMPRESA
            ======================================================== */}
        <IonModal
          isOpen={showShareQRModal}
          onDidDismiss={() => setShowShareQRModal(false)}
          className="pm-term-sheet-modal"
        >
          {shareQRData && (
            <div className="pm-term-modal-wrap">
              <div className="pm-term-modal-header">
                <div className="pm-term-modal-title-group">
                  <div className="pm-term-modal-icon-badge">
                    <IonIcon icon={qrCodeOutline} />
                  </div>
                  <div>
                    <h3 className="pm-term-modal-title">{tr("Código QR de la Embarcación")}</h3>
                    <p className="pm-term-modal-sub">
                      {tr("Escanea este código para consultar el cliente y su respectiva naviera")} </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="pm-term-close-btn"
                  onClick={() => setShowShareQRModal(false)}
                  title={tr("Cerrar")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* Tarjeta Resumen de la Empresa y la Nave */}
              <div className="pm-share-qr-card">
                <div className="pm-share-qr-empresa">
                  <span className="pm-share-qr-label">{tr("Empresa / Cliente Asociado")}</span>
                  <div className="pm-share-qr-empresa-name">{shareQRData.empresa.razon_social}</div>
                  <div className="pm-share-qr-empresa-sub">
                    RUC {shareQRData.empresa.ruc} &bull; Sede {shareQRData.empresa.pais} &bull; ID #{shareQRData.empresa.id}
                  </div>
                </div>

                <div className="pm-share-qr-nave">
                  <span className="pm-share-qr-label">{tr("Embarcación Asignada")}</span>
                  <div className="pm-share-qr-nave-name">{shareQRData.nave.nombre_nave}</div>
                  <div className="pm-share-qr-nave-sub">
                    <span>{shareQRData.nave.matricula}</span>
                    <span className="pm-sep">&bull;</span>
                    <span>{shareQRData.nave.tipo_nave}</span>
                    <span className="pm-sep">&bull;</span>
                    <span className={`pm-nave-simple-status ${shareQRData.nave.estado_validacion.toLowerCase()}`}>
                      <span className="pm-status-dot" />
                      {shareQRData.nave.estado_validacion}
                    </span>
                  </div>
                </div>
              </div>

              {/* Visor Central del Código QR Generado */}
              <div className="pm-share-qr-center">
                <div className="pm-share-qr-frame">
                  <img
                    src={shareQRData.qrImageUrl}
                    alt={`Código QR ${shareQRData.nave.nombre_nave}`}
                    className="pm-share-qr-img"
                  />
                </div>
                <div className="pm-share-qr-hint">
                  {tr("Apunta con el escáner QR de ENAPU para identificar automáticamente a este cliente y su flota.")} </div>
              </div>

              {/* Botones de Acción: Copiar, Descargar y Compartir */}
              <div className="pm-share-qr-actions">
                <button
                  type="button"
                  className="pm-btn-cancel"
                  onClick={copiarDatosQR}
                  title={tr("Copiar datos del QR al portapapeles")}
                >
                  <IonIcon icon={copyOutline} />
                  <span>{tr("Copiar Datos")}</span>
                </button>

                <button
                  type="button"
                  className="pm-btn-cancel"
                  onClick={descargarImagenQR}
                  title={tr("Descargar imagen PNG del QR")}
                >
                  <IonIcon icon={downloadOutline} />
                  <span>{tr("Descargar PNG")}</span>
                </button>

                <button
                  type="button"
                  className="pm-btn-submit"
                  onClick={compartirNaveQR}
                  title={tr("Compartir código QR")}
                >
                  <IonIcon icon={shareSocialOutline} />
                  <span>{tr("Compartir")}</span>
                </button>
              </div>
            </div>
          )}
        </IonModal>

        {/* ========================================================
            MODAL VER RUTA E HISTORIAL MARÍTIMO-FLUVIAL (DESDE POSTGRESQL)
            ======================================================== */}
        <IonModal
          isOpen={showRutaModal}
          onDidDismiss={() => setShowRutaModal(false)}
          style={
            {
              '--width': '100%',
              '--height': '100%',
              '--max-width': '100%',
              '--max-height': '100%',
              '--border-radius': '0px',
            } as React.CSSProperties
          }
        >
          <IonHeader className="ion-no-border">
            <div
              style={{
                background: '#ffffff',
                borderBottom: '1px solid #e2e8f0',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    color: '#0c66e4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '21px',
                    flexShrink: 0,
                  }}
                >
                  <IonIcon icon={mapOutline} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                    {t('Ruta Marítima e Historial de Puertos', 'Maritime Route & Port History')}
                  </div>
                  <h2 style={{ margin: '1px 0 0', fontSize: '1.08rem', fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {rutaNave?.nombre_nave || rutaCliente?.razon_social}
                  </h2>
                  {rutaNave && (
                    <div style={{ fontSize: '0.76rem', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {rutaNave.matricula} &bull; {rutaNave.tipo_nave} &bull; {rutaNave.bandera} &bull; {rutaCliente?.razon_social}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRutaModal(false)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  color: '#475569',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
                aria-label={tr("Cerrar ruta")}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>
          </IonHeader>

          <IonContent fullscreen style={{ '--background': '#f1f5f9' } as React.CSSProperties}>
            <div style={{ maxWidth: '720px', margin: '0 auto', padding: '16px 16px 48px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {(() => {
                const stopsVisibles = rutaItems;
                const totalDias = stopsVisibles.reduce(
                  (sum, s) => sum + (Number(s.dias_travesia) || 0),
                  0
                );
                const totalMillas = stopsVisibles.reduce(
                  (sum, s) => sum + (Number(s.distancia_nm) || 0),
                  0
                );
                const portsTrail = stopsVisibles
                  .map((s) => (s.codigo_puerto ? `${s.puerto_nombre} (${s.codigo_puerto})` : s.puerto_nombre))
                  .join(' -> ');

                return (
                  <>
                    {/* Card Resumen de Travesía de la Flota */}
                    <div
                      style={{
                        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
                        borderRadius: '16px',
                        padding: '16px 18px',
                        color: '#ffffff',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        boxShadow: '0 6px 18px rgba(15, 23, 42, 0.14)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {t('Historial de Puertos de la Embarcación', 'Vessel Port Call History')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAddEscalaForm((prev) => !prev)}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255,255,255,0.28)',
                            background: 'rgba(255,255,255,0.12)',
                            color: '#ffffff',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <IonIcon icon={addOutline} />
                          <span>{showAddEscalaForm ? tr("Cerrar") : t('Agregar Escala', 'Add Port Call')}</span>
                        </button>
                      </div>

                      <div style={{ fontSize: '0.95rem', fontWeight: 800, lineHeight: 1.4 }}>
                        {portsTrail || t('Sin escalas registradas', 'No port calls recorded')}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 11px' }}>
                          <div style={{ fontSize: '0.67rem', color: '#bfdbfe', fontWeight: 600, textTransform: 'uppercase' }}>{tr("Días de Viaje")}</div>
                          <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: '2px' }}>{totalDias} {tr("días")}</div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 11px' }}>
                          <div style={{ fontSize: '0.67rem', color: '#bfdbfe', fontWeight: 600, textTransform: 'uppercase' }}>{tr("Puertos")}</div>
                          <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: '2px' }}>{stopsVisibles.length} {t('escalas', 'calls')}</div>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 11px' }}>
                          <div style={{ fontSize: '0.67rem', color: '#bfdbfe', fontWeight: 600, textTransform: 'uppercase' }}>{tr("Distancia")}</div>
                          <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: '2px' }}>{totalMillas.toLocaleString()} mn</div>
                        </div>
                      </div>
                    </div>

                    {/* Formulario para agregar nueva escala real a PostgreSQL */}
                    {showAddEscalaForm && (
                      <form
                        onSubmit={handleAgregarEscalaRuta}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #bfdbfe',
                          borderRadius: '14px',
                          padding: '16px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>
                          {t('Registrar Nueva Escala de la Nave', 'Register New Port Call')}
                        </strong>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <input
                            type="text"
                            placeholder={tr("Puerto (ej. Puerto de Osaka) *")}
                            value={escalaForm.puerto_nombre}
                            onChange={(e) => setEscalaForm({ ...escalaForm, puerto_nombre: e.target.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem' }}
                            required
                          />
                          <input
                            type="text"
                            placeholder={tr("País (ej. Japón) *")}
                            value={escalaForm.pais}
                            onChange={(e) => setEscalaForm({ ...escalaForm, pais: e.target.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem' }}
                            required
                          />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                              {t('Fecha y hora de arribo', 'Arrival date & time')}
                            </label>
                            <input
                              type="datetime-local"
                              value={escalaForm.fecha_arribo}
                              onChange={(e) => setEscalaForm({ ...escalaForm, fecha_arribo: e.target.value })}
                              style={{ width: '100%', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem' }}
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: '#475569', marginBottom: '4px' }}>
                              {t('Fecha y hora de zarpe', 'Departure date & time')}
                            </label>
                            <input
                              type="datetime-local"
                              value={escalaForm.fecha_zarpe}
                              onChange={(e) => setEscalaForm({ ...escalaForm, fecha_zarpe: e.target.value })}
                              style={{ width: '100%', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem' }}
                            />
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                          <input
                            type="text"
                            placeholder="Código (ej. JPOSA)"
                            value={escalaForm.codigo_puerto}
                            onChange={(e) => setEscalaForm({ ...escalaForm, codigo_puerto: e.target.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem' }}
                          />
                          <input
                            type="number"
                            min="0"
                            placeholder={tr("Días tramo")}
                            value={escalaForm.dias_travesia}
                            onChange={(e) => setEscalaForm({ ...escalaForm, dias_travesia: e.target.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem' }}
                          />
                          <input
                            type="number"
                            min="0"
                            placeholder={tr("Millas mn")}
                            value={escalaForm.distancia_nm}
                            onChange={(e) => setEscalaForm({ ...escalaForm, distancia_nm: e.target.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem' }}
                          />
                        </div>
                        <select
                          value={escalaForm.estado_escala}
                          onChange={(e) => setEscalaForm({ ...escalaForm, estado_escala: e.target.value })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem', background: '#ffffff' }}
                        >
                          <option value="Origen">{t('Origen', 'Origin')}</option>
                          <option value="Escala Completada">{t('Escala Completada', 'Completed Port Call')}</option>
                          <option value="En Tránsito">{t('En Tránsito', 'In Transit')}</option>
                          <option value="Destino ENAPU">{t('Destino ENAPU', 'ENAPU Destination')}</option>
                        </select>
                        <input
                          type="text"
                          placeholder={tr("Actividad (ej. Descarga de contenedores)")}
                          value={escalaForm.actividad}
                          onChange={(e) => setEscalaForm({ ...escalaForm, actividad: e.target.value })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem' }}
                        />
                        <button
                          type="submit"
                          disabled={savingEscala}
                          style={{
                            height: '40px',
                            borderRadius: '10px',
                            border: 'none',
                            background: '#0c66e4',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.86rem',
                            cursor: 'pointer',
                          }}
                        >
                          {savingEscala ? t('Guardando...', 'Saving...') : t('Guardar Escala en PostgreSQL', 'Save Port Call')}
                        </button>
                      </form>
                    )}

                    {/* Timeline de Escalas y Movimientos */}
                    {loadingRuta ? (
                      <div style={{ textAlign: 'center', padding: '36px 16px', background: '#ffffff', borderRadius: '14px', color: '#64748b' }}>
                        {tr("Cargando historial de ruta desde PostgreSQL...")} </div>
                    ) : stopsVisibles.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '32px 16px', background: '#ffffff', borderRadius: '14px', color: '#64748b' }}>
                        {tr("No se encontraron escalas para esta selección.")} </div>
                    ) : (
                      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: '0px' }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: '14px' }}>
                          {t('Cronología de Puertos y Fechas', 'Port & Date Timeline')}
                        </div>
                        {stopsVisibles.map((stop, idx) => {
                          const isLast = idx === stopsVisibles.length - 1;
                          const isDestino = stop.estado_escala.toLowerCase().includes('destino');
                          const isOrigen = stop.estado_escala.toLowerCase().includes('origen');
                          const dotColor = isDestino ? '#16a34a' : isOrigen ? '#0c66e4' : '#475569';
                          const estadiaText = calcEstadiaLabel(stop.fecha_arribo, stop.fecha_zarpe);

                          return (
                            <div
                              key={stop.id_ruta}
                              style={{
                                display: 'flex',
                                gap: '14px',
                                position: 'relative',
                                paddingBottom: isLast ? '0px' : '18px',
                              }}
                            >
                              {/* Conector vertical */}
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: '28px' }}>
                                <div
                                  style={{
                                    width: '28px',
                                    height: '28px',
                                    borderRadius: '999px',
                                    background: isDestino ? '#dcfce7' : isOrigen ? '#dbeafe' : '#f1f5f9',
                                    border: `2px solid ${dotColor}`,
                                    color: dotColor,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '0.74rem',
                                    fontWeight: 800,
                                    zIndex: 1,
                                  }}
                                >
                                  {stop.orden_escala}
                                </div>
                                {!isLast && (
                                  <div
                                    style={{
                                      width: '2px',
                                      flex: 1,
                                      minHeight: '24px',
                                      background: '#cbd5e1',
                                      marginTop: '4px',
                                    }}
                                  />
                                )}
                              </div>

                              {/* Contenido de la Escala */}
                              <div
                                style={{
                                  flex: 1,
                                  minWidth: 0,
                                  background: isDestino ? '#f0fdf4' : '#f8fafc',
                                  border: isDestino ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                                  borderRadius: '12px',
                                  padding: '12px 14px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '6px',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.25 }}>
                                      {stop.puerto_nombre}
                                    </div>
                                    <div style={{ fontSize: '0.76rem', color: '#475569', fontWeight: 600, marginTop: '2px' }}>
                                      {stop.pais}
                                      {stop.codigo_puerto ? ` · ${stop.codigo_puerto}` : ''}
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span
                                      style={{
                                        fontSize: '0.68rem',
                                        fontWeight: 700,
                                        padding: '3px 9px',
                                        borderRadius: '999px',
                                        background: isDestino ? '#dcfce7' : isOrigen ? '#dbeafe' : '#ffffff',
                                        color: isDestino ? '#15803d' : isOrigen ? '#0c66e4' : '#475569',
                                        border: isDestino ? '1px solid #86efac' : isOrigen ? '1px solid #93c5fd' : '1px solid #cbd5e1',
                                        flexShrink: 0,
                                      }}
                                    >
                                      {stop.estado_escala}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => void handleEliminarEscalaRuta(stop.id_ruta)}
                                      title={t('Eliminar escala', 'Delete port call')}
                                      style={{
                                        width: '26px',
                                        height: '26px',
                                        borderRadius: '7px',
                                        border: '1px solid #fecaca',
                                        background: '#fef2f2',
                                        color: '#dc2626',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                        flexShrink: 0,
                                      }}
                                    >
                                      <IonIcon icon={trashOutline} style={{ fontSize: '13px' }} />
                                    </button>
                                  </div>
                                </div>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '0.73rem' }}>
                                  <span style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '2px 8px', fontWeight: 700, color: '#0f172a' }}>
                                    {stop.dias_travesia > 0 ? `+${stop.dias_travesia} días de tramo` : 'Zarpe inicial'}
                                  </span>
                                  {stop.distancia_nm > 0 && (
                                    <span style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '2px 8px', fontWeight: 600, color: '#0c66e4' }}>
                                      {stop.distancia_nm.toLocaleString()} mn
                                    </span>
                                  )}
                                  {estadiaText && (
                                    <span style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '2px 8px', fontWeight: 600, color: '#0f766e' }}>
                                      {estadiaText}
                                    </span>
                                  )}
                                  <span style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '2px 8px', color: '#475569' }}>
                                    {tr("Arribo:")} {formatRutaFecha(stop.fecha_arribo)}
                                  </span>
                                  <span style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '2px 8px', color: '#475569' }}>
                                    {stop.fecha_zarpe
                                      ? `${tr("Zarpe:")} ${formatRutaFecha(stop.fecha_zarpe)}`
                                      : t('Estado: En puerto actual', 'Status: Currently in port')}
                                  </span>
                                </div>

                                {stop.actividad && (
                                  <div style={{ fontSize: '0.78rem', color: '#334155', lineHeight: 1.4 }}>
                                    {stop.actividad}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </IonContent>
        </IonModal>

        {/* 8. TOAST NOTIFICADOR */}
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
