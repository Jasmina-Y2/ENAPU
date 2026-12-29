import React, { useEffect, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonLabel,
  IonMenuButton,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
  IonSpinner,
  IonBadge,
  IonSearchbar,
  IonButton,
  IonIcon,
  IonModal,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonPopover,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  personCircleOutline,
  shieldCheckmarkOutline,
  personOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  ellipsisVerticalOutline,
  funnelOutline,
  mailOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  keyOutline,
  businessOutline,
  globeOutline,
  layersOutline,
  checkboxOutline,
  eyeOutline,
  eyeOffOutline,
  boatOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import {
  ENAPU_SIDEBAR_MENUS,
  getDefaultMenusForRole,
  useAuth,
  VerificacionDoc,
  VerificacionDocItem,
} from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import PdfViewer from '../components/PdfViewer';
import {
  dataUrlToBlobUrl,
  loadVerificationFileData,
  loadVerificationSlotData,
} from '../utils/docStorage';
import { useLocation } from 'react-router-dom';
import './Usuarios.css';

interface Usuario {
  id_usuario: number;
  id_persona?: number;
  nombres_apellidos: string;
  nombre_usuario: string;
  correo: string;
  rol: string;
  estado: string;
  terminal_nombre?: string;
  acceso_sedes?: string;
  sedes_asignadas?: number[];
  terminales_nombres?: string[];
  foto_url?: string;
  tipo_cuenta?: string;
  tipo_persona?: string;
  tipo_documento?: string;
  numero_documento?: string;
  razon_social?: string;
  empresa_id?: string;
  empresa_nombre?: string;
  ruc?: string;
  dni?: string;
  documento_verificacion?: VerificacionDoc;
  verificacion_estado?: string;
  verificacion_fecha?: string;
  verificacion_revision_fecha?: string;
  verificacion_respuesta_fecha?: string;
  verificacion_motivo?: string;
}

const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
];

const DEFAULT_TERMINALES = [
  { id_terminal: 1, nombre: 'Terminal Portuario de Ilo', departamento: 'Moquegua', tipo_via: 'Marítimo' },
  { id_terminal: 2, nombre: 'Terminal Portuario de Yurimaguas', departamento: 'Loreto', tipo_via: 'Fluvial' },
  { id_terminal: 3, nombre: 'Terminal Portuario de Iquitos', departamento: 'Loreto', tipo_via: 'Fluvial' },
  { id_terminal: 4, nombre: 'Terminal Portuario de Salaverry', departamento: 'La Libertad', tipo_via: 'Marítimo' },
  { id_terminal: 5, nombre: 'Terminal Portuario del Callao', departamento: 'Callao', tipo_via: 'Marítimo' },
  { id_terminal: 6, nombre: 'Terminal Portuario de Matarani', departamento: 'Arequipa', tipo_via: 'Marítimo' },
];

const ENAPU_ROLES = [
  { value: 'Operador de Muelle', label: 'Operador de Muelle (Trabajador Portuario)' },
  { value: 'Operador', label: 'Operador de Campo' },
  { value: 'Jefe de Terminal', label: 'Jefe de Terminal' },
  { value: 'Analista de Operaciones y Finanzas', label: 'Analista de Operaciones y Finanzas' },
  { value: 'Supervisor', label: 'Supervisor' },
  { value: 'Administrador', label: 'Administrador' },
];

const USER_CARD_BANNERS = [
  'linear-gradient(135deg, #0c66e4 0%, #2563eb 50%, #38bdf8 100%)',
  'linear-gradient(135deg, #1e3a8a 0%, #0c66e4 50%, #06b6d4 100%)',
  'linear-gradient(135deg, #0f172a 0%, #1e40af 60%, #3b82f6 100%)',
  'linear-gradient(135deg, #0369a1 0%, #0284c7 50%, #38bdf8 100%)',
  'linear-gradient(135deg, #1d4ed8 0%, #4338ca 60%, #6366f1 100%)',
  'linear-gradient(135deg, #0284c7 0%, #0c66e4 50%, #4f46e5 100%)',
];

const Usuarios: React.FC = () => {
  const { t, tr } = useLanguage();
  const location = useLocation();
  const rawTipoParam = new URLSearchParams(location.search).get('tipo');
  const activeSectionTipo: 'enapu' | 'empresas' | 'flotas' | null =
    rawTipoParam === 'enapu' || rawTipoParam === 'empresas' || rawTipoParam === 'flotas'
      ? rawTipoParam
      : null;

  const {
    user: currentUser,
    registeredAccounts,
    setAccountEstadoByAdmin,
    setAccountDecisionByAdmin,
    refreshCurrentUser,
  } = useAuth();
  const isCurrentUserAdmin =
    currentUser?.rol === 'Administrador' ||
    currentUser?.rol === 'ADMIN' ||
    currentUser?.rol === 'SuperAdmin';
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [activeFilter, setActiveFilter] = useState<
    'todos' | 'empresas_pendientes' | 'empresas_rechazadas'
  >('todos');
  const [tipoUsuarioFilter, setTipoUsuarioFilter] = useState<
    'todos' | 'enapu' | 'empresas' | 'flotas'
  >(() => activeSectionTipo || 'todos');

  useEffect(() => {
    if (activeSectionTipo) {
      setTipoUsuarioFilter(activeSectionTipo);
      setActiveFilter('todos');
    } else {
      setTipoUsuarioFilter('todos');
    }
  }, [activeSectionTipo]);
  const [activeDocSlot, setActiveDocSlot] = useState<
    'fichaRuc' | 'vigenciaPoder' | 'dniRepresentante' | 'general'
  >('fichaRuc');
  const [adminChecklist, setAdminChecklist] = useState<{
    rucValido: boolean;
    vigenciaValida: boolean;
    dniCoincide: boolean;
  }>({ rucValido: false, vigenciaValida: false, dniCoincide: false });
  const [adminMotivoInput, setAdminMotivoInput] = useState<string>('');
  const [selectedDocUrl, setSelectedDocUrl] = useState<string>('');
  const [selectedDocIsPdf, setSelectedDocIsPdf] = useState<boolean>(false);
  const [loadingDocPreview, setLoadingDocPreview] = useState<boolean>(false);
  const [decidingEmpresa, setDecidingEmpresa] = useState<'Aprobada' | 'Rechazada' | null>(null);
  const [togglingEstado, setTogglingEstado] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modales
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showCreatePass, setShowCreatePass] = useState<boolean>(false);
  const [creatingUser, setCreatingUser] = useState<boolean>(false);
  const [createSedes, setCreateSedes] = useState<number[]>([1]);
  const [createMenus, setCreateMenus] = useState<string[]>(() => getDefaultMenusForRole('Operador de Muelle'));

  // Modal de Privilegios (Sedes y Menús)
  const [showPermisosModal, setShowPermisosModal] = useState<boolean>(false);
  const [terminalesDisponibles, setTerminalesDisponibles] = useState<any[]>([]);
  const [sedesSeleccionadas, setSedesSeleccionadas] = useState<number[]>([]);
  const [permisosMenus, setPermisosMenus] = useState<string[]>([]);
  const [loadingPermisos, setLoadingPermisos] = useState<boolean>(false);
  const [guardandoPermisos, setGuardandoPermisos] = useState<boolean>(false);

  // Popover de tres puntos para opciones de usuario
  const [showUserPopover, setShowUserPopover] = useState<boolean>(false);
  const [popoverEvent, setPopoverEvent] = useState<any>(null);
  const [popoverUser, setPopoverUser] = useState<Usuario | null>(null);

  // Formulario Crear
  const [formData, setFormData] = useState({
    tipo_persona: 'ENAPU',
    numero_documento: '',
    nombres_apellidos: '',
    nombre_usuario: '',
    correo: '',
    clave_hash: '',
    rol: 'Operador de Muelle',
    estado: 'Activo',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<Usuario>({
    id_usuario: 0,
    nombres_apellidos: '',
    nombre_usuario: '',
    correo: '',
    rol: 'Operador',
    estado: 'Activo',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const cargarUsuarios = async () => {
    setLoading(true);
    setError(null);
    const localExtras: Usuario[] = registeredAccounts.map((acc) => ({
      id_usuario: acc.id_usuario,
      nombres_apellidos: acc.nombres_apellidos,
      nombre_usuario: acc.nombre_usuario,
      correo: acc.correo,
      rol: acc.rol,
      estado: acc.estado,
      terminal_nombre: acc.terminal_nombre,
      foto_url: acc.foto_url,
      tipo_cuenta: acc.tipo_cuenta,
      tipo_persona: acc.tipo_persona,
      tipo_documento: acc.tipo_documento,
      numero_documento: acc.numero_documento || acc.ruc || acc.dni,
      ruc: acc.ruc,
      dni: acc.dni,
      documento_verificacion: acc.documento_verificacion,
      verificacion_estado: acc.verificacion_estado,
      verificacion_fecha: acc.verificacion_fecha,
      verificacion_revision_fecha: acc.verificacion_revision_fecha,
      verificacion_respuesta_fecha: acc.verificacion_respuesta_fecha,
      verificacion_motivo: acc.verificacion_motivo,
    }));

    try {
      const response = await fetch(ENDPOINTS.USUARIO);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        const backendIds = new Set(json.data.map((u: any) => u.id_usuario));
        const backendUsernames = new Set(
          json.data.map((u: any) => String(u.nombre_usuario || '').toLowerCase())
        );
        const merged = [
          ...localExtras.filter(
            (l) =>
              !backendIds.has(l.id_usuario) &&
              !backendUsernames.has(String(l.nombre_usuario || '').toLowerCase())
          ),
          ...json.data,
        ];
        setUsuarios(merged);
      } else if (localExtras.length > 0) {
        setUsuarios(localExtras);
      } else {
        setError('No se pudo obtener la lista de usuarios');
      }
    } catch (err: any) {
      if (localExtras.length > 0) {
        setUsuarios(localExtras);
      } else {
        setError(`Error de conexión: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, [registeredAccounts.length]);

  useEffect(() => {
    fetch(ENDPOINTS.TERMINAL)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && Array.isArray(res.data) && res.data.length > 0) {
          setTerminalesDisponibles(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const getActiveDocEntry = (
    doc: VerificacionDoc | undefined | null,
    slot: 'fichaRuc' | 'vigenciaPoder' | 'dniRepresentante' | 'general'
  ): {
    key: 'fichaRuc' | 'vigenciaPoder' | 'dniRepresentante' | 'general';
    label: string;
    item: VerificacionDocItem;
  } | null => {
    if (!doc) return null;
    const slots: Array<{ key: 'fichaRuc' | 'vigenciaPoder' | 'dniRepresentante'; label: string }> = [
      { key: 'fichaRuc', label: '1. Ficha RUC (SUNAT)' },
      { key: 'vigenciaPoder', label: '2. Vigencia de Poder (SUNARP)' },
      { key: 'dniRepresentante', label: '3. DNI Representante Legal' },
    ];
    if (slot !== 'general' && doc[slot]) {
      const found = slots.find((s) => s.key === slot)!;
      return { key: slot, label: found.label, item: doc[slot]! };
    }
    const firstPresent = slots.find((s) => Boolean(doc[s.key]));
    if (firstPresent) {
      return { key: firstPresent.key, label: firstPresent.label, item: doc[firstPresent.key]! };
    }
    return { key: 'general', label: 'Documento de Verificación', item: doc };
  };

  useEffect(() => {
    let active = true;
    let blobUrl: string | null = null;
    const loadSelectedDoc = async () => {
      const activeEntry = getActiveDocEntry(selectedUser?.documento_verificacion, activeDocSlot);
      if (!activeEntry || !selectedUser) {
        if (active) {
          setSelectedDocUrl('');
          setSelectedDocIsPdf(false);
          setLoadingDocPreview(false);
        }
        return;
      }
      const docItem = activeEntry.item;
      const isPdf =
        docItem.tipoArchivo === 'application/pdf' ||
        docItem.nombreArchivo.toLowerCase().endsWith('.pdf');
      if (active) {
        setSelectedDocIsPdf(isPdf);
        setSelectedDocUrl('');
        setLoadingDocPreview(true);
      }
      try {
        if (docItem.url) {
          if (active) setSelectedDocUrl(docItem.url);
          return;
        }
        let raw = docItem.dataUrl || null;
        if (!raw && activeEntry.key !== 'general') {
          raw = await loadVerificationSlotData(selectedUser.id_usuario, activeEntry.key);
        }
        if (!raw) {
          raw = await loadVerificationFileData(selectedUser.id_usuario);
        }
        if (!active || !raw) return;
        if (isPdf && raw.startsWith('data:')) {
          blobUrl = dataUrlToBlobUrl(raw, 'application/pdf');
          setSelectedDocUrl(blobUrl || raw);
        } else {
          setSelectedDocUrl(raw);
        }
      } finally {
        if (active) setLoadingDocPreview(false);
      }
    };
    loadSelectedDoc();
    return () => {
      active = false;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [selectedUser, activeDocSlot]);

  const handleToggleEstadoCuenta = async (u: Usuario) => {
    if (!isCurrentUserAdmin) {
      notificar(tr("Solo el Administrador puede activar o desactivar cuentas."));
      return;
    }
    setTogglingEstado(true);
    try {
      const nuevoEstado: 'Activo' | 'Inactivo' = u.estado === 'Activo' ? 'Inactivo' : 'Activo';
      const today = new Date().toISOString().split('T')[0];
      setAccountEstadoByAdmin(u.id_usuario, nuevoEstado);
      setUsuarios((prev) =>
        prev.map((item) =>
          item.id_usuario === u.id_usuario
            ? {
                ...item,
                estado: nuevoEstado,
                verificacion_estado: nuevoEstado === 'Activo' ? 'Aprobada' : item.verificacion_estado,
                verificacion_respuesta_fecha: nuevoEstado === 'Activo' ? today : item.verificacion_respuesta_fecha,
              }
            : item
        )
      );
      setSelectedUser((prev) =>
        prev && prev.id_usuario === u.id_usuario
          ? {
              ...prev,
              estado: nuevoEstado,
              verificacion_estado: nuevoEstado === 'Activo' ? 'Aprobada' : prev.verificacion_estado,
              verificacion_respuesta_fecha: nuevoEstado === 'Activo' ? today : prev.verificacion_respuesta_fecha,
            }
          : prev
      );

      try {
        await fetch(`${ENDPOINTS.USUARIO}/${u.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            estado: nuevoEstado,
            activado_por_enapu: nuevoEstado === 'Activo',
            verificacion_estado: nuevoEstado === 'Activo' ? 'Aprobada' : undefined,
            verificacion_respuesta_fecha: nuevoEstado === 'Activo' ? today : undefined,
          }),
        });
      } catch {
        // Actualización local aplicada
      }

      notificar(
        nuevoEstado === 'Activo'
          ? `Cuenta "${u.nombres_apellidos}" activada por ENAPU S.A.`
          : `Cuenta "${u.nombres_apellidos}" marcada como Inactiva.`
      );
    } finally {
      setTogglingEstado(false);
    }
  };

  const handleDecisionEmpresa = async (u: Usuario, decision: 'Aprobada' | 'Rechazada') => {
    if (!isCurrentUserAdmin) {
      notificar(tr("Solo el Administrador puede aprobar o rechazar empresas."));
      return;
    }

    const isApproved = decision === 'Aprobada';
    if (!isApproved && u.verificacion_estado === 'Rechazada') {
      notificar(tr("Esta empresa ya fue rechazada anteriormente. No se puede volver a rechazar; solo puedes volver a activarla."));
      return;
    }

    setDecidingEmpresa(decision);
    try {
      const today = new Date().toISOString().split('T')[0];
      const trimmedMotivo = adminMotivoInput.trim();
      const motivo: string | null = isApproved
        ? trimmedMotivo || null
        : trimmedMotivo || 'Documentación incompleta o no válida. Rechazado por el Administrador.';

      const nuevoEstado = isApproved ? 'Activo' : 'Desactivado';
      const updatedDoc: VerificacionDoc | undefined = u.documento_verificacion
        ? {
            ...u.documento_verificacion,
            checklistAdmin: { ...adminChecklist },
          }
        : undefined;

      setAccountDecisionByAdmin(u.id_usuario, {
        estado: nuevoEstado,
        activado_por_enapu: isApproved,
        verificacion_estado: decision,
        verificacion_revision_fecha: u.verificacion_revision_fecha || today,
        verificacion_respuesta_fecha: today,
        verificacion_motivo: motivo || undefined,
        documento_verificacion: updatedDoc,
      });

      const patch: Partial<Usuario> = {
        estado: nuevoEstado,
        verificacion_estado: decision,
        verificacion_revision_fecha: u.verificacion_revision_fecha || today,
        verificacion_respuesta_fecha: today,
        verificacion_motivo: motivo || undefined,
        ...(updatedDoc ? { documento_verificacion: updatedDoc } : {}),
      };

      setUsuarios((prev) =>
        prev.map((item) => (item.id_usuario === u.id_usuario ? { ...item, ...patch } : item))
      );
      setSelectedUser((prev) =>
        prev && prev.id_usuario === u.id_usuario ? { ...prev, ...patch } : prev
      );

      try {
        await fetch(`${ENDPOINTS.USUARIO}/${u.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            estado: nuevoEstado,
            activado_por_enapu: isApproved,
            verificacion_estado: decision,
            verificacion_revision_fecha: u.verificacion_revision_fecha || today,
            verificacion_respuesta_fecha: today,
            verificacion_motivo: motivo,
            ...(updatedDoc ? { documento_verificacion: updatedDoc } : {}),
          }),
        });
      } catch {
        // Actualización local aplicada
      }

      setShowDetailModal(false);
      notificar(
        isApproved
          ? `Empresa "${u.nombres_apellidos}" aprobada y activada por el Administrador.`
          : `Solicitud de "${u.nombres_apellidos}" rechazada y notificada al usuario.`
      );
    } finally {
      setDecidingEmpresa(null);
    }
  };

  const getUserPhoto = (u: Usuario) => {
    if (u.foto_url) return u.foto_url;
    return DEFAULT_AVATARS[u.id_usuario % DEFAULT_AVATARS.length];
  };

  const handleGoToProfile = (u: Usuario) => {
    setShowUserPopover(false);
    setPopoverUser(null);
    abrirDetalle(u);
  };

  const abrirDetalle = (u: Usuario) => {
    let nextUser = u;
    if (
      isCurrentUserAdmin &&
      (u.rol === 'Empresa' || u.tipo_persona === 'JURIDICA') &&
      u.verificacion_estado === 'Enviado'
    ) {
      const today = new Date().toISOString().split('T')[0];
      nextUser = {
        ...u,
        verificacion_estado: 'Revisado',
        verificacion_revision_fecha: u.verificacion_revision_fecha || today,
      };
      setUsuarios((prev) =>
        prev.map((item) => (item.id_usuario === u.id_usuario ? nextUser : item))
      );
      fetch(`${ENDPOINTS.USUARIO}/${u.id_usuario}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verificacion_estado: 'Revisado',
          verificacion_revision_fecha: nextUser.verificacion_revision_fecha,
        }),
      }).catch(() => {});
    }
    const doc = nextUser.documento_verificacion;
    const initialSlot: 'fichaRuc' | 'vigenciaPoder' | 'dniRepresentante' | 'general' = doc?.fichaRuc
      ? 'fichaRuc'
      : doc?.vigenciaPoder
      ? 'vigenciaPoder'
      : doc?.dniRepresentante
      ? 'dniRepresentante'
      : 'general';
    setActiveDocSlot(initialSlot);
    setAdminChecklist(
      doc?.checklistAdmin || {
        rucValido: false,
        vigenciaValida: false,
        dniCoincide: false,
      }
    );
    setAdminMotivoInput(nextUser.verificacion_motivo || '');
    setSelectedUser(nextUser);
    setShowDetailModal(true);
  };

  const abrirEditar = (u: Usuario) => {
    setEditFormData({ ...u });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  const toggleCreateSede = (idTerminal: number) => {
    setCreateSedes((prev) =>
      prev.includes(idTerminal) ? prev.filter((id) => id !== idTerminal) : [...prev, idTerminal]
    );
  };

  const toggleRouteSelection = (setter: React.Dispatch<React.SetStateAction<string[]>>, ruta: string) => {
    setter((prev) => (prev.includes(ruta) ? prev.filter((r) => r !== ruta) : [...prev, ruta]));
  };

  const renderSwitchToggle = (active: boolean) => (
    <div
      aria-checked={active}
      role="switch"
      style={{
        position: 'relative',
        width: '42px',
        height: '24px',
        borderRadius: '999px',
        background: active ? '#0c66e4' : '#cbd5e1',
        transition: 'background 0.2s ease',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '3px',
          left: active ? '21px' : '3px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#ffffff',
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.25)',
          transition: 'left 0.2s ease',
        }}
      />
    </div>
  );

  const renderMenusSwitchCard = (
    selectedRoutes: string[],
    onToggle: (ruta: string) => void,
    onApplyDefaults: () => void,
    onSelectAll: () => void,
    onClear: () => void
  ) => (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '18px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>
            {tr("Menús de Acceso")} </span>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '999px',
              background: selectedRoutes.length > 0 ? '#eff6ff' : '#f1f5f9',
              color: selectedRoutes.length > 0 ? '#0c66e4' : '#64748b',
            }}
          >
            {selectedRoutes.length} activo{selectedRoutes.length === 1 ? '' : 's'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onApplyDefaults}
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#334155',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {tr("Por rol")} </button>
          <button
            type="button"
            onClick={onSelectAll}
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #bfdbfe',
              background: '#eff6ff',
              color: '#0c66e4',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {tr("Todos")} </button>
          <button
            type="button"
            onClick={onClear}
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              background: '#ffffff',
              color: '#64748b',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {tr("Limpiar")} </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
        {ENAPU_SIDEBAR_MENUS.map((m) => {
          const active = selectedRoutes.includes(m.ruta);
          return (
            <div
              key={m.ruta}
              onClick={() => onToggle(m.ruta)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: '10px',
                border: active ? '1.5px solid #0c66e4' : '1px solid #e2e8f0',
                background: active ? '#f8fbff' : '#ffffff',
                cursor: 'pointer',
                transition: 'border-color 0.15s ease, background 0.15s ease',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                  {m.titulo}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                  {m.seccion}
                </div>
              </div>
              {renderSwitchToggle(active)}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderSedesSwitchCard = (
    selectedIds: number[],
    onToggle: (id: number) => void,
    onSelectAll: () => void,
    onClear: () => void
  ) => {
    const listaTerminales = terminalesDisponibles.length > 0 ? terminalesDisponibles : DEFAULT_TERMINALES;
    return (
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '14px',
          padding: '18px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            flexWrap: 'wrap',
            marginBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>
              {tr("Sedes Asignadas")} </span>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                background: selectedIds.length > 0 ? '#eff6ff' : '#f1f5f9',
                color: selectedIds.length > 0 ? '#0c66e4' : '#64748b',
              }}
            >
              {selectedIds.length} activa{selectedIds.length === 1 ? '' : 's'}
            </span>
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={onSelectAll}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                border: '1px solid #bfdbfe',
                background: '#eff6ff',
                color: '#0c66e4',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {tr("Todas")} </button>
            <button
              type="button"
              onClick={onClear}
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#64748b',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {tr("Limpiar")} </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
          {listaTerminales.map((t: any) => {
            const active = selectedIds.includes(t.id_terminal);
            return (
              <div
                key={t.id_terminal}
                onClick={() => onToggle(t.id_terminal)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: active ? '1.5px solid #0c66e4' : '1px solid #e2e8f0',
                  background: active ? '#f8fbff' : '#ffffff',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease, background 0.15s ease',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                    {t.nombre}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                    {t.departamento || 'Perú'} {t.tipo_via ? `· ${t.tipo_via}` : ''}
                  </div>
                </div>

                <div
                  aria-checked={active}
                  role="switch"
                  style={{
                    position: 'relative',
                    width: '42px',
                    height: '24px',
                    borderRadius: '999px',
                    background: active ? '#0c66e4' : '#cbd5e1',
                    transition: 'background 0.2s ease',
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: '3px',
                      left: active ? '21px' : '3px',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      background: '#ffffff',
                      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.25)',
                      transition: 'left 0.2s ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 1. CREAR USUARIO (POST -> persona + usuario)
  const handleCreateUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombres_apellidos.trim() || !formData.nombre_usuario.trim() || !formData.correo.trim() || !formData.clave_hash.trim()) {
      notificar(tr("Complete nombre/razón social, usuario, correo y contraseña"));
      return;
    }

    const endpoint =
      formData.tipo_persona === 'JURIDICA' || formData.tipo_persona === 'NATURAL'
        ? ENDPOINTS.REGISTRO
        : ENDPOINTS.USUARIO;

    const resolvedRol =
      formData.tipo_persona === 'JURIDICA'
        ? 'Empresa'
        : formData.tipo_persona === 'NATURAL'
          ? 'Flota'
          : formData.rol;

    setCreatingUser(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          rol: resolvedRol,
          id_terminal: formData.tipo_persona === 'ENAPU' && createSedes.length > 0 ? createSedes[0] : null,
          razon_social: formData.tipo_persona === 'JURIDICA' ? formData.nombres_apellidos.trim() : undefined,
        }),
      });
      const res = await response.json();

      if (!response.ok || !res.success) {
        notificar(res.message || res.error || 'No se pudo crear el usuario');
        return;
      }

      const nuevo: Usuario = res.data;
      if (formData.tipo_persona === 'ENAPU' && nuevo.id_usuario) {
        const lista = terminalesDisponibles.length > 0 ? terminalesDisponibles : DEFAULT_TERMINALES;
        const esTodas = createSedes.length >= lista.length && lista.length > 0;
        const accesoSedesPayload = esTodas
          ? 'TODAS_SEDES'
          : createSedes.length > 1
            ? 'MULTIPLES_SEDES'
            : 'SOLO_UNA_SEDE';
        await Promise.all([
          createSedes.length > 0
            ? fetch(`${ENDPOINTS.MENU}/sedes/${nuevo.id_usuario}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  acceso_sedes: accesoSedesPayload,
                  id_terminal: createSedes[0] || null,
                  terminales_ids: createSedes,
                }),
              }).catch(() => {})
            : Promise.resolve(),
          fetch(`${ENDPOINTS.MENU}/permisos/${nuevo.id_usuario}/bulk`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rutas: createMenus }),
          }).catch(() => {}),
        ]);
      }

      setShowCreateModal(false);
      setFormData({
        tipo_persona: 'ENAPU',
        numero_documento: '',
        nombres_apellidos: '',
        nombre_usuario: '',
        correo: '',
        clave_hash: '',
        rol: 'Operador de Muelle',
        estado: 'Activo',
      });
      setCreateSedes([1]);
      setCreateMenus(getDefaultMenusForRole('Operador de Muelle'));
      await cargarUsuarios();
      notificar(`Usuario "${nuevo.nombres_apellidos}" creado correctamente`);
    } catch (err) {
      notificar(tr("No se pudo conectar con el servidor para crear el usuario"));
    } finally {
      setCreatingUser(false);
    }
  };

  // 2. ACTUALIZAR USUARIO (PUT)
  const handleUpdateUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${ENDPOINTS.USUARIO}/${editFormData.id_usuario}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombres_apellidos: editFormData.nombres_apellidos,
          nombre_usuario: editFormData.nombre_usuario,
          correo: editFormData.correo,
          rol: editFormData.rol,
          estado: editFormData.estado,
        }),
      });
    } catch (err) {
      // Procede con actualización reactiva
    }

    await cargarUsuarios();
    if (editFormData.id_usuario === currentUser?.id_usuario) {
      await refreshCurrentUser();
    }
    setShowEditModal(false);
    notificar(`Cuenta de "${editFormData.nombres_apellidos}" actualizada`);
  };

  // 3. ELIMINAR USUARIO (DELETE)
  const handleDeleteUsuario = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este usuario del sistema?')) {
      return;
    }
    try {
      await fetch(`${ENDPOINTS.USUARIO}/${id}`, { method: 'DELETE' });
    } catch (err) {
      // Procede con actualización local
    }

    setUsuarios((prev) => prev.filter((u) => u.id_usuario !== id));
    setShowDetailModal(false);
    setShowEditModal(false);
    notificar(tr("Usuario eliminado correctamente"));
  };

  // Helper para obtener TODAS las sedes asignadas de un usuario
  const getUserSedesList = (u: Usuario): string[] => {
    if (u.terminales_nombres && u.terminales_nombres.length > 0) {
      return u.terminales_nombres.map((n) =>
        n.replace(/^Terminal Portuario (de |del )?/i, '').trim()
      );
    }
    if (u.terminal_nombre) {
      return [u.terminal_nombre.replace(/^Terminal Portuario (de |del )?/i, '').trim()];
    }
    return ['Sin sede'];
  };

  const abrirPermisos = async (u: Usuario) => {
    setSelectedUser(u);
    setPermisosMenus(getDefaultMenusForRole(u.rol));
    setShowPermisosModal(true);
    setLoadingPermisos(true);

    let asignadas: number[] = [];

    try {
      const [resSedes, resMenu] = await Promise.all([
        fetch(`${ENDPOINTS.MENU}/sedes/${u.id_usuario}`),
        fetch(`${ENDPOINTS.MENU}/permisos/${u.id_usuario}`),
      ]);
      const dataSedes = await resSedes.json();
      if (dataSedes.success && dataSedes.data) {
        const disponibles =
          dataSedes.data.terminalesDisponibles && dataSedes.data.terminalesDisponibles.length > 0
            ? dataSedes.data.terminalesDisponibles
            : DEFAULT_TERMINALES;
        setTerminalesDisponibles(disponibles);

        const serverAsignadas = dataSedes.data.sedesAsignadas || [];
        if (serverAsignadas.length > 0) {
          asignadas = serverAsignadas;
        } else if (dataSedes.data.usuario?.id_terminal) {
          asignadas = [dataSedes.data.usuario.id_terminal];
        } else if (dataSedes.data.usuario?.acceso_sedes === 'TODAS_SEDES') {
          asignadas = disponibles.map((t: any) => t.id_terminal);
        }
      } else {
        setTerminalesDisponibles(DEFAULT_TERMINALES);
        asignadas = [1];
      }

      const dataMenu = await resMenu.json();
      if (dataMenu.success && Array.isArray(dataMenu.data)) {
        const defaultSet = new Set(getDefaultMenusForRole(u.rol));
        setPermisosMenus(
          dataMenu.data
            .filter((m: any) => m.ruta && (m.asignado === true ? m.puede_ver === true : defaultSet.has(String(m.ruta))))
            .map((m: any) => String(m.ruta))
        );
      }
    } catch (err) {
      console.error('Error al cargar privilegios:', err);
      setTerminalesDisponibles(DEFAULT_TERMINALES);
      if (asignadas.length === 0) asignadas = [1];
    } finally {
      setSedesSeleccionadas(asignadas.length > 0 ? asignadas : [1]);
      setLoadingPermisos(false);
    }
  };

  const toggleSede = (id_terminal: number) => {
    setSedesSeleccionadas((prev) =>
      prev.includes(id_terminal) ? prev.filter((id) => id !== id_terminal) : [...prev, id_terminal]
    );
  };

  const guardarPrivilegios = async () => {
    if (!selectedUser) return;
    setGuardandoPermisos(true);
    try {
      const lista = terminalesDisponibles.length > 0 ? terminalesDisponibles : DEFAULT_TERMINALES;
      const esTodas = sedesSeleccionadas.length >= lista.length && lista.length > 0;
      const accesoSedesPayload = esTodas
        ? 'TODAS_SEDES'
        : sedesSeleccionadas.length > 1
          ? 'MULTIPLES_SEDES'
          : 'SOLO_UNA_SEDE';

      await Promise.all([
        fetch(`${ENDPOINTS.MENU}/sedes/${selectedUser.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            acceso_sedes: accesoSedesPayload,
            id_terminal: sedesSeleccionadas[0] || null,
            terminales_ids: sedesSeleccionadas,
          }),
        }),
        fetch(`${ENDPOINTS.MENU}/permisos/${selectedUser.id_usuario}/bulk`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ rutas: permisosMenus }),
        }),
      ]);

      if (selectedUser.id_usuario === currentUser?.id_usuario) {
        await refreshCurrentUser();
      }

      notificar(`Privilegios y ${sedesSeleccionadas.length} sede(s) actualizadas correctamente`);
      setShowPermisosModal(false);
      await cargarUsuarios();
    } catch (err) {
      console.error('Error al guardar privilegios:', err);
      notificar(tr("No se pudieron guardar los privilegios en el servidor"));
      setShowPermisosModal(false);
    } finally {
      setGuardandoPermisos(false);
    }
  };

  const filteredUsuarios = usuarios.filter((u) => {
    return (
      u.nombres_apellidos?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.nombre_usuario?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.correo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.rol?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <IonPage>
      {/* 1. Header Nativo con Botón '+' Azul Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>
            {activeSectionTipo === 'enapu'
              ? t('Usuarios de ENAPU', 'ENAPU Users')
              : activeSectionTipo === 'empresas'
                ? t('Empresas', 'Companies')
                : activeSectionTipo === 'flotas'
                  ? t('Flotas', 'Fleets')
                  : t('Usuarios y Roles', 'Users & Roles')}
          </IonTitle>
          <IonButtons slot="end">
            {activeSectionTipo !== 'empresas' && activeSectionTipo !== 'flotas' && (
              <button
                type="button"
                className="users-header-add-btn"
                onClick={() => setShowCreateModal(true)}
                title={tr("Nuevo Usuario de ENAPU")}
              >
                <IonIcon icon={addOutline} />
              </button>
            )}
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="users-page-container">
          {(() => {
            const isEmpresaUser = (u: Usuario) =>
              u.rol === 'Empresa' || u.tipo_persona === 'JURIDICA';
            const isFlotaUser = (u: Usuario) =>
              !isEmpresaUser(u) &&
              (u.rol === 'Flota' || u.rol === 'Armador' || u.tipo_persona === 'NATURAL');
            const isEnapuUser = (u: Usuario) =>
              !isEmpresaUser(u) && !isFlotaUser(u);
            const isRejectedCompany = (u: Usuario) =>
              isEmpresaUser(u) && u.verificacion_estado === 'Rechazada';
            const isPendingCompany = (u: Usuario) =>
              isEmpresaUser(u) &&
              u.verificacion_estado !== 'Rechazada' &&
              u.verificacion_estado !== 'Aprobada' &&
              (u.verificacion_estado === 'Enviado' ||
                u.verificacion_estado === 'Revisado' ||
                (u.estado !== 'Activo' && Boolean(u.documento_verificacion)));
            const enapuUsersCount = usuarios.filter(isEnapuUser).length;
            const empresaUsersCount = usuarios.filter(isEmpresaUser).length;
            const flotaUsersCount = usuarios.filter(isFlotaUser).length;
            const pendingCompaniesCount = usuarios.filter(isPendingCompany).length;
            const rejectedCompaniesCount = usuarios.filter(isRejectedCompany).length;
            const todosFilteredList =
              tipoUsuarioFilter === 'enapu'
                ? usuarios.filter(isEnapuUser)
                : tipoUsuarioFilter === 'empresas'
                  ? usuarios.filter(isEmpresaUser)
                  : tipoUsuarioFilter === 'flotas'
                    ? usuarios.filter(isFlotaUser)
                    : usuarios;
            const visibleList =
              activeFilter === 'empresas_pendientes'
                ? usuarios.filter(isPendingCompany)
                : activeFilter === 'empresas_rechazadas'
                  ? usuarios.filter(isRejectedCompany)
                  : todosFilteredList;

            const showSegment = activeSectionTipo === null || activeSectionTipo === 'empresas';
            const showTipoFilter = activeSectionTipo === null && activeFilter === 'todos';

            return (
              <>
                {showSegment && (
                  <div style={{ marginBottom: showTipoFilter ? '12px' : '16px' }}>
                    <IonSegment
                      value={activeFilter}
                      onIonChange={(e) =>
                        setActiveFilter(
                          (e.detail.value as
                            | 'todos'
                            | 'empresas_pendientes'
                            | 'empresas_rechazadas') || 'todos'
                        )
                      }
                      style={{
                        '--background': '#e2e8f0',
                        borderRadius: '10px',
                      } as React.CSSProperties}
                    >
                      <IonSegmentButton value="todos">
                        <IonLabel>
                          {tr("Todos (")}{activeSectionTipo === 'empresas' ? empresaUsersCount : usuarios.length})
                        </IonLabel>
                      </IonSegmentButton>
                      <IonSegmentButton value="empresas_pendientes">
                        <IonLabel>{tr("Solicitudes (")}{pendingCompaniesCount})</IonLabel>
                      </IonSegmentButton>
                      <IonSegmentButton value="empresas_rechazadas">
                        <IonLabel>{tr("Rechazadas (")}{rejectedCompaniesCount})</IonLabel>
                      </IonSegmentButton>
                    </IonSegment>
                  </div>
                )}

                {showTipoFilter && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      padding: '8px 14px',
                      marginBottom: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '0.84rem', fontWeight: 600 }}>
                      <IonIcon icon={funnelOutline} style={{ color: '#0c66e4', fontSize: '17px' }} />
                      <span>{tr("Filtrar por tipo de cuenta")}</span>
                    </div>
                    <IonSelect
                      interface="popover"
                      value={tipoUsuarioFilter}
                      onIonChange={(e) =>
                        setTipoUsuarioFilter(
                          (e.detail.value as 'todos' | 'enapu' | 'empresas' | 'flotas') || 'todos'
                        )
                      }
                      style={{
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '2px 10px',
                        minWidth: '220px',
                        background: '#f8fafc',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        color: '#0f172a',
                      }}
                    >
                      <IonSelectOption value="todos">{tr("Todos (")}{usuarios.length})</IonSelectOption>
                      <IonSelectOption value="enapu">{tr("Trabajadores ENAPU (")}{enapuUsersCount})</IonSelectOption>
                      <IonSelectOption value="empresas">{tr("Empresas (")}{empresaUsersCount})</IonSelectOption>
                      <IonSelectOption value="flotas">{tr("Flotas (")}{flotaUsersCount})</IonSelectOption>
                    </IonSelect>
                  </div>
                )}

                {/* 2. Grilla de Cards Minimalistas con Avatar Redondo y Botón 3 Puntos */}
                {loading ? (
                  <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
                    <IonSpinner name="crescent" style={{ color: '#0c66e4', marginBottom: '12px' }} />
                    <div>{tr("Cargando directorio de usuarios...")}</div>
                  </div>
                ) : error ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ef4444' }}>
                    <div>{error}</div>
                    <button
                      type="button"
                      className="users-secondary-btn"
                      style={{ marginTop: '14px' }}
                      onClick={cargarUsuarios}
                    >
                      {tr("Reintentar")} </button>
                  </div>
                ) : visibleList.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
                    {activeFilter === 'empresas_pendientes'
                      ? 'No hay empresas pendientes de aprobación en este momento.'
                      : activeFilter === 'empresas_rechazadas'
                        ? 'No hay empresas rechazadas.'
                        : tipoUsuarioFilter === 'enapu'
                          ? 'No hay trabajadores de ENAPU registrados.'
                          : tipoUsuarioFilter === 'empresas'
                            ? 'No hay empresas registradas.'
                            : tipoUsuarioFilter === 'flotas'
                              ? 'No hay flotas registradas.'
                              : 'No se encontraron usuarios registrados.'}
                  </div>
                ) : (
                  <div className="users-grid">
                    {visibleList.map((u) => {
                const photoUrl = getUserPhoto(u);
                const statusClass = u.estado === 'Activo' ? 'status-activo' : 'status-inactivo';
                const isCardEmpresa = isEmpresaUser(u);
                const isCardFlota = isFlotaUser(u);
                const bannerBg = isCardEmpresa
                  ? 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)'
                  : isCardFlota
                    ? 'linear-gradient(135deg, #0369a1 0%, #0e7490 100%)'
                    : USER_CARD_BANNERS[Math.abs(u.id_usuario) % USER_CARD_BANNERS.length];
                const bannerTag = isCardEmpresa
                  ? `EMPRESA • #${u.id_usuario}`
                  : isCardFlota
                    ? `FLOTA • #${u.id_usuario}`
                    : `ENAPU • #${u.id_usuario}`;
                const sedesList = getUserSedesList(u);

                return (
                  <div
                    className="user-modern-card"
                    key={u.id_usuario}
                    onClick={() => abrirDetalle(u)}
                    title={tr("Clic para ver detalles de la cuenta")}
                  >
                    {/* 1. Banner Superior diferenciado por tipo (ENAPU / Empresa / Flota) */}
                    <div className="user-modern-banner" style={{ background: bannerBg }}>
                      <div className="user-banner-shape shape-1" />
                      <div className="user-banner-shape shape-2" />
                      <span className="user-banner-id-tag">{bannerTag}</span>
                    </div>

                    {/* 2. Cuerpo del Card */}
                    <div className="user-modern-body">
                      {/* Fila Superior: Avatar Overlap con Borde Blanco + Botón Circular */}
                      <div className="user-modern-top-row">
                        <div className="user-modern-avatar-wrap">
                          <img
                            src={photoUrl}
                            alt={u.nombres_apellidos}
                            className="user-modern-avatar-img"
                          />
                          <span className={`user-modern-status-dot ${statusClass}`} title={`Estado: ${u.estado}`} />
                        </div>

                        {/* Botón Circular de 3 Puntos (Solo para trabajadores ENAPU / no-Empresa) */}
                        {!isCardEmpresa && (
                          <button
                            type="button"
                            className="user-modern-circle-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPopoverUser(u);
                              setPopoverEvent(e.nativeEvent);
                              setShowUserPopover(true);
                            }}
                            title={tr("Opciones de cuenta")}
                          >
                            <IonIcon icon={ellipsisVerticalOutline} />
                          </button>
                        )}
                      </div>

                      {/* Nombres y Rol / Tipo */}
                      <div className="user-modern-name-block">
                        <h3 className="user-modern-name" title={u.nombres_apellidos}>
                          {u.nombres_apellidos}
                        </h3>
                        <div className="user-modern-role-text">
                          {isCardEmpresa
                            ? 'Empresa • Persona Jurídica'
                            : isCardFlota
                              ? 'Flota • Persona Natural'
                              : `${u.rol} • Personal ENAPU`}
                        </div>
                        {isCardEmpresa && u.verificacion_estado === 'Rechazada' ? (
                          <div
                            style={{
                              marginTop: '8px',
                              fontSize: '0.74rem',
                              fontWeight: 600,
                              color: '#b91c1c',
                              background: '#fef2f2',
                              border: '1px solid #fecaca',
                              borderRadius: '8px',
                              padding: '7px 10px',
                              lineHeight: 1.35,
                            }}
                          >
                            {tr("Motivo de rechazo:")} {u.verificacion_motivo || 'Rechazada anteriormente. Solo se puede volver a activar.'}
                          </div>
                        ) : isCardEmpresa && u.verificacion_estado ? (
                          <div style={{ marginTop: '6px' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                padding: '2px 8px',
                                borderRadius: '6px',
                                background: '#eff6ff',
                                color: '#0c66e4',
                                border: '1px solid #bfdbfe',
                              }}
                            >
                              {tr("Solicitud:")} {u.verificacion_estado}
                            </span>
                          </div>
                        ) : null}
                      </div>

                      {/* Píldoras: Sedes para trabajadores ENAPU, Empresa afiliada para Flotas (Empresas sin sede) */}
                      {!isCardEmpresa && !isCardFlota && (
                        <div className="user-modern-pills-row">
                          {sedesList.slice(0, 3).map((sede, sIdx) => (
                            <span key={sIdx} className="user-modern-pill">
                              {sede}
                            </span>
                          ))}
                          {sedesList.length > 3 && (
                            <span className="user-modern-pill more">
                              +{sedesList.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                      {isCardFlota && (
                        <div className="user-modern-pills-row">
                          <span className="user-modern-pill">
                            {u.empresa_nombre ? `Empresa: ${u.empresa_nombre}` : 'Flota independiente'}
                          </span>
                        </div>
                      )}

                      {/* Bloque de Métricas (3 Columnas con Divisores) */}
                      <div className="user-modern-metrics">
                        <div className="user-metric-item">
                          <div className={`user-metric-val ${statusClass}`}>
                            {u.estado}
                          </div>
                          <div className="user-metric-lbl">{tr("Estado")}</div>
                        </div>

                        <div className="user-metric-sep" />

                        <div className="user-metric-item">
                          <div className="user-metric-val num">
                            {isCardEmpresa
                              ? u.numero_documento || u.ruc || '-'
                              : isCardFlota
                                ? u.numero_documento || u.dni || '-'
                                : sedesList.length}
                          </div>
                          <div className="user-metric-lbl">
                            {isCardEmpresa ? 'RUC' : isCardFlota ? 'DNI' : 'Sedes'}
                          </div>
                        </div>

                        <div className="user-metric-sep" />

                        <div className="user-metric-item">
                          <div className="user-metric-val alias" title={u.correo}>
                            @{u.nombre_usuario}
                          </div>
                          <div className="user-metric-lbl">{tr("Usuario")}</div>
                        </div>
                      </div>

                      {/* Botón Principal Estilo Pill */}
                      <button
                        type="button"
                        className="user-modern-bottom-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isCardEmpresa || isCardFlota) {
                            abrirDetalle(u);
                          } else {
                            abrirPermisos(u);
                          }
                        }}
                      >
                        <span>
                          {isCardEmpresa
                            ? u.verificacion_estado === 'Rechazada'
                              ? 'Revisar / Reactivar Empresa'
                              : 'Revisar Solicitud'
                            : isCardFlota
                              ? 'Ver Ficha de Flota'
                              : 'Gestionar Privilegios'}
                        </span>
                        <IonIcon icon={chevronForwardOutline} />
                      </button>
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

        {/* 7. MODAL DETALLE DE USUARIO (CENTRADO MINIMALISTA) */}
        <IonModal
          isOpen={showDetailModal}
          onDidDismiss={() => setShowDetailModal(false)}
          className="user-detail-center-modal"
        >
          <div style={{ display: 'flex', flexDirection: 'column', maxHeight: '88vh', background: '#f8fafc', color: '#0f172a' }}>
            {/* Header blanco fijo */}
            <div style={{ background: '#ffffff', padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                {selectedUser && (
                  <div style={{ position: 'relative', width: '48px', height: '48px', flexShrink: 0 }}>
                    <img
                      src={getUserPhoto(selectedUser)}
                      alt={selectedUser.nombres_apellidos}
                      style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #e2e8f0', display: 'block' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '1px',
                        right: '1px',
                        width: '11px',
                        height: '11px',
                        borderRadius: '50%',
                        background: selectedUser.estado === 'Activo' ? '#10b981' : '#94a3b8',
                        border: '2px solid #ffffff',
                      }}
                    />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {tr("Perfil de Usuario")} </div>
                  <h2 style={{ margin: '1px 0 0 0', fontSize: '1.08rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {selectedUser?.nombres_apellidos}
                  </h2>
                  {selectedUser && (
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '1px' }}>
                      @{selectedUser.nombre_usuario} &bull; {selectedUser.rol}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowDetailModal(false)}
                aria-label={tr("Cerrar")}
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  background: '#ffffff',
                  color: '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <IonIcon icon={closeOutline} style={{ fontSize: '20px' }} />
              </button>
            </div>

            {/* Contenido desplazable */}
            {selectedUser && (
              <div style={{ padding: '16px 20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(selectedUser.rol === 'Empresa' || selectedUser.tipo_persona === 'JURIDICA') &&
                  selectedUser.verificacion_estado && (
                    <div
                      style={{
                        background:
                          selectedUser.verificacion_estado === 'Rechazada' ? '#fef2f2' : '#eff6ff',
                        border:
                          selectedUser.verificacion_estado === 'Rechazada'
                            ? '1px solid #fecaca'
                            : '1px solid #bfdbfe',
                        borderRadius: '12px',
                        padding: '12px 14px',
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          color: selectedUser.verificacion_estado === 'Rechazada' ? '#dc2626' : '#0c66e4',
                        }}
                      >
                        {tr("Estado de Validación:")} {selectedUser.verificacion_estado}
                        {selectedUser.verificacion_respuesta_fecha
                          ? ` • ${selectedUser.verificacion_respuesta_fecha}`
                          : ''}
                      </div>
                      {selectedUser.verificacion_motivo && (
                        <div
                          style={{
                            fontSize: '0.8rem',
                            color: selectedUser.verificacion_estado === 'Rechazada' ? '#991b1b' : '#475569',
                            marginTop: '3px',
                          }}
                        >
                          {tr("Motivo:")} {selectedUser.verificacion_motivo}
                        </div>
                      )}
                      {selectedUser.verificacion_estado === 'Rechazada' && (
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#b91c1c', marginTop: '4px' }}>
                          {tr("Anteriormente ya fue rechazada. Solo se puede volver a activar.")} </div>
                      )}
                    </div>
                  )}

                {/* Card 1: Datos principales en filas limpias */}
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
                  <div style={{ padding: '12px 16px', borderBottom: '1px solid #f1f5f9', fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {tr("Información General")} </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {[
                      { label: 'Correo', value: selectedUser.correo, highlight: true },
                      { label: 'Rol', value: selectedUser.rol },
                      {
                        label: 'Tipo de Cuenta',
                        value:
                          selectedUser.tipo_persona === 'JURIDICA' || selectedUser.rol === 'Empresa'
                            ? 'Persona Jurídica (Empresa)'
                            : selectedUser.tipo_persona === 'NATURAL' || selectedUser.rol === 'Flota'
                              ? 'Persona Natural (Flota)'
                              : 'Personal ENAPU',
                      },
                      ...(selectedUser.numero_documento || selectedUser.ruc || selectedUser.dni
                        ? [{
                            label: selectedUser.tipo_documento || (selectedUser.ruc ? 'RUC' : 'DNI'),
                            value: selectedUser.numero_documento || selectedUser.ruc || selectedUser.dni || '',
                          }]
                        : []),
                    ].map((row, idx, arr) => (
                      <div
                        key={row.label}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          padding: '11px 16px',
                          borderBottom: idx < arr.length - 1 ? '1px solid #f1f5f9' : 'none',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>{row.label}</span>
                        <span style={{ fontSize: '0.86rem', fontWeight: 600, color: row.highlight ? '#0c66e4' : '#0f172a', wordBreak: 'break-all', textAlign: 'right' }}>
                          {row.value}
                        </span>
                      </div>
                    ))}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '11px 16px',
                        borderTop: '1px solid #f1f5f9',
                      }}
                    >
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b' }}>{tr("Estado")}</span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '999px',
                          background: selectedUser.estado === 'Activo' ? '#ecfdf5' : '#f1f5f9',
                          color: selectedUser.estado === 'Activo' ? '#059669' : '#64748b',
                          border: selectedUser.estado === 'Activo' ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
                        }}
                      >
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            background: selectedUser.estado === 'Activo' ? '#10b981' : '#94a3b8',
                          }}
                        />
                        {selectedUser.estado}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sedes Asignadas (Personal ENAPU) */}
                {selectedUser.rol !== 'Empresa' &&
                  selectedUser.rol !== 'Flota' &&
                  selectedUser.rol !== 'Armador' &&
                  selectedUser.tipo_persona !== 'JURIDICA' &&
                  selectedUser.tipo_persona !== 'NATURAL' && (
                    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '10px' }}>
                        <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {tr("Sedes Asignadas")} </span>
                        {isCurrentUserAdmin && (
                          <button
                            type="button"
                            disabled={togglingEstado}
                            onClick={() => handleToggleEstadoCuenta(selectedUser)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              padding: '5px 10px',
                              borderRadius: '8px',
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              color: '#334155',
                              fontSize: '0.76rem',
                              fontWeight: 600,
                              cursor: togglingEstado ? 'wait' : 'pointer',
                            }}
                          >
                            {togglingEstado ? (
                              <IonSpinner name="crescent" style={{ width: '13px', height: '13px', color: '#0c66e4' }} />
                            ) : (
                              <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '14px', color: '#0c66e4' }} />
                            )}
                            <span>
                              {togglingEstado
                                ? 'Actualizando...'
                                : selectedUser.estado === 'Activo'
                                  ? 'Desactivar Cuenta'
                                  : 'Activar Cuenta'}
                            </span>
                          </button>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {getUserSedesList(selectedUser).map((sede, idx) => (
                          <span
                            key={idx}
                            style={{
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              color: '#0c66e4',
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              borderRadius: '999px',
                              padding: '4px 10px',
                            }}
                          >
                            {sede}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {(selectedUser.documento_verificacion || selectedUser.rol === 'Empresa' || selectedUser.rol === 'Flota' || selectedUser.estado !== 'Activo') && (() => {
                  const doc = selectedUser.documento_verificacion;
                  const activeEntry = getActiveDocEntry(doc, activeDocSlot);
                  const slotTabs: Array<{
                    key: 'fichaRuc' | 'vigenciaPoder' | 'dniRepresentante';
                    label: string;
                    present: boolean;
                  }> = [
                    { key: 'fichaRuc', label: '1. Ficha RUC', present: Boolean(doc?.fichaRuc) },
                    { key: 'vigenciaPoder', label: '2. Vigencia de Poder', present: Boolean(doc?.vigenciaPoder) },
                    { key: 'dniRepresentante', label: '3. DNI Representante', present: Boolean(doc?.dniRepresentante) },
                  ];
                  const hasMultiDocs = slotTabs.some((t) => t.present);

                  return (
                    <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                        <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {tr("Documentación Oficial")} </div>
                        {doc?.codigoVerificacionSunarp && (
                          <span
                            style={{
                              fontSize: '0.74rem',
                              fontWeight: 600,
                              color: '#0c66e4',
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              padding: '3px 10px',
                              borderRadius: '6px',
                            }}
                          >
                            {tr("Cód. SUNARP:")} {doc.codigoVerificacionSunarp}
                          </span>
                        )}
                      </div>

                      {doc && activeEntry ? (
                        <div>
                          {hasMultiDocs && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                              {slotTabs.map((tab) => {
                                const isActive = activeEntry.key === tab.key;
                                return (
                                  <button
                                    key={tab.key}
                                    type="button"
                                    disabled={!tab.present}
                                    onClick={() => setActiveDocSlot(tab.key)}
                                    style={{
                                      padding: '6px 10px',
                                      borderRadius: '8px',
                                      fontSize: '0.76rem',
                                      fontWeight: 600,
                                      cursor: tab.present ? 'pointer' : 'not-allowed',
                                      border: isActive ? '1px solid #0c66e4' : '1px solid #e2e8f0',
                                      background: isActive ? '#0c66e4' : tab.present ? '#ffffff' : '#f8fafc',
                                      color: isActive ? '#ffffff' : tab.present ? '#334155' : '#94a3b8',
                                    }}
                                  >
                                    {tab.label} {tab.present ? '✓' : '—'}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: selectedDocUrl || loadingDocPreview ? '10px' : 0 }}>
                            <IonIcon icon={documentTextOutline} style={{ color: '#0c66e4', fontSize: '18px' }} />
                            <div>
                              <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a' }}>
                                {activeEntry.label}: {activeEntry.item.nombreArchivo}
                              </div>
                              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                                {tr("Subido el")} {activeEntry.item.fechaSubida}
                              </div>
                            </div>
                          </div>
                          {loadingDocPreview ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '24px 12px', color: '#475569', fontSize: '0.84rem' }}>
                              <IonSpinner name="crescent" style={{ color: '#0c66e4', width: '20px', height: '20px' }} />
                              <span>{tr("Cargando vista previa del documento...")}</span>
                            </div>
                          ) : selectedDocUrl ? (
                            selectedDocIsPdf ? (
                              <PdfViewer src={selectedDocUrl} maxHeight="360px" />
                            ) : (
                              <img
                                src={selectedDocUrl}
                                alt={activeEntry.item.nombreArchivo}
                                style={{ maxWidth: '100%', maxHeight: '260px', borderRadius: '8px', objectFit: 'contain', border: '1px solid #e2e8f0' }}
                              />
                            )
                          ) : (
                            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '6px' }}>
                              {tr("Vista previa no disponible localmente.")} </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                          {tr("El usuario aún no ha subido documentación de verificación.")} </div>
                      )}
                    </div>
                  );
                })()}

                {isCurrentUserAdmin && (selectedUser.rol === 'Empresa' || selectedUser.tipo_persona === 'JURIDICA') && (
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      padding: '14px 16px',
                    }}
                  >
                    <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '10px' }}>
                      {tr("Revisión del Administrador")} </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '8px', marginBottom: '12px' }}>
                      {[
                        { key: 'rucValido' as const, label: 'RUC Activo y Habido (SUNAT)' },
                        { key: 'vigenciaValida' as const, label: 'Vigencia de Poder SUNARP verificada' },
                        { key: 'dniCoincide' as const, label: 'DNI Representante Legal coincide' },
                      ].map((chk) => (
                        <label
                          key={chk.key}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            color: '#1e293b',
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            padding: '8px 10px',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={adminChecklist[chk.key]}
                            style={{ accentColor: '#0c66e4' }}
                            onChange={(e) =>
                              setAdminChecklist((prev) => ({
                                ...prev,
                                [chk.key]: e.target.checked,
                              }))
                            }
                          />
                          <span>{chk.label}</span>
                        </label>
                      ))}
                    </div>

                    <div style={{ marginBottom: '12px' }}>
                      <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                        {tr("Observación de la revisión")} </label>
                      <textarea
                        rows={2}
                        value={adminMotivoInput}
                        onChange={(e) => setAdminMotivoInput(e.target.value)}
                        placeholder={tr("Indica observaciones de revisión para la empresa...")}
                        style={{
                          width: '100%',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          padding: '9px 12px',
                          fontSize: '0.84rem',
                          color: '#0f172a',
                          background: '#ffffff',
                          resize: 'vertical',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <button
                        type="button"
                        disabled={selectedUser.verificacion_estado === 'Rechazada' || Boolean(decidingEmpresa)}
                        onClick={() => handleDecisionEmpresa(selectedUser, 'Rechazada')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: selectedUser.verificacion_estado === 'Rechazada' ? '#f1f5f9' : '#ffffff',
                          color: selectedUser.verificacion_estado === 'Rechazada' ? '#94a3b8' : '#475569',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          cursor:
                            selectedUser.verificacion_estado === 'Rechazada' || Boolean(decidingEmpresa)
                              ? 'not-allowed'
                              : 'pointer',
                        }}
                      >
                        {decidingEmpresa === 'Rechazada' ? (
                          <IonSpinner name="crescent" style={{ width: '16px', height: '16px', color: '#0c66e4' }} />
                        ) : (
                          <IonIcon icon={closeCircleOutline} style={{ fontSize: '17px' }} />
                        )}
                        <span>
                          {decidingEmpresa === 'Rechazada'
                            ? 'Rechazando...'
                            : selectedUser.verificacion_estado === 'Rechazada'
                              ? 'Ya rechazada'
                              : 'Rechazar Empresa'}
                        </span>
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(decidingEmpresa)}
                        onClick={() => handleDecisionEmpresa(selectedUser, 'Aprobada')}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          padding: '10px 14px',
                          borderRadius: '8px',
                          border: 'none',
                          background: '#0c66e4',
                          color: '#ffffff',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          cursor: decidingEmpresa ? 'wait' : 'pointer',
                          opacity: decidingEmpresa && decidingEmpresa !== 'Aprobada' ? 0.7 : 1,
                        }}
                      >
                        {decidingEmpresa === 'Aprobada' ? (
                          <IonSpinner name="crescent" style={{ width: '16px', height: '16px', color: '#ffffff' }} />
                        ) : (
                          <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '17px' }} />
                        )}
                        <span>
                          {decidingEmpresa === 'Aprobada'
                            ? 'Activando...'
                            : selectedUser.verificacion_estado === 'Rechazada'
                              ? 'Volver a Activar'
                              : 'Aprobar y Activar'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer fijo minimalista */}
            {selectedUser && !(selectedUser.rol === 'Empresa' || selectedUser.tipo_persona === 'JURIDICA') && (
              <div style={{ background: '#ffffff', borderTop: '1px solid #e2e8f0', padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => handleDeleteUsuario(selectedUser.id_usuario)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #fecaca',
                    background: '#fef2f2',
                    color: '#dc2626',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={trashOutline} style={{ fontSize: '15px' }} />
                  <span>{tr("Eliminar")}</span>
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => abrirEditar(selectedUser)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: '1px solid #0c66e4',
                      background: '#ffffff',
                      color: '#0c66e4',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <IonIcon icon={createOutline} style={{ fontSize: '15px' }} />
                    <span>{tr("Editar")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDetailModal(false)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      border: 'none',
                      background: '#0c66e4',
                      color: '#ffffff',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {tr("Cerrar")} </button>
                </div>
              </div>
            )}
          </div>
        </IonModal>

        {/* 8. MODAL CREAR NUEVO USUARIO (DISEÑO MINIMALISTA ENAPU) */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
        >
          <IonHeader className="ion-no-border">
            <IonToolbar
              style={{
                '--background': '#ffffff',
                '--border-bottom': '1px solid #e2e8f0',
              } as React.CSSProperties}
            >
              <IonButtons slot="start" style={{ paddingLeft: '4px' }}>
                <IonButton color="medium" onClick={() => setShowCreateModal(false)}>
                  {tr("Cerrar")} </IonButton>
              </IonButtons>
              <IonTitle style={{ fontWeight: 700, color: '#0f172a', fontSize: '1.02rem' }}>
                {tr("Nuevo Usuario del Sistema")} </IonTitle>
              <IonButtons slot="end" style={{ paddingRight: '6px' }}>
                <button
                  type="submit"
                  form="form-create-usuario"
                  disabled={creatingUser}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#0c66e4',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: creatingUser ? 'wait' : 'pointer',
                    opacity: creatingUser ? 0.75 : 1,
                  }}
                >
                  {creatingUser ? (
                    <IonSpinner name="crescent" style={{ width: '15px', height: '15px', color: '#ffffff' }} />
                  ) : (
                    <IonIcon icon={saveOutline} style={{ fontSize: '15px' }} />
                  )}
                  <span>{creatingUser ? 'Guardando...' : tr("Guardar")}</span>
                </button>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
            <div style={{ maxWidth: '720px', margin: '0 auto', paddingBottom: '40px' }}>
              <form id="form-create-usuario" onSubmit={handleCreateUsuario}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* SECCIÓN 1: TIPO DE CUENTA Y ROL */}
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      padding: '18px',
                    }}
                  >
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {tr("Clasificación")} </div>
                    <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                      {formData.tipo_persona === 'ENAPU' ? 'Tipo de Cuenta y Rol' : 'Tipo de Cuenta'}
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                        gap: '10px',
                        marginBottom: formData.tipo_persona === 'ENAPU' ? '14px' : '0px',
                      }}
                    >
                      {[
                        { value: 'ENAPU', label: 'Personal ENAPU', sub: 'Personal Interno', icon: shieldCheckmarkOutline, defaultRol: 'Operador de Muelle' },
                        { value: 'JURIDICA', label: 'Empresa Naviera', sub: 'Persona Jurídica', icon: businessOutline, defaultRol: 'Empresa' },
                        { value: 'NATURAL', label: 'Flota', sub: 'Persona Natural', icon: boatOutline, defaultRol: 'Flota' },
                      ].map((opt) => {
                        const active = formData.tipo_persona === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                tipo_persona: opt.value,
                                rol: opt.defaultRol,
                              });
                              if (opt.value === 'ENAPU') {
                                setCreateMenus(getDefaultMenusForRole(opt.defaultRol));
                              }
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '11px 12px',
                              borderRadius: '10px',
                              border: active ? '1.5px solid #0c66e4' : '1px solid #e2e8f0',
                              background: active ? '#eff6ff' : '#ffffff',
                              textAlign: 'left',
                              cursor: 'pointer',
                            }}
                          >
                            <div
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '8px',
                                background: active ? '#0c66e4' : '#f1f5f9',
                                color: active ? '#ffffff' : '#64748b',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '18px',
                                flexShrink: 0,
                              }}
                            >
                              <IonIcon icon={opt.icon} />
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: active ? '#0c66e4' : '#0f172a', lineHeight: 1.2 }}>
                                {opt.label}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                                {opt.sub}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {formData.tipo_persona === 'ENAPU' && (
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                          {tr("Rol *")} </label>
                        <select
                          value={formData.rol}
                          onChange={(e) => {
                            const nextRol = e.target.value;
                            setFormData({ ...formData, rol: nextRol });
                            setCreateMenus(getDefaultMenusForRole(nextRol));
                          }}
                          style={{
                            width: '100%',
                            height: '42px',
                            border: '1px solid #cbd5e1',
                            borderRadius: '8px',
                            padding: '0 12px',
                            fontSize: '0.86rem',
                            color: '#0f172a',
                            background: '#ffffff',
                            outline: 'none',
                          }}
                        >
                          {ENAPU_ROLES.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* SECCIÓN 1B: SEDES ASIGNADAS CON SELECTOR DE SWITCH */}
                  {formData.tipo_persona === 'ENAPU' &&
                    renderSedesSwitchCard(
                      createSedes,
                      toggleCreateSede,
                      () => {
                        const lista = terminalesDisponibles.length > 0 ? terminalesDisponibles : DEFAULT_TERMINALES;
                        setCreateSedes(lista.map((t: any) => t.id_terminal));
                      },
                      () => setCreateSedes([])
                    )}

                  {/* SECCIÓN 1C: MENÚS DE ACCESO CON SELECTOR DE SWITCH */}
                  {formData.tipo_persona === 'ENAPU' &&
                    renderMenusSwitchCard(
                      createMenus,
                      (ruta) => toggleRouteSelection(setCreateMenus, ruta),
                      () => setCreateMenus(getDefaultMenusForRole(formData.rol)),
                      () => setCreateMenus(ENAPU_SIDEBAR_MENUS.map((m) => m.ruta)),
                      () => setCreateMenus([])
                    )}

                  {/* SECCIÓN 2: DATOS PERSONALES / CORPORATIVOS */}
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      padding: '18px',
                    }}
                  >
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {tr("Identificación")} </div>
                    <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                      {formData.tipo_persona === 'JURIDICA' ? 'Datos de la Empresa' : 'Datos Personales'}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                          {formData.tipo_persona === 'JURIDICA' ? 'Razón Social de la Empresa *' : tr("Nombres y Apellidos *")}
                        </label>
                        <input
                          type="text"
                          value={formData.nombres_apellidos}
                          onChange={(e) => setFormData({ ...formData, nombres_apellidos: e.target.value })}
                          placeholder={formData.tipo_persona === 'JURIDICA' ? 'Ej. Naviera Pacífico S.A.C.' : 'Ej. Carlos Mendoza Paredes'}
                          required
                          style={{
                            width: '100%',
                            height: '42px',
                            boxSizing: 'border-box',
                            border: '1px solid #cbd5e1',
                            borderRadius: '8px',
                            padding: '0 12px',
                            fontSize: '0.88rem',
                            color: '#0f172a',
                            background: '#ffffff',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                            {formData.tipo_persona === 'JURIDICA' ? 'RUC (11 dígitos)' : 'DNI'}
                          </label>
                          <input
                            type="text"
                            value={formData.numero_documento}
                            onChange={(e) => setFormData({ ...formData, numero_documento: e.target.value })}
                            placeholder={formData.tipo_persona === 'JURIDICA' ? 'Ej. 20100123456' : 'Ej. 76543210 (opcional)'}
                            style={{
                              width: '100%',
                              height: '42px',
                              boxSizing: 'border-box',
                              border: '1px solid #cbd5e1',
                              borderRadius: '8px',
                              padding: '0 12px',
                              fontSize: '0.88rem',
                              color: '#0f172a',
                              background: '#ffffff',
                              outline: 'none',
                            }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                            {tr("Correo Electrónico *")} </label>
                          <input
                            type="email"
                            value={formData.correo}
                            onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                            placeholder="usuario@enapu.gob.pe"
                            required
                            style={{
                              width: '100%',
                              height: '42px',
                              boxSizing: 'border-box',
                              border: '1px solid #cbd5e1',
                              borderRadius: '8px',
                              padding: '0 12px',
                              fontSize: '0.88rem',
                              color: '#0f172a',
                              background: '#ffffff',
                              outline: 'none',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SECCIÓN 3: CREDENCIALES Y ESTADO */}
                  <div
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '14px',
                      padding: '18px',
                    }}
                  >
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {tr("Seguridad y Acceso")} </div>
                    <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                      {tr("Credenciales de Ingreso")} </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                          {tr("Nombre de Usuario (Alias) *")} </label>
                        <input
                          type="text"
                          value={formData.nombre_usuario}
                          onChange={(e) => setFormData({ ...formData, nombre_usuario: e.target.value })}
                          placeholder="Ej. cmendoza"
                          required
                          style={{
                            width: '100%',
                            height: '42px',
                            boxSizing: 'border-box',
                            border: '1px solid #cbd5e1',
                            borderRadius: '8px',
                            padding: '0 12px',
                            fontSize: '0.88rem',
                            color: '#0f172a',
                            background: '#ffffff',
                            outline: 'none',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                          {tr("Contraseña de Acceso *")} </label>
                        <div style={{ position: 'relative' }}>
                          <input
                            type={showCreatePass ? 'text' : 'password'}
                            value={formData.clave_hash}
                            onChange={(e) => setFormData({ ...formData, clave_hash: e.target.value })}
                            placeholder={tr("Mínimo 6 caracteres")}
                            required
                            style={{
                              width: '100%',
                              height: '42px',
                              boxSizing: 'border-box',
                              border: '1px solid #cbd5e1',
                              borderRadius: '8px',
                              padding: '0 40px 0 12px',
                              fontSize: '0.88rem',
                              color: '#0f172a',
                              background: '#ffffff',
                              outline: 'none',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowCreatePass(!showCreatePass)}
                            tabIndex={-1}
                            style={{
                              position: 'absolute',
                              right: '8px',
                              top: '50%',
                              transform: 'translateY(-50%)',
                              background: 'transparent',
                              border: 'none',
                              color: '#64748b',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '18px',
                              cursor: 'pointer',
                              padding: '4px',
                            }}
                            title={showCreatePass ? 'Ocultar contraseña' : 'Ver contraseña'}
                          >
                            <IonIcon icon={showCreatePass ? eyeOffOutline : eyeOutline} />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                        {tr("Estado Inicial de la Cuenta")} </label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        {[
                          { val: 'Activo', label: 'Activo', color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' },
                          { val: 'Inactivo', label: 'Inactivo', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
                        ].map((est) => {
                          const isSel = formData.estado === est.val;
                          return (
                            <button
                              key={est.val}
                              type="button"
                              onClick={() => setFormData({ ...formData, estado: est.val })}
                              style={{
                                height: '40px',
                                borderRadius: '8px',
                                border: isSel ? `1.5px solid ${est.border}` : '1px solid #e2e8f0',
                                background: isSel ? est.bg : '#ffffff',
                                color: isSel ? est.color : '#64748b',
                                fontSize: '0.84rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                              }}
                            >
                              <IonIcon icon={est.val === 'Activo' ? checkmarkCircleOutline : closeCircleOutline} />
                              <span>{est.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </IonContent>
        </IonModal>

        {/* 9. MODAL EDITAR USUARIO (DISEÑO MINIMALISTA ENAPU) */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
        >
          <IonHeader className="ion-no-border">
            <IonToolbar
              style={{
                '--background': '#ffffff',
                '--border-bottom': '1px solid #e2e8f0',
              } as React.CSSProperties}
            >
              <IonButtons slot="start" style={{ paddingLeft: '4px' }}>
                <IonButton color="medium" onClick={() => setShowEditModal(false)}>
                  {tr("Cerrar")} </IonButton>
              </IonButtons>
              <IonTitle style={{ fontWeight: 700, color: '#0f172a', fontSize: '1.02rem' }}>
                {tr("Editar Usuario #")}{editFormData.id_usuario}
              </IonTitle>
              <IonButtons slot="end" style={{ paddingRight: '6px' }}>
                <button
                  type="submit"
                  form="form-edit-usuario"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#0c66e4',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={saveOutline} style={{ fontSize: '15px' }} />
                  <span>{tr("Guardar")}</span>
                </button>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
            <div style={{ maxWidth: '680px', margin: '0 auto', paddingBottom: '40px' }}>
              <form id="form-edit-usuario" onSubmit={handleUpdateUsuario} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                      {tr("Nombres y Apellidos *")} </label>
                    <input
                      type="text"
                      value={editFormData.nombres_apellidos}
                      onChange={(e) => setEditFormData({ ...editFormData, nombres_apellidos: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        height: '42px',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '0 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                        {tr("Alias *")} </label>
                      <input
                        type="text"
                        value={editFormData.nombre_usuario}
                        onChange={(e) => setEditFormData({ ...editFormData, nombre_usuario: e.target.value })}
                        required
                        style={{
                          width: '100%',
                          height: '42px',
                          boxSizing: 'border-box',
                          border: '1px solid #cbd5e1',
                          borderRadius: '8px',
                          padding: '0 12px',
                          fontSize: '0.88rem',
                          color: '#0f172a',
                          background: '#ffffff',
                          outline: 'none',
                        }}
                      />
                    </div>

                    {editFormData.rol !== 'Empresa' &&
                      editFormData.rol !== 'Flota' &&
                      editFormData.rol !== 'Armador' &&
                      editFormData.tipo_persona !== 'JURIDICA' &&
                      editFormData.tipo_persona !== 'NATURAL' && (
                        <div>
                          <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                            {tr("Rol *")} </label>
                          <select
                            value={editFormData.rol}
                            onChange={(e) => setEditFormData({ ...editFormData, rol: e.target.value })}
                            style={{
                              width: '100%',
                              height: '42px',
                              border: '1px solid #cbd5e1',
                              borderRadius: '8px',
                              padding: '0 12px',
                              fontSize: '0.86rem',
                              color: '#0f172a',
                              background: '#ffffff',
                              outline: 'none',
                            }}
                          >
                            {ENAPU_ROLES.map((r) => (
                              <option key={r.value} value={r.value}>
                                {r.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                  </div>

                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                      {tr("Correo Electrónico *")} </label>
                    <input
                      type="email"
                      value={editFormData.correo}
                      onChange={(e) => setEditFormData({ ...editFormData, correo: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        height: '42px',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '0 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                        outline: 'none',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '6px' }}>
                      {tr("Estado de la Cuenta")} </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      {[
                        { val: 'Activo', label: 'Activo', color: '#059669', bg: '#ecfdf5', border: '#6ee7b7' },
                        { val: 'Inactivo', label: 'Inactivo', color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
                      ].map((est) => {
                        const isSel = editFormData.estado === est.val;
                        return (
                          <button
                            key={est.val}
                            type="button"
                            onClick={() => setEditFormData({ ...editFormData, estado: est.val })}
                            style={{
                              height: '40px',
                              borderRadius: '8px',
                              border: isSel ? `1.5px solid ${est.border}` : '1px solid #e2e8f0',
                              background: isSel ? est.bg : '#ffffff',
                              color: isSel ? est.color : '#64748b',
                              fontSize: '0.84rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                            }}
                          >
                            <IonIcon icon={est.val === 'Activo' ? checkmarkCircleOutline : closeCircleOutline} />
                            <span>{est.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </IonContent>
        </IonModal>

        {/* MODAL GESTIONAR PRIVILEGIOS (DISEÑO MINIMALISTA ENAPU) */}
        <IonModal
          isOpen={showPermisosModal}
          onDidDismiss={() => setShowPermisosModal(false)}
        >
          <IonHeader className="ion-no-border">
            <IonToolbar
              style={{
                '--background': '#ffffff',
                '--border-bottom': '1px solid #e2e8f0',
              } as React.CSSProperties}
            >
              <IonButtons slot="start" style={{ paddingLeft: '4px' }}>
                <IonButton color="medium" onClick={() => setShowPermisosModal(false)}>
                  {tr("Cerrar")} </IonButton>
              </IonButtons>
              <IonTitle style={{ fontWeight: 700, color: '#0f172a', fontSize: '1.02rem' }}>
                {tr("Gestionar Privilegios")} </IonTitle>
              <IonButtons slot="end" style={{ paddingRight: '6px' }}>
                <button
                  type="button"
                  onClick={guardarPrivilegios}
                  disabled={guardandoPermisos || loadingPermisos}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: '#0c66e4',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: guardandoPermisos ? 'wait' : 'pointer',
                    opacity: guardandoPermisos ? 0.75 : 1,
                  }}
                >
                  {guardandoPermisos ? (
                    <IonSpinner name="crescent" style={{ width: '15px', height: '15px', color: '#ffffff' }} />
                  ) : (
                    <IonIcon icon={saveOutline} style={{ fontSize: '15px' }} />
                  )}
                  <span>{guardandoPermisos ? 'Guardando...' : tr("Guardar")}</span>
                </button>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
            {loadingPermisos ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                <IonSpinner name="crescent" color="primary" />
                <div style={{ marginTop: '12px', fontWeight: 600 }}>{tr("Cargando privilegios y sedes...")}</div>
              </div>
            ) : (
              <div style={{ maxWidth: '720px', margin: '0 auto', paddingBottom: '40px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Resumen compacto del usuario */}
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '16px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {tr("Cuenta Seleccionada")} </div>
                    <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                      {selectedUser?.nombres_apellidos}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '1px' }}>
                      @{selectedUser?.nombre_usuario}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      background: '#eff6ff',
                      color: '#0c66e4',
                      padding: '5px 11px',
                      borderRadius: '999px',
                      border: '1px solid #bfdbfe',
                    }}
                  >
                    {selectedUser?.rol}
                  </span>
                </div>

                {/* SEDES ASIGNADAS */}
                {renderSedesSwitchCard(
                  sedesSeleccionadas,
                  toggleSede,
                  () => {
                    const lista = terminalesDisponibles.length > 0 ? terminalesDisponibles : DEFAULT_TERMINALES;
                    setSedesSeleccionadas(lista.map((t: any) => t.id_terminal));
                  },
                  () => setSedesSeleccionadas([])
                )}

                {/* MENÚS DE ACCESO */}
                {renderMenusSwitchCard(
                  permisosMenus,
                  (ruta) => toggleRouteSelection(setPermisosMenus, ruta),
                  () => setPermisosMenus(getDefaultMenusForRole(selectedUser?.rol || 'Operador')),
                  () => setPermisosMenus(ENAPU_SIDEBAR_MENUS.map((m) => m.ruta)),
                  () => setPermisosMenus([])
                )}
              </div>
            )}
          </IonContent>
        </IonModal>

        {/* POPOVER DE OPCIONES DE TRES PUNTOS */}
        <IonPopover
          isOpen={showUserPopover}
          event={popoverEvent}
          onDidDismiss={() => {
            setShowUserPopover(false);
            setPopoverUser(null);
          }}
          dismissOnSelect={true}
          className="user-actions-popover"
        >
          <div className="user-popover-list">
            <button
              type="button"
              className="user-popover-item"
              onClick={() => {
                const target = popoverUser;
                setShowUserPopover(false);
                setPopoverUser(null);
                if (target) handleGoToProfile(target);
              }}
            >
              <IonIcon icon={personOutline} />
              <span>{tr("Ver Perfil")}</span>
            </button>

            {!(
              popoverUser?.rol === 'Empresa' ||
              popoverUser?.tipo_persona === 'JURIDICA' ||
              popoverUser?.rol === 'Flota' ||
              popoverUser?.rol === 'Armador' ||
              popoverUser?.tipo_persona === 'NATURAL'
            ) && (
              <button
                type="button"
                className="user-popover-item"
                onClick={() => {
                  const target = popoverUser;
                  setShowUserPopover(false);
                  setPopoverUser(null);
                  if (target) abrirPermisos(target);
                }}
              >
                <IonIcon icon={keyOutline} />
                <span>{tr("Permisos y Sedes")}</span>
              </button>
            )}

            {!(popoverUser?.rol === 'Empresa' || popoverUser?.tipo_persona === 'JURIDICA') && (
              <>
                <button
                  type="button"
                  className="user-popover-item"
                  onClick={() => {
                    const target = popoverUser;
                    setShowUserPopover(false);
                    setPopoverUser(null);
                    if (target) abrirEditar(target);
                  }}
                >
                  <IonIcon icon={createOutline} />
                  <span>{tr("Editar Cuenta")}</span>
                </button>

                <button
                  type="button"
                  className="user-popover-item danger"
                  onClick={() => {
                    const target = popoverUser;
                    setShowUserPopover(false);
                    setPopoverUser(null);
                    if (target) handleDeleteUsuario(target.id_usuario);
                  }}
                >
                  <IonIcon icon={trashOutline} />
                  <span>{tr("Eliminar Usuario")}</span>
                </button>
              </>
            )}
          </div>
        </IonPopover>

        {/* 10. TOAST NOTIFICADOR */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2600}
          position="bottom"
          color="primary"
          icon={checkmarkCircleOutline}
        />
      </IonContent>
    </IonPage>
  );
};

export default Usuarios;
