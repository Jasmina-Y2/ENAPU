import React, { useEffect, useMemo, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonMenuButton,
  IonModal,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  addOutline,
  alertCircleOutline,
  boatOutline,
  businessOutline,
  cameraOutline,
  checkmarkCircleOutline,
  closeOutline,
  peopleOutline,
  qrCodeOutline,
  searchOutline,
  trashOutline,
} from 'ionicons/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import QrCameraVerifierModal from '../components/QrCameraVerifierModal';
import './SeguridadPortuaria.css';

export const OFFLINE_SANCIONES_KEY = 'enapu_offline_sanciones_v1';
export const OFFLINE_SEG_CATALOGS_KEY = 'enapu_seguridad_catalogs_v1';

interface CatalogSuggestion {
  id: string;
  category: 'Flota' | 'Empresa' | 'Persona';
  sublabel: string;
  nombre: string;
  documento: string;
  empresa: string;
  foto: string;
}

interface SeguridadSancion {
  id_sancion: number;
  id_terminal?: number | null;
  terminal_nombre?: string;
  tipo_sujeto: string;
  nombre_sujeto: string;
  documento_identidad?: string | null;
  empresa_relacionada?: string | null;
  articulo_manual: string;
  gravedad: string;
  medida_aplicada: string;
  es_no_grata: boolean;
  inhabilitado_ingreso: boolean;
  estado: string;
  denuncia_pnp?: string | null;
  foto_url?: string | null;
  motivo: string;
  registrado_por?: string;
  fecha_registro: string;
  fecha_levantamiento?: string | null;
}

interface SeguridadVisita {
  id_visita: number;
  codigo_visita: string;
  id_terminal?: number | null;
  terminal_nombre?: string;
  puerta_acceso: string;
  tipo_visitante: string;
  nombres_apellidos: string;
  documento_identidad: string;
  empresa_procedencia?: string | null;
  area_visitada: string;
  motivo_visita: string;
  autorizado_por: string;
  numero_pase?: string;
  estado_pase: string;
  placa_vehiculo?: string | null;
  numero_pase_vehiculo?: string | null;
  revisado_equipaje: boolean;
  foto_url?: string | null;
  observaciones?: string | null;
  fecha_ingreso: string;
  fecha_salida?: string | null;
}

interface SeguridadAvituallamiento {
  id_avituallamiento: number;
  id_terminal?: number | null;
  terminal_nombre?: string;
  agencia_fluvial: string;
  empresa_avituallamiento: string;
  nombre_nave: string;
  matricula_nave?: string | null;
  ubicacion_nave: string;
  embarcacion_transporte_bahia?: string | null;
  detalle_viveres_rancho: string;
  peso_declarado_kg: number;
  placa_vehiculo: string;
  propietario_vehiculo?: string | null;
  chofer_nombre: string;
  chofer_licencia: string;
  acompanantes?: string | null;
  aut_capitania: boolean;
  aut_aduana: boolean;
  factura_comercial_ref?: string | null;
  tiempo_estimado_bordo?: string | null;
  epp_verificado: boolean;
  peso_ingreso_balanza_kg?: number | null;
  peso_salida_destare_kg?: number | null;
  inspeccion_salida_ok: boolean;
  estado: string;
  observaciones?: string | null;
  fecha_registro: string;
  fecha_salida?: string | null;
}

interface TerminalItem {
  id_terminal: number;
  nombre: string;
}

const ARTICULOS_MANUAL = [
  '4.1.c Documento de Identidad o Fotocontrol Falso (P.N.P.)',
  '4.2.1.c Trabajador Sin Fotocontrol (Reporte RIT)',
  '4.2.1.e Pérdida o Robo de Fotocontrol (Denuncia P.N.P.)',
  '4.2.3.d Trabajador en Zona Operativa No Autorizada',
  '4.2.4.c Cliente o Proveedor en Zona No Autorizada (Decomiso e Inhabilitación)',
  '4.2.4.e Pérdida o Robo de Fotocontrol Externo (Pase Provisional)',
  '4.2.6.i Retiro Prohibido de Paquetes desde Nave',
  '4.2.6.j Avituallamiento Fuera de Rubro Autorizado (FALTA GRAVE)',
  '4.2.6.n Infracción de Normas de Control y Seguridad (Autoridad Fluvial)',
  '4.2.8.g Intento de Atraque Sin Autorización en Muelle (Capitanía)',
];

const MEDIDAS_MANUAL = [
  'Decomiso de fotocontrol y aviso a Empresa',
  'Inhabilitado permanente y Lista No Grata (4.2.4.c y 4.2.7.f)',
  'Puesto a disposición de la P.N.P.',
  'Reporte a Gerencia según Reglamento Interno de Trabajo (RIT)',
  'Notificación y Sanción Administrativa (Capitanía de Puerto)',
  'Pase Provisional emitido previa denuncia P.N.P. y pago de tarifario',
];

const SeguridadPortuaria: React.FC = () => {
  const { user } = useAuth();
  const { t, tr } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const tabParam = new URLSearchParams(location.search).get('tab');

  useEffect(() => {
    if (tabParam === 'visitas') {
      navigate('/operaciones?tab=visitas', { replace: true });
    } else if (tabParam === 'avituallamiento') {
      navigate('/operaciones?tab=avituallamiento', { replace: true });
    } else if (tabParam === 'atraque') {
      navigate('/clientes', { replace: true });
    }
  }, [tabParam, navigate]);

  const resolveTab = (raw: string | null): 'sanciones' | 'visitas' | 'avituallamiento' | 'atraque' => {
    if (raw === 'visitas' || raw === 'avituallamiento' || raw === 'atraque') return raw;
    return 'sanciones';
  };

  const [activeTab, setActiveTab] = useState<'sanciones' | 'visitas' | 'avituallamiento' | 'atraque'>(() =>
    resolveTab(tabParam)
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const [terminales, setTerminales] = useState<TerminalItem[]>([]);
  const [sanciones, setSanciones] = useState<SeguridadSancion[]>([]);
  const [visitas, setVisitas] = useState<SeguridadVisita[]>([]);
  const [avituallamientos, setAvituallamientos] = useState<SeguridadAvituallamiento[]>([]);
  const [operacionesRecientes, setOperacionesRecientes] = useState<any[]>([]);
  const [catalogNaves, setCatalogNaves] = useState<any[]>([]);
  const [catalogClientes, setCatalogClientes] = useState<any[]>([]);
  const [catalogEmpresas, setCatalogEmpresas] = useState<any[]>([]);
  const [catalogUsuarios, setCatalogUsuarios] = useState<any[]>([]);
  const [catalogPersonas, setCatalogPersonas] = useState<any[]>([]);

  // Autocompletado en modales
  const [sancionAcOpen, setSancionAcOpen] = useState<boolean>(false);
  const [sancionAcScope, setSancionAcScope] = useState<'Auto' | 'Flota' | 'Empresa' | 'Persona' | 'Todos'>('Auto');
  const [visitaAcOpen, setVisitaAcOpen] = useState<boolean>(false);
  const [avitNaveAcOpen, setAvitNaveAcOpen] = useState<boolean>(false);

  // Filtros Sanciones
  const [sancionFilter, setSancionFilter] = useState<'todas' | 'activas' | 'nogratas' | 'levantadas'>('todas');
  const [sancionSearch, setSancionSearch] = useState<string>('');
  const [showSancionModal, setShowSancionModal] = useState<boolean>(false);
  const [uploadingPhoto, setUploadingPhoto] = useState<boolean>(false);
  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; title: string } | null>(null);
  const [sancionForm, setSancionForm] = useState({
    id_terminal: user?.id_terminal ? String(user.id_terminal) : '',
    tipo_sujeto: 'Persona',
    nombre_sujeto: '',
    documento_identidad: '',
    empresa_relacionada: '',
    articulo_manual: ARTICULOS_MANUAL[4],
    gravedad: 'FALTA GRAVE',
    medida_aplicada: MEDIDAS_MANUAL[1],
    es_no_grata: true,
    inhabilitado_ingreso: true,
    denuncia_pnp: '',
    foto_url: '',
    motivo: '',
  });

  // Visitas
  const [showVisitaModal, setShowVisitaModal] = useState<boolean>(false);
  const [visitaForm, setVisitaForm] = useState({
    id_terminal: user?.id_terminal ? String(user.id_terminal) : '',
    puerta_acceso: 'Puerta 2 - Principal Peatonal',
    tipo_visitante: 'Visita General',
    nombres_apellidos: '',
    documento_identidad: '',
    empresa_procedencia: '',
    area_visitada: '',
    motivo_visita: '',
    autorizado_por: user?.nombres_apellidos || '',
    numero_pase: '',
    placa_vehiculo: '',
    numero_pase_vehiculo: '',
    revisado_equipaje: true,
    foto_url: '',
    observaciones: '',
  });
  const [ticketVisita, setTicketVisita] = useState<SeguridadVisita | null>(null);
  const [ticketQrImg, setTicketQrImg] = useState<string>('');
  const [showQrVerifier, setShowQrVerifier] = useState<boolean>(false);

  // Avituallamiento
  const [showAvitModal, setShowAvitModal] = useState<boolean>(false);
  const [avitForm, setAvitForm] = useState({
    id_terminal: user?.id_terminal ? String(user.id_terminal) : '',
    agencia_fluvial: '',
    empresa_avituallamiento: '',
    nombre_nave: '',
    matricula_nave: '',
    ubicacion_nave: 'Amarradero en Muelle',
    embarcacion_transporte_bahia: '',
    detalle_viveres_rancho: '',
    peso_declarado_kg: '250',
    placa_vehiculo: '',
    propietario_vehiculo: '',
    chofer_nombre: '',
    chofer_licencia: '',
    acompanantes: '',
    aut_capitania: true,
    aut_aduana: true,
    factura_comercial_ref: '',
    tiempo_estimado_bordo: '2 horas',
    epp_verificado: true,
    peso_ingreso_balanza_kg: '',
    observaciones: '',
  });

  // Verificador Atraque / Acceso 4.2.8
  const [verifyQuery, setVerifyQuery] = useState({ documento: '', nombre: '', matricula: '', empresa: '' });
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [verifying, setVerifying] = useState<boolean>(false);

  useEffect(() => {
    setActiveTab(resolveTab(tabParam));
  }, [tabParam]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [
        sancRes,
        visRes,
        avitRes,
        termRes,
        opsRes,
        naveRes,
        cliRes,
        empRes,
        usrRes,
        perRes,
      ] = await Promise.all([
        fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`).then((r) => r.json()).catch(() => null),
        fetch(`${ENDPOINTS.SEGURIDAD}/visitas`).then((r) => r.json()).catch(() => null),
        fetch(`${ENDPOINTS.SEGURIDAD}/avituallamiento`).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.TERMINAL).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.OPERACION_PORTUARIA).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.NAVE).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.CLIENTE).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.EMPRESAS).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.USUARIO).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.PERSONA).then((r) => r.json()).catch(() => null),
      ]);

      if (sancRes?.success && Array.isArray(sancRes.data)) {
        setSanciones(sancRes.data);
        try {
          localStorage.setItem(OFFLINE_SANCIONES_KEY, JSON.stringify(sancRes.data));
        } catch {}
      }
      if (visRes?.success && Array.isArray(visRes.data)) setVisitas(visRes.data);
      if (avitRes?.success && Array.isArray(avitRes.data)) setAvituallamientos(avitRes.data);
      if (termRes?.success && Array.isArray(termRes.data)) setTerminales(termRes.data);
      if (opsRes?.success && Array.isArray(opsRes.data)) setOperacionesRecientes(opsRes.data);

      const nextNaves = naveRes?.success && Array.isArray(naveRes.data) ? naveRes.data : null;
      const nextClientes = cliRes?.success && Array.isArray(cliRes.data) ? cliRes.data : null;
      const nextEmpresas = empRes?.success && Array.isArray(empRes.data) ? empRes.data : null;
      const nextUsuarios = usrRes?.success && Array.isArray(usrRes.data) ? usrRes.data : null;
      const nextPersonas = perRes?.success && Array.isArray(perRes.data) ? perRes.data : null;

      if (nextNaves) setCatalogNaves(nextNaves);
      if (nextClientes) setCatalogClientes(nextClientes);
      if (nextEmpresas) setCatalogEmpresas(nextEmpresas);
      if (nextUsuarios) setCatalogUsuarios(nextUsuarios);
      if (nextPersonas) setCatalogPersonas(nextPersonas);

      if (nextNaves || nextClientes || nextEmpresas || nextUsuarios || nextPersonas) {
        try {
          const prev = JSON.parse(localStorage.getItem(OFFLINE_SEG_CATALOGS_KEY) || '{}');
          localStorage.setItem(
            OFFLINE_SEG_CATALOGS_KEY,
            JSON.stringify({
              naves: nextNaves ?? prev.naves ?? [],
              clientes: nextClientes ?? prev.clientes ?? [],
              empresas: nextEmpresas ?? prev.empresas ?? [],
              usuarios: nextUsuarios ?? prev.usuarios ?? [],
              personas: nextPersonas ?? prev.personas ?? [],
            })
          );
        } catch {}
      } else {
        try {
          const cached = JSON.parse(localStorage.getItem(OFFLINE_SEG_CATALOGS_KEY) || '{}');
          if (Array.isArray(cached.naves)) setCatalogNaves(cached.naves);
          if (Array.isArray(cached.clientes)) setCatalogClientes(cached.clientes);
          if (Array.isArray(cached.empresas)) setCatalogEmpresas(cached.empresas);
          if (Array.isArray(cached.usuarios)) setCatalogUsuarios(cached.usuarios);
          if (Array.isArray(cached.personas)) setCatalogPersonas(cached.personas);
        } catch {}
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void cargarDatos();
  }, []);

  const openTicketModal = async (vis: SeguridadVisita) => {
    setTicketVisita(vis);
    try {
      const qr = await QRCode.toDataURL(
        JSON.stringify({
          codigo_visita: vis.codigo_visita,
          documento: vis.documento_identidad,
          nombre: vis.nombres_apellidos,
          pase: vis.numero_pase,
        }),
        { width: 220, margin: 1 }
      );
      setTicketQrImg(qr);
    } catch {
      setTicketQrImg('');
    }
  };

  const handleCrearSancion = async (e: React.FormEvent) => {
    e.preventDefault();
    const termObj = terminales.find((x) => Number(x.id_terminal) === Number(sancionForm.id_terminal));
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...sancionForm,
          id_terminal: sancionForm.id_terminal ? Number(sancionForm.id_terminal) : null,
          terminal_nombre: termObj?.nombre || user?.terminal_nombre || 'Terminal Portuario',
          registrado_por: user?.nombres_apellidos || 'Jefatura de Seguridad',
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        notify(json?.message || 'No se pudo registrar la sanción.');
        return;
      }
      setShowSancionModal(false);
      setSancionForm((prev) => ({
        ...prev,
        nombre_sujeto: '',
        documento_identidad: '',
        empresa_relacionada: '',
        denuncia_pnp: '',
        foto_url: '',
        motivo: '',
      }));
      notify('Incidencia y sanción registrada según Manual PR-002-2004.');
      void cargarDatos();
    } catch {
      notify('Error de conexión al guardar sanción.');
    }
  };

  const handleLevantarSancion = async (id: number) => {
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/sanciones/${id}/levantar`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          motivo_levantamiento: `Levantada por ${user?.nombres_apellidos || 'Administración'}`,
        }),
      });
      if (resp.ok) {
        notify('Sanción levantada correctamente.');
        void cargarDatos();
      }
    } catch {
      notify('No se pudo actualizar la sanción.');
    }
  };

  const handleEliminarSancion = async (id: number) => {
    if (!window.confirm('¿Eliminar este registro de sanción?')) return;
    try {
      await fetch(`${ENDPOINTS.SEGURIDAD}/sanciones/${id}`, { method: 'DELETE' });
      setSanciones((prev) => prev.filter((s) => s.id_sancion !== id));
      notify('Registro eliminado.');
    } catch {}
  };

  const handleRegistrarVisita = async (e: React.FormEvent) => {
    e.preventDefault();
    const termObj = terminales.find((x) => Number(x.id_terminal) === Number(visitaForm.id_terminal));
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/visitas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...visitaForm,
          id_terminal: visitaForm.id_terminal ? Number(visitaForm.id_terminal) : null,
          terminal_nombre: termObj?.nombre || user?.terminal_nombre || 'Terminal Portuario',
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        notify(json?.message || 'Ingreso denegado.');
        return;
      }
      setShowVisitaModal(false);
      setVisitaForm((prev) => ({
        ...prev,
        nombres_apellidos: '',
        documento_identidad: '',
        empresa_procedencia: '',
        area_visitada: '',
        motivo_visita: '',
        numero_pase: '',
        placa_vehiculo: '',
        numero_pase_vehiculo: '',
        foto_url: '',
        observaciones: '',
      }));
      notify(json.message || 'Visita registrada con éxito.');
      if (json.data) {
        void openTicketModal(json.data);
      }
      void cargarDatos();
    } catch {
      notify('Error de conexión al registrar visita.');
    }
  };

  const handleSalidaVisita = async (id: number, estadoPase: 'Devuelto' | 'Perdido' | 'Malogrado') => {
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/visitas/${id}/salida`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado_pase: estadoPase }),
      });
      if (resp.ok) {
        notify(`Salida registrada (Pase: ${estadoPase}).`);
        void cargarDatos();
      }
    } catch {}
  };

  const handleRegistrarAvit = async (e: React.FormEvent) => {
    e.preventDefault();
    const termObj = terminales.find((x) => Number(x.id_terminal) === Number(avitForm.id_terminal));
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/avituallamiento`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...avitForm,
          id_terminal: avitForm.id_terminal ? Number(avitForm.id_terminal) : null,
          terminal_nombre: termObj?.nombre || user?.terminal_nombre || 'Terminal Portuario',
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        notify(json?.message || 'No se pudo registrar la solicitud.');
        return;
      }
      setShowAvitModal(false);
      notify(json.message || 'Solicitud de avituallamiento registrada.');
      void cargarDatos();
    } catch {
      notify('Error al registrar avituallamiento.');
    }
  };

  const handleCompletarDestare = async (item: SeguridadAvituallamiento) => {
    const rawDestare = window.prompt(
      `Ingresa el peso de salida (destare en kg) para ${item.placa_vehiculo} tras inspección física (4.2.6.o-p):`,
      item.peso_ingreso_balanza_kg ? String(Math.max(0, Number(item.peso_ingreso_balanza_kg) - Number(item.peso_declarado_kg || 0))) : '0'
    );
    if (rawDestare === null) return;
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/avituallamiento/${item.id_avituallamiento}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estado: 'Completado',
          peso_salida_destare_kg: Number(rawDestare) || 0,
          inspeccion_salida_ok: true,
        }),
      });
      if (resp.ok) {
        notify('Destare e inspección de salida registrados.');
        void cargarDatos();
      }
    } catch {}
  };

  const handleValidarAtraqueManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const qs = new URLSearchParams({
        documento: verifyQuery.documento,
        nombre: verifyQuery.nombre,
        matricula: verifyQuery.matricula,
        empresa: verifyQuery.empresa,
      }).toString();
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/validar-acceso?${qs}`);
      const json = await resp.json();
      if (json?.success) {
        setVerifyResult(json.data);
      }
    } catch {
      notify('No se pudo verificar en este momento.');
    } finally {
      setVerifying(false);
    }
  };

  const handleReportarIntentoNoAutorizado = async () => {
    const nombre = (verifyQuery.nombre || verifyQuery.matricula || '').trim();
    if (!nombre) {
      notify('Ingresa el nombre o matrícula de la nave para reportar a Capitanía de Puerto.');
      return;
    }
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_terminal: user?.id_terminal || null,
          terminal_nombre: user?.terminal_nombre || 'Control de Muelle',
          tipo_sujeto: 'Flota',
          nombre_sujeto: nombre,
          documento_identidad: verifyQuery.matricula || verifyQuery.documento || null,
          empresa_relacionada: verifyQuery.empresa || null,
          articulo_manual: '4.2.8.g Intento de Atraque Sin Autorización en Muelle (Capitanía)',
          gravedad: 'Muy Grave',
          medida_aplicada: 'Notificación y Sanción Administrativa (Capitanía de Puerto)',
          es_no_grata: false,
          inhabilitado_ingreso: true,
          motivo: 'Embarcación intentó atracar sin autorización previa de Operaciones y Centro de Control (PR-002-2004 Sec. 4.2.8.g-h).',
          registrado_por: user?.nombres_apellidos || 'Seguridad Muelle',
        }),
      });
      if (resp.ok) {
        notify('Atraque impedido y reportado a Centro de Control y Capitanía de Puerto.');
        void cargarDatos();
      }
    } catch {}
  };

  const sancionesFiltradas = useMemo(() => {
    const q = sancionSearch.trim().toLowerCase();
    return sanciones.filter((s) => {
      if (sancionFilter === 'activas' && s.estado !== 'Activa') return false;
      if (sancionFilter === 'nogratas' && !(s.es_no_grata && s.estado === 'Activa')) return false;
      if (sancionFilter === 'levantadas' && s.estado !== 'Levantada') return false;
      if (!q) return true;
      return [
        s.nombre_sujeto,
        s.documento_identidad,
        s.empresa_relacionada,
        s.articulo_manual,
        s.motivo,
        s.terminal_nombre,
        s.denuncia_pnp,
      ]
        .map((v) => String(v || '').toLowerCase())
        .some((v) => v.includes(q));
    });
  }, [sanciones, sancionFilter, sancionSearch]);

  const sancionCounts = useMemo(
    () => ({
      todas: sanciones.length,
      activas: sanciones.filter((s) => s.estado === 'Activa').length,
      nogratas: sanciones.filter((s) => s.es_no_grata && s.estado === 'Activa').length,
      levantadas: sanciones.filter((s) => s.estado === 'Levantada').length,
    }),
    [sanciones]
  );

  const flotaSuggestions = useMemo<CatalogSuggestion[]>(() => {
    const seen = new Set<string>();
    const list: CatalogSuggestion[] = [];
    for (const n of catalogNaves) {
      const nombre = String(n?.nombre_nave || '').trim();
      if (!nombre) continue;
      const matricula = String(n?.matricula || '').trim();
      const key = `${nombre.toLowerCase()}|${matricula.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        id: `flota-${n.id_nave ?? key}`,
        category: 'Flota',
        sublabel: `Flota${n?.tipo_nave ? ` · ${n.tipo_nave}` : ''}`,
        nombre,
        documento: matricula,
        empresa: String(n?.cliente_nombre || '').trim(),
        foto: String(n?.imagen_url || '').trim(),
      });
    }
    return list.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [catalogNaves]);

  const empresaSuggestions = useMemo<CatalogSuggestion[]>(() => {
    const map = new Map<string, CatalogSuggestion>();
    const pushEmp = (nombreRaw: any, docRaw: any, fotoRaw: any, sublabel: string, idPrefix: string) => {
      const nombre = String(nombreRaw || '').trim();
      if (!nombre) return;
      const key = nombre.toLowerCase();
      const doc = String(docRaw || '').trim();
      const foto = String(fotoRaw || '').trim();
      const existing = map.get(key);
      if (existing) {
        if (!existing.documento && doc) existing.documento = doc;
        if (!existing.foto && foto) existing.foto = foto;
        return;
      }
      map.set(key, {
        id: `${idPrefix}-${key}`,
        category: 'Empresa',
        sublabel,
        nombre,
        documento: doc,
        empresa: nombre,
        foto,
      });
    };

    for (const c of catalogClientes) {
      pushEmp(
        c?.razon_social,
        c?.ruc,
        c?.foto_url,
        `Empresa${c?.tipo_cliente ? ` · ${c.tipo_cliente}` : ''}`,
        `cli-${c?.id_cliente ?? ''}`
      );
    }
    for (const e of catalogEmpresas) {
      pushEmp(
        e?.razon_social || e?.nombre_comercial,
        e?.ruc,
        e?.foto_url,
        `Naviera${e?.terminal_nombre ? ` · ${e.terminal_nombre}` : ''}`,
        `emp-${e?.id ?? ''}`
      );
    }
    for (const p of catalogPersonas) {
      if (p?.razon_social) {
        pushEmp(
          p.razon_social,
          !p?.nombres_apellidos ? p?.numero_documento : '',
          '',
          `Empresa (${p?.tipo_persona || 'Externa'})`,
          `pemp-${p?.id_persona ?? ''}`
        );
      }
    }
    return Array.from(map.values()).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [catalogClientes, catalogEmpresas, catalogPersonas]);

  const personaSuggestions = useMemo<CatalogSuggestion[]>(() => {
    const map = new Map<string, CatalogSuggestion>();
    const pushPer = (
      nombreRaw: any,
      docRaw: any,
      empresaRaw: any,
      fotoRaw: any,
      sublabel: string,
      idPrefix: string
    ) => {
      const nombre = String(nombreRaw || '').trim();
      if (!nombre) return;
      const doc = String(docRaw || '').trim();
      const empresa = String(empresaRaw || '').trim();
      const foto = String(fotoRaw || '').trim();
      const key = nombre.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        if (!existing.documento && doc) existing.documento = doc;
        if (!existing.empresa && empresa) existing.empresa = empresa;
        if (!existing.foto && foto) existing.foto = foto;
        return;
      }
      map.set(key, {
        id: `${idPrefix}-${key}`,
        category: 'Persona',
        sublabel,
        nombre,
        documento: doc,
        empresa,
        foto,
      });
    };

    for (const p of catalogPersonas) {
      if (p?.nombres_apellidos) {
        pushPer(
          p.nombres_apellidos,
          p.numero_documento,
          p.razon_social || p.empresa_padre_nombre || (p.tipo_persona === 'ENAPU' ? 'ENAPU S.A.' : ''),
          p.foto_url,
          `Persona · ${p.tipo_persona || 'Registrada'}`,
          `per-${p.id_persona ?? ''}`
        );
      }
    }
    for (const u of catalogUsuarios) {
      pushPer(
        u?.nombres_apellidos,
        '',
        u?.razon_social || (u?.tipo_cuenta === 'interno' ? 'ENAPU S.A.' : ''),
        u?.foto_url,
        u?.tipo_cuenta === 'interno' ? `Trabajador ENAPU · ${u.rol || 'Interno'}` : `Usuario · ${u.rol || 'Externo'}`,
        `usr-${u?.id_usuario ?? ''}`
      );
    }
    for (const v of visitas) {
      pushPer(
        v?.nombres_apellidos,
        v?.documento_identidad,
        v?.empresa_procedencia || '',
        v?.foto_url,
        `Visitante previo · ${v?.tipo_visitante || 'Visita'}`,
        `vis-${v?.id_visita ?? ''}`
      );
    }
    return Array.from(map.values()).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [catalogPersonas, catalogUsuarios, visitas]);

  const allCatalogSuggestions = useMemo<CatalogSuggestion[]>(
    () => [...flotaSuggestions, ...empresaSuggestions, ...personaSuggestions],
    [flotaSuggestions, empresaSuggestions, personaSuggestions]
  );

  const sancionFilteredSuggestions = useMemo(() => {
    const scopeCategory: 'Flota' | 'Empresa' | 'Persona' | 'Todos' =
      sancionAcScope !== 'Auto'
        ? sancionAcScope
        : sancionForm.tipo_sujeto === 'Flota'
          ? 'Flota'
          : sancionForm.tipo_sujeto === 'Empresa' || sancionForm.tipo_sujeto === 'Avituallamiento'
            ? 'Empresa'
            : 'Persona';

    const pool =
      scopeCategory === 'Flota'
        ? flotaSuggestions
        : scopeCategory === 'Empresa'
          ? empresaSuggestions
          : scopeCategory === 'Persona'
            ? personaSuggestions
            : allCatalogSuggestions;

    const q = sancionForm.nombre_sujeto.trim().toLowerCase();
    const docQ = sancionForm.documento_identidad.trim().toLowerCase();

    const matches = (items: CatalogSuggestion[]) =>
      items.filter((item) => {
        if (!q && !docQ) return true;
        const haystack = `${item.nombre} ${item.documento} ${item.empresa}`.toLowerCase();
        return (q ? haystack.includes(q) : true) && (docQ ? haystack.includes(docQ) : true);
      });

    const primary = matches(pool).slice(0, 12);
    const crossFallback =
      primary.length === 0 && (q || docQ) && scopeCategory !== 'Todos'
        ? matches(allCatalogSuggestions).slice(0, 10)
        : [];

    return {
      scopeCategory,
      items: primary.length > 0 ? primary : crossFallback,
      usedFallback: primary.length === 0 && crossFallback.length > 0,
    };
  }, [
    sancionAcScope,
    sancionForm.tipo_sujeto,
    sancionForm.nombre_sujeto,
    sancionForm.documento_identidad,
    flotaSuggestions,
    empresaSuggestions,
    personaSuggestions,
    allCatalogSuggestions,
  ]);

  const visitaFilteredSuggestions = useMemo(() => {
    const q = visitaForm.nombres_apellidos.trim().toLowerCase();
    if (!q) return personaSuggestions.slice(0, 10);
    return personaSuggestions
      .filter((item) => `${item.nombre} ${item.documento} ${item.empresa}`.toLowerCase().includes(q))
      .slice(0, 10);
  }, [personaSuggestions, visitaForm.nombres_apellidos]);

  const avitNaveFilteredSuggestions = useMemo(() => {
    const q = avitForm.nombre_nave.trim().toLowerCase();
    if (!q) return flotaSuggestions.slice(0, 10);
    return flotaSuggestions
      .filter((item) => `${item.nombre} ${item.documento} ${item.empresa}`.toLowerCase().includes(q))
      .slice(0, 10);
  }, [flotaSuggestions, avitForm.nombre_nave]);

  const handleSelectSancionSuggestion = (item: CatalogSuggestion) => {
    setSancionForm((prev) => ({
      ...prev,
      tipo_sujeto:
        item.category === 'Empresa' && prev.tipo_sujeto === 'Avituallamiento'
          ? 'Avituallamiento'
          : item.category,
      nombre_sujeto: item.nombre,
      documento_identidad: item.documento || prev.documento_identidad,
      empresa_relacionada: item.empresa || prev.empresa_relacionada,
      foto_url: item.foto || prev.foto_url,
    }));
    setSancionAcScope('Auto');
    setSancionAcOpen(false);
  };

  const handleUploadSeguridadPhoto = async (file: File | undefined, target: 'sancion' | 'visita') => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
        reader.readAsDataURL(file);
      });
      let finalUrl = dataUrl;
      const uploadId = user?.id_usuario || 'seguridad';
      const upRes = await fetch(`${ENDPOINTS.UPLOAD}/documento/${uploadId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64: dataUrl,
          filename: file.name || `seguridad-${Date.now()}.jpg`,
          mimeType: file.type || 'image/jpeg',
        }),
      });
      const upJson = await upRes.json().catch(() => null);
      if (upRes.ok && upJson?.success && upJson?.url) {
        finalUrl = upJson.url;
      }
      if (target === 'sancion') {
        setSancionForm((prev) => ({ ...prev, foto_url: finalUrl }));
      } else {
        setVisitaForm((prev) => ({ ...prev, foto_url: finalUrl }));
      }
      notify('Fotografía adjuntada correctamente.');
    } catch {
      notify('No se pudo cargar la fotografía.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const getInitials = (name: string) => {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'EN';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  };

  const renderSubjectAvatar = (nombre: string, fotoUrl?: string | null, tipo?: string) => {
    return (
      <div className="pm-sec-avatar-wrap">
        {fotoUrl ? (
          <img
            src={fotoUrl}
            alt={nombre}
            className="pm-sec-avatar-img"
            onClick={() => setPreviewPhoto({ url: fotoUrl, title: nombre })}
          />
        ) : tipo === 'Flota' ? (
          <IonIcon icon={boatOutline} style={{ fontSize: '20px' }} />
        ) : tipo === 'Empresa' || tipo === 'Avituallamiento' ? (
          <IonIcon icon={businessOutline} style={{ fontSize: '20px' }} />
        ) : (
          <span>{getInitials(nombre)}</span>
        )}
      </div>
    );
  };

  const pageTitle =
    activeTab === 'visitas'
      ? t('Control de Visitas y Pases', 'Visitor & Pass Control')
      : activeTab === 'avituallamiento'
        ? t('Avituallamiento y Balanza', 'Supplies & Weighbridge')
        : activeTab === 'atraque'
          ? t('Control de Atraque en Muelle', 'Berth Authorization')
          : t('Sanciones y Lista No Grata', 'Sanctions & Blocklist');

  const inputStyle: React.CSSProperties = {
    width: '100%',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    padding: '9px 12px',
    fontSize: '0.86rem',
    background: '#ffffff',
    color: '#0f172a',
    boxSizing: 'border-box',
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{pageTitle}</IonTitle>
          <IonButtons slot="end">
            {activeTab !== 'atraque' && (
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'visitas') setShowVisitaModal(true);
                  else if (activeTab === 'avituallamiento') setShowAvitModal(true);
                  else setShowSancionModal(true);
                }}
                style={{
                  background: 'var(--enapu-primary, #0c66e4)',
                  border: '1px solid var(--enapu-primary, #0c66e4)',
                  color: '#ffffff',
                  width: '34px',
                  height: '34px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  marginRight: '8px',
                  cursor: 'pointer',
                }}
                title={
                  activeTab === 'visitas'
                    ? 'Registrar Visita'
                    : activeTab === 'avituallamiento'
                      ? 'Nueva Solicitud de Avituallamiento'
                      : 'Registrar Incidencia y Sanción'
                }
              >
                <IonIcon icon={addOutline} />
              </button>
            )}
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <div className="pm-sec-page">
          {loading && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <IonSpinner name="crescent" color="primary" />
            </div>
          )}

          {/* TAB 1: SANCIONES Y LISTA NO GRATA */}
          {!loading && activeTab === 'sanciones' && (
            <div>
              {/* Buscador Postman con botón QR al costado */}
              <div className="pm-sec-search-row">
                <div className="pm-sec-search-input-wrap">
                  <IonIcon icon={searchOutline} className="pm-sec-search-icon" />
                  <input
                    type="text"
                    className="pm-sec-search-input"
                    value={sancionSearch}
                    onChange={(e) => setSancionSearch(e.target.value)}
                    placeholder={tr('Buscar por nombre, documento, matrícula o empresa...')}
                  />
                  {sancionSearch && (
                    <button
                      type="button"
                      className="pm-sec-search-clear"
                      onClick={() => setSancionSearch('')}
                      title={tr('Limpiar búsqueda')}
                    >
                      <IonIcon icon={closeOutline} />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="pm-sec-qr-side-btn"
                  onClick={() => setShowQrVerifier(true)}
                  title={tr('Escanear QR y verificar sanciones')}
                >
                  <IonIcon icon={qrCodeOutline} />
                  <span>QR</span>
                </button>
              </div>

              {/* Segment minimalista Postman */}
              <IonSegment
                className="pm-sec-segment"
                value={sancionFilter}
                onIonChange={(e) =>
                  setSancionFilter(
                    (e.detail.value as 'todas' | 'activas' | 'nogratas' | 'levantadas') || 'todas'
                  )
                }
              >
                <IonSegmentButton value="todas">
                  <IonLabel>Todas ({sancionCounts.todas})</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="activas">
                  <IonLabel>Activas ({sancionCounts.activas})</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="nogratas">
                  <IonLabel>No Gratas ({sancionCounts.nogratas})</IonLabel>
                </IonSegmentButton>
                <IonSegmentButton value="levantadas">
                  <IonLabel>Levantadas ({sancionCounts.levantadas})</IonLabel>
                </IonSegmentButton>
              </IonSegment>

              {sancionesFiltradas.length === 0 ? (
                <div className="pm-sec-empty">
                  No hay sanciones registradas bajo este filtro.
                </div>
              ) : (
                <div className="pm-sec-grid">
                  {sancionesFiltradas.map((s) => {
                    const esActiva = s.estado === 'Activa';
                    return (
                      <article key={s.id_sancion} className="pm-sec-card">
                        <div className="pm-sec-header">
                          {renderSubjectAvatar(s.nombre_sujeto, s.foto_url, s.tipo_sujeto)}
                          <div className="pm-sec-title-block">
                            <div className="pm-sec-title-row">
                              <h3 className="pm-sec-title" title={s.nombre_sujeto}>
                                {s.nombre_sujeto}
                              </h3>
                              <button
                                type="button"
                                className="pm-sec-icon-btn"
                                onClick={() => void handleEliminarSancion(s.id_sancion)}
                                title="Eliminar"
                              >
                                <IonIcon icon={trashOutline} />
                              </button>
                            </div>
                            <div className="pm-sec-meta">
                              <span className="pm-sec-doc">
                                {s.documento_identidad ? `DOC ${s.documento_identidad}` : s.tipo_sujeto}
                              </span>
                              {s.empresa_relacionada && s.empresa_relacionada !== s.nombre_sujeto && (
                                <>
                                  <span>&bull;</span>
                                  <span>{s.empresa_relacionada}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="pm-sec-stats-bar">
                          <div className="pm-sec-stat-item">
                            <span className={`pm-sec-stat-value ${esActiva ? 'danger' : 'success'}`}>
                              {s.estado}
                            </span>
                            <span className="pm-sec-stat-label">Estado</span>
                          </div>
                          <div className="pm-sec-stat-divider" />
                          <div className="pm-sec-stat-item">
                            <span className="pm-sec-stat-value">{s.gravedad}</span>
                            <span className="pm-sec-stat-label">Gravedad</span>
                          </div>
                          <div className="pm-sec-stat-divider" />
                          <div className="pm-sec-stat-item">
                            <span className={`pm-sec-stat-value ${s.es_no_grata ? 'primary' : ''}`}>
                              {s.es_no_grata ? 'No Grata' : s.tipo_sujeto}
                            </span>
                            <span className="pm-sec-stat-label">Lista</span>
                          </div>
                        </div>

                        <div className="pm-sec-detail-box">
                          <div className="pm-sec-detail-motivo">{s.motivo}</div>
                          <div className="pm-sec-detail-sub">
                            {s.articulo_manual} · {s.medida_aplicada}
                          </div>
                          <div className="pm-sec-detail-sub">
                            {s.terminal_nombre} · {new Date(s.fecha_registro).toLocaleString('es-PE')}
                            {s.denuncia_pnp ? ` · P.N.P.: ${s.denuncia_pnp}` : ''}
                          </div>
                        </div>

                        <div className="pm-sec-footer">
                          {esActiva ? (
                            <button
                              type="button"
                              className="pm-sec-btn-primary"
                              onClick={() => void handleLevantarSancion(s.id_sancion)}
                            >
                              <IonIcon icon={checkmarkCircleOutline} />
                              <span>Levantar Sanción</span>
                            </button>
                          ) : (
                            <div className="pm-sec-btn-outline" style={{ flex: 1, cursor: 'default' }}>
                              Sanción Levantada
                            </div>
                          )}
                          {s.foto_url && (
                            <button
                              type="button"
                              className="pm-sec-btn-outline"
                              onClick={() => setPreviewPhoto({ url: s.foto_url || '', title: s.nombre_sujeto })}
                            >
                              Ver foto
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CONTROL DIGITAL DE VISITAS Y PASES (4.2.7) */}
          {!loading && activeTab === 'visitas' && (
            <div>
              {visitas.length === 0 ? (
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '28px', textAlign: 'center', color: '#64748b', fontSize: '0.85rem' }}>
                  No hay visitas registradas aún.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {visitas.map((v) => (
                    <article
                      key={v.id_visita}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderLeft: v.estado_pase === 'Asignado' ? '4px solid var(--enapu-primary, #0c66e4)' : '4px solid #cbd5e1',
                        borderRadius: '12px',
                        padding: '16px 18px',
                        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {renderSubjectAvatar(v.nombres_apellidos, v.foto_url, 'Persona')}
                          <div>
                            <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{v.nombres_apellidos}</strong>
                            <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                              Doc: {v.documento_identidad}
                              {v.empresa_procedencia ? ` · ${v.empresa_procedencia}` : ''}
                            </div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            color: v.estado_pase === 'Asignado' ? '#0c66e4' : v.estado_pase === 'Devuelto' ? '#047857' : '#dc2626',
                          }}
                        >
                          Pase {v.numero_pase || v.codigo_visita} · {v.estado_pase}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '5px' }}>
                        {v.puerta_acceso} · Área: {v.area_visitada} · Autorizó: {v.autorizado_por}
                        {v.placa_vehiculo ? ` · Vehículo: ${v.placa_vehiculo}` : ''}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f1f5f9', flexWrap: 'wrap', gap: '8px' }}>
                        <span style={{ fontSize: '0.73rem', color: '#94a3b8' }}>
                          Ingreso: {new Date(v.fecha_ingreso).toLocaleString('es-PE')}
                          {v.fecha_salida ? ` · Salida: ${new Date(v.fecha_salida).toLocaleString('es-PE')}` : ''}
                        </span>
                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => void openTicketModal(v)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#0c66e4',
                              padding: 0,
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                            }}
                          >
                            <IonIcon icon={qrCodeOutline} />
                            <span>Ticket QR</span>
                          </button>
                          {!v.fecha_salida && (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleSalidaVisita(v.id_visita, 'Devuelto')}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: '#047857',
                                  padding: 0,
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Devolver pase y salir
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleSalidaVisita(v.id_visita, 'Perdido')}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: '#dc2626',
                                  padding: 0,
                                  fontSize: '0.78rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Reportar perdido
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SUMINISTROS Y AVITUALLAMIENTO (4.2.6) */}
          {!loading && activeTab === 'avituallamiento' && (
            <div>
              {avituallamientos.length === 0 ? (
                <div className="pm-sec-empty">
                  No hay solicitudes de suministros ni avituallamiento registradas.
                </div>
              ) : (
                <div className="pm-sec-grid">
                  {avituallamientos.map((a) => (
                    <article key={a.id_avituallamiento} className="pm-sec-card">
                      <div className="pm-sec-header">
                        {renderSubjectAvatar(a.nombre_nave, undefined, 'Flota')}
                        <div className="pm-sec-title-block">
                          <div className="pm-sec-title-row">
                            <h3 className="pm-sec-title" title={`${a.empresa_avituallamiento} · ${a.nombre_nave}`}>
                              {a.empresa_avituallamiento}
                            </h3>
                          </div>
                          <div className="pm-sec-meta">
                            <span className="pm-sec-doc">{a.nombre_nave}</span>
                            <span>&bull;</span>
                            <span>Placa {a.placa_vehiculo}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pm-sec-stats-bar">
                        <div className="pm-sec-stat-item">
                          <span className={`pm-sec-stat-value ${a.estado === 'Completado' ? 'success' : 'primary'}`}>
                            {a.estado}
                          </span>
                          <span className="pm-sec-stat-label">Estado</span>
                        </div>
                        <div className="pm-sec-stat-divider" />
                        <div className="pm-sec-stat-item">
                          <span className="pm-sec-stat-value">{Number(a.peso_declarado_kg || 0).toLocaleString()} kg</span>
                          <span className="pm-sec-stat-label">Declarado</span>
                        </div>
                        <div className="pm-sec-stat-divider" />
                        <div className="pm-sec-stat-item">
                          <span className="pm-sec-stat-value">
                            {a.peso_salida_destare_kg !== null && a.peso_salida_destare_kg !== undefined
                              ? `${a.peso_salida_destare_kg} kg`
                              : a.peso_ingreso_balanza_kg !== null && a.peso_ingreso_balanza_kg !== undefined
                                ? `${a.peso_ingreso_balanza_kg} kg`
                                : 'Pendiente'}
                          </span>
                          <span className="pm-sec-stat-label">Balanza</span>
                        </div>
                      </div>

                      <div className="pm-sec-detail-box">
                        <div className="pm-sec-detail-motivo">{a.detalle_viveres_rancho}</div>
                        <div className="pm-sec-detail-sub">
                          Agencia: {a.agencia_fluvial} · {a.aut_capitania ? 'Capitanía OK' : 'Sin Capitanía'} · {a.aut_aduana ? 'Aduana OK' : 'Sin Aduana'} · {a.epp_verificado ? 'EPP OK' : 'Sin EPP'}
                        </div>
                      </div>

                      <div className="pm-sec-footer">
                        {a.estado !== 'Completado' ? (
                          <button
                            type="button"
                            className="pm-sec-btn-primary"
                            onClick={() => void handleCompletarDestare(a)}
                          >
                            Registrar Destare y Salida
                          </button>
                        ) : (
                          <div className="pm-sec-btn-outline" style={{ flex: 1, cursor: 'default' }}>
                            Inspección Completada
                          </div>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: CONTROL DE ATRAQUE EN MUELLE (4.2.8) */}
          {!loading && activeTab === 'atraque' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <form
                onSubmit={handleValidarAtraqueManual}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '16px',
                }}
              >
                <h3 style={{ margin: '0 0 8px', fontSize: '0.98rem', fontWeight: 700, color: '#0f172a' }}>
                  Verificador de Seguridad para Atraque e Ingreso a Zona Operativa (Sec. 4.2.8)
                </h3>
                <p style={{ margin: '0 0 12px', fontSize: '0.82rem', color: '#64748b' }}>
                  Verifica en tiempo real si la nave, empresa o persona tiene sanciones activas o registro en Lista No Grata antes de autorizar su ingreso a Muelle 1 y 2.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                  <input
                    style={inputStyle}
                    list="seg-matriculas-datalist"
                    placeholder="Matrícula o IMO de Nave"
                    value={verifyQuery.matricula}
                    onChange={(e) => setVerifyQuery({ ...verifyQuery, matricula: e.target.value })}
                  />
                  <input
                    style={inputStyle}
                    list="seg-naves-datalist"
                    placeholder="Nombre de Nave o Persona"
                    value={verifyQuery.nombre}
                    onChange={(e) => {
                      const val = e.target.value;
                      const foundNave = flotaSuggestions.find((n) => n.nombre.toLowerCase() === val.toLowerCase());
                      setVerifyQuery({
                        ...verifyQuery,
                        nombre: val,
                        matricula: foundNave?.documento || verifyQuery.matricula,
                        empresa: foundNave?.empresa || verifyQuery.empresa,
                      });
                    }}
                  />
                  <input
                    style={inputStyle}
                    placeholder="DNI o RUC"
                    value={verifyQuery.documento}
                    onChange={(e) => setVerifyQuery({ ...verifyQuery, documento: e.target.value })}
                  />
                  <input
                    style={inputStyle}
                    list="seg-empresas-datalist"
                    placeholder="Empresa o Agencia"
                    value={verifyQuery.empresa}
                    onChange={(e) => setVerifyQuery({ ...verifyQuery, empresa: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
                  <button
                    type="submit"
                    disabled={verifying}
                    style={{
                      background: 'var(--enapu-primary, #0c66e4)',
                      border: 'none',
                      color: '#ffffff',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    {verifying ? 'Verificando...' : 'Validar Autorización'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReportarIntentoNoAutorizado()}
                    style={{
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      color: '#dc2626',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      fontWeight: 700,
                      fontSize: '0.84rem',
                      cursor: 'pointer',
                    }}
                  >
                    Impedir Atraque y Notificar Capitanía (4.2.8.g)
                  </button>
                </div>

                {verifyResult && (
                  <div
                    style={{
                      marginTop: '14px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      background: verifyResult.bloqueado ? '#fef2f2' : '#ecfdf5',
                      border: verifyResult.bloqueado ? '1px solid #fecaca' : '1px solid #a7f3d0',
                      color: verifyResult.bloqueado ? '#991b1b' : '#065f46',
                      fontSize: '0.85rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800 }}>
                      <IonIcon icon={verifyResult.bloqueado ? alertCircleOutline : checkmarkCircleOutline} />
                      <span>
                        {verifyResult.bloqueado
                          ? `INGRESO BLOQUEADO: ${verifyResult.sancion?.articulo_manual}`
                          : 'ACCESO AUTORIZADO: Sin sanciones activas ni inhabilitación vigente.'}
                      </span>
                    </div>
                    {verifyResult.sancion && (
                      <div style={{ marginTop: '4px' }}>
                        Sujeto: {verifyResult.sancion.nombre_sujeto} · Motivo: {verifyResult.sancion.motivo}
                      </div>
                    )}
                    {verifyResult.naveInfo && (
                      <div style={{ marginTop: '4px' }}>
                        Nave registrada en BD: {verifyResult.naveInfo.nombre_nave} ({verifyResult.naveInfo.matricula})
                      </div>
                    )}
                  </div>
                )}
              </form>

              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: '0.92rem', fontWeight: 700, color: '#0f172a' }}>
                  Naves Autorizadas en Muelle por Operaciones (4.2.8.d–e)
                </h4>
                {operacionesRecientes.length === 0 ? (
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>Sin operaciones activas en este momento.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {operacionesRecientes.slice(0, 10).map((op: any) => (
                      <div
                        key={op.id_operacion}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '8px',
                          padding: '10px 12px',
                          background: '#f8fafc',
                          borderRadius: '8px',
                          fontSize: '0.82rem',
                        }}
                      >
                        <div>
                          <strong>{op.nombre_nave}</strong> ({op.matricula || 'S/M'}) · {op.terminal_nombre} ·{' '}
                          <strong>{op.muelle}</strong>
                        </div>
                        <span style={{ fontWeight: 700, color: '#047857' }}>{op.estado_nombre || 'Autorizada'}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* MODAL REGISTRAR SANCIÓN */}
        <IonModal isOpen={showSancionModal} onDidDismiss={() => { setShowSancionModal(false); setSancionAcOpen(false); }}>
          <div style={{ padding: '20px', overflowY: 'auto', maxHeight: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontWeight: 800, color: '#0f172a' }}>Registrar Incidencia y Sanción</h3>
              <button type="button" onClick={() => { setShowSancionModal(false); setSancionAcOpen(false); }} style={{ border: 'none', background: 'transparent', fontSize: '22px', cursor: 'pointer' }}>
                <IonIcon icon={closeOutline} />
              </button>
            </div>
            <form onSubmit={handleCrearSancion} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <select
                style={inputStyle}
                value={sancionForm.tipo_sujeto}
                onChange={(e) => {
                  setSancionForm({ ...sancionForm, tipo_sujeto: e.target.value });
                  setSancionAcScope('Auto');
                  setSancionAcOpen(true);
                }}
              >
                <option value="Persona">Persona</option>
                <option value="Empresa">Empresa</option>
                <option value="Flota">Flota</option>
                <option value="Avituallamiento">Avituallamiento</option>
              </select>

              <div style={{ position: 'relative' }}>
                <input
                  style={inputStyle}
                  required
                  placeholder={
                    sancionForm.tipo_sujeto === 'Flota'
                      ? 'Buscar Flota (autocompleta matrícula y empresa)...'
                      : sancionForm.tipo_sujeto === 'Empresa' || sancionForm.tipo_sujeto === 'Avituallamiento'
                        ? 'Buscar Empresa (autocompleta RUC)...'
                        : 'Buscar Persona (autocompleta DNI y empresa)...'
                  }
                  value={sancionForm.nombre_sujeto}
                  onFocus={() => setSancionAcOpen(true)}
                  onBlur={() => setTimeout(() => setSancionAcOpen(false), 180)}
                  onChange={(e) => {
                    setSancionForm({ ...sancionForm, nombre_sujeto: e.target.value });
                    setSancionAcOpen(true);
                  }}
                />

                {sancionAcOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 4px)',
                      left: 0,
                      right: 0,
                      zIndex: 60,
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      boxShadow: '0 12px 28px rgba(15, 23, 42, 0.16)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        padding: '8px 12px',
                        background: '#f8fafc',
                        borderBottom: '1px solid #e2e8f0',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        {(['Auto', 'Flota', 'Empresa', 'Persona', 'Todos'] as const).map((sc) => {
                          const active = sancionAcScope === sc;
                          const label =
                            sc === 'Auto'
                              ? `Sugerido (${sancionForm.tipo_sujeto === 'Avituallamiento' ? 'Empresa' : sancionForm.tipo_sujeto})`
                              : sc;
                          return (
                            <button
                              key={sc}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setSancionAcScope(sc);
                              }}
                              style={{
                                border: 'none',
                                borderBottom: active ? '2px solid #0c66e4' : '2px solid transparent',
                                background: 'transparent',
                                color: active ? '#0c66e4' : '#64748b',
                                padding: '2px 0',
                                fontSize: '0.74rem',
                                fontWeight: active ? 700 : 500,
                                cursor: 'pointer',
                              }}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSancionAcOpen(false);
                        }}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#64748b',
                          fontSize: '0.74rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Cerrar
                      </button>
                    </div>

                    {sancionFilteredSuggestions.usedFallback && (
                      <div style={{ padding: '6px 12px', fontSize: '0.73rem', color: '#b45309', background: '#fffbeb', borderBottom: '1px solid #fde68a' }}>
                        Sin coincidencia exacta en {sancionFilteredSuggestions.scopeCategory}; mostrando resultados en otros catálogos:
                      </div>
                    )}

                    <div style={{ maxHeight: '190px', overflowY: 'auto' }}>
                      {sancionFilteredSuggestions.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSelectSancionSuggestion(item);
                          }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            background: '#ffffff',
                            border: 'none',
                            borderBottom: '1px solid #f1f5f9',
                            padding: '9px 12px',
                            cursor: 'pointer',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '10px',
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <IonIcon
                                icon={item.category === 'Flota' ? boatOutline : item.category === 'Empresa' ? businessOutline : peopleOutline}
                                style={{ color: '#64748b', fontSize: '14px', flexShrink: 0 }}
                              />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.nombre}</span>
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                              {item.sublabel}
                              {item.documento ? ` · ${item.documento}` : ''}
                              {item.empresa && item.empresa !== item.nombre ? ` · ${item.empresa}` : ''}
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              color: '#94a3b8',
                              flexShrink: 0,
                            }}
                          >
                            {item.category}
                          </span>
                        </button>
                      ))}

                      {sancionFilteredSuggestions.items.length === 0 && (
                        <div style={{ padding: '10px 12px', fontSize: '0.78rem', color: '#64748b' }}>
                          {sancionForm.nombre_sujeto.trim()
                            ? `No aparece en catálogo: se guardará manualmente "${sancionForm.nombre_sujeto.trim()}".`
                            : 'Escribe para buscar o ingresa manualmente una persona, empresa o nave.'}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input
                  style={inputStyle}
                  placeholder="DNI, RUC o Matrícula"
                  value={sancionForm.documento_identidad}
                  onChange={(e) => setSancionForm({ ...sancionForm, documento_identidad: e.target.value })}
                />
                <input
                  style={inputStyle}
                  list="seg-empresas-datalist"
                  placeholder="Empresa o Agencia vinculada"
                  value={sancionForm.empresa_relacionada}
                  onChange={(e) => setSancionForm({ ...sancionForm, empresa_relacionada: e.target.value })}
                />
              </div>
              <select style={inputStyle} value={sancionForm.articulo_manual} onChange={(e) => setSancionForm({ ...sancionForm, articulo_manual: e.target.value })}>
                {ARTICULOS_MANUAL.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <select style={inputStyle} value={sancionForm.gravedad} onChange={(e) => setSancionForm({ ...sancionForm, gravedad: e.target.value })}>
                  <option value="Leve">Leve</option>
                  <option value="Moderada">Moderada</option>
                  <option value="FALTA GRAVE">FALTA GRAVE</option>
                  <option value="Muy Grave">Muy Grave (P.N.P. y Capitanía)</option>
                </select>
                <select style={inputStyle} value={sancionForm.id_terminal} onChange={(e) => setSancionForm({ ...sancionForm, id_terminal: e.target.value })}>
                  <option value="">Terminal Portuario...</option>
                  {terminales.map((tm) => (
                    <option key={tm.id_terminal} value={tm.id_terminal}>{tm.nombre}</option>
                  ))}
                </select>
              </div>
              <select style={inputStyle} value={sancionForm.medida_aplicada} onChange={(e) => setSancionForm({ ...sancionForm, medida_aplicada: e.target.value })}>
                {MEDIDAS_MANUAL.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <input
                style={inputStyle}
                placeholder="N° Denuncia P.N.P. o Acta Capitanía (opcional)"
                value={sancionForm.denuncia_pnp}
                onChange={(e) => setSancionForm({ ...sancionForm, denuncia_pnp: e.target.value })}
              />
              <textarea
                style={{ ...inputStyle, minHeight: '76px' }}
                required
                placeholder="Descripción detallada del hecho e infracción..."
                value={sancionForm.motivo}
                onChange={(e) => setSancionForm({ ...sancionForm, motivo: e.target.value })}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#0f172a' }}>
                <input
                  type="checkbox"
                  checked={sancionForm.es_no_grata}
                  onChange={(e) => setSancionForm({ ...sancionForm, es_no_grata: e.target.checked })}
                />
                <span>Registrar en Lista de Personas o Entidades No Gratas (Sec. 4.2.7.f)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#0f172a' }}>
                <input
                  type="checkbox"
                  checked={sancionForm.inhabilitado_ingreso}
                  onChange={(e) => setSancionForm({ ...sancionForm, inhabilitado_ingreso: e.target.checked })}
                />
                <span>Inhabilitar para futuros trabajos e ingreso en Terminal (Sec. 4.2.4.c)</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                {renderSubjectAvatar(sancionForm.nombre_sujeto || 'SN', sancionForm.foto_url, sancionForm.tipo_sujeto)}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                    Fotografía de referencia
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                    {uploadingPhoto ? 'Subiendo imagen al servidor...' : 'Sube una foto de la persona, nave o documento.'}
                  </div>
                </div>
                <label
                  style={{
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    color: '#0f172a',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <IonIcon icon={cameraOutline} />
                  <span>{sancionForm.foto_url ? 'Cambiar' : 'Subir foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      void handleUploadSeguridadPhoto(f, 'sancion');
                    }}
                  />
                </label>
                {sancionForm.foto_url && (
                  <button
                    type="button"
                    onClick={() => setSancionForm((prev) => ({ ...prev, foto_url: '' }))}
                    style={{ background: 'transparent', border: 'none', color: '#dc2626', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Quitar
                  </button>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowSancionModal(false)} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}>
                  Cancelar
                </button>
                <button type="submit" disabled={uploadingPhoto} className="pm-sec-btn-primary" style={{ flex: 'none', padding: '9px 18px' }}>
                  {uploadingPhoto ? 'Subiendo foto...' : 'Guardar Sanción'}
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* MODAL REGISTRAR VISITA */}
        <IonModal isOpen={showVisitaModal} onDidDismiss={() => setShowVisitaModal(false)}>
          <div style={{ padding: '20px', overflowY: 'auto', maxHeight: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontWeight: 800, color: '#0f172a' }}>Control de Acceso de Visita</h3>
              <button type="button" onClick={() => setShowVisitaModal(false)} style={{ border: 'none', background: 'transparent', fontSize: '22px', cursor: 'pointer' }}>
                <IonIcon icon={closeOutline} />
              </button>
            </div>
            <form onSubmit={handleRegistrarVisita} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <select style={inputStyle} value={visitaForm.puerta_acceso} onChange={(e) => setVisitaForm({ ...visitaForm, puerta_acceso: e.target.value })}>
                <option value="Puerta 2 - Principal Peatonal">Puerta 2 - Principal Peatonal</option>
                <option value="Puerta 1 - Balanza Carga Pesada">Puerta 1 - Balanza Carga Pesada</option>
              </select>
              <select style={inputStyle} value={visitaForm.tipo_visitante} onChange={(e) => setVisitaForm({ ...visitaForm, tipo_visitante: e.target.value })}>
                <option value="Visita General">Visita General</option>
                <option value="Cliente">Cliente</option>
                <option value="Proveedor">Proveedor</option>
                <option value="Tripulante">Tripulante</option>
                <option value="Trabajador Portuario">Trabajador Portuario</option>
                <option value="Agente de Aduana">Agente de Aduana</option>
              </select>
              <div style={{ position: 'relative' }}>
                <input
                  style={inputStyle}
                  required
                  placeholder="Nombres y apellidos (busca registradas o escribe manualmente)"
                  value={visitaForm.nombres_apellidos}
                  onFocus={() => setVisitaAcOpen(true)}
                  onBlur={() => setTimeout(() => setVisitaAcOpen(false), 180)}
                  onChange={(e) => {
                    setVisitaForm({ ...visitaForm, nombres_apellidos: e.target.value });
                    setVisitaAcOpen(true);
                  }}
                />
                {visitaAcOpen && visitaFilteredSuggestions.length > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 4px)',
                      left: 0,
                      right: 0,
                      zIndex: 60,
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '10px',
                      boxShadow: '0 12px 28px rgba(15, 23, 42, 0.16)',
                      maxHeight: '175px',
                      overflowY: 'auto',
                    }}
                  >
                    {visitaFilteredSuggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setVisitaForm((prev) => ({
                            ...prev,
                            nombres_apellidos: item.nombre,
                            documento_identidad: item.documento || prev.documento_identidad,
                            empresa_procedencia: item.empresa || prev.empresa_procedencia,
                            foto_url: item.foto || prev.foto_url,
                          }));
                          setVisitaAcOpen(false);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          background: '#ffffff',
                          border: 'none',
                          borderBottom: '1px solid #f1f5f9',
                          padding: '8px 12px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>{item.nombre}</div>
                        <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
                          {item.sublabel}
                          {item.documento ? ` · ${item.documento}` : ''}
                          {item.empresa ? ` · ${item.empresa}` : ''}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input style={inputStyle} required placeholder="DNI o Documento" value={visitaForm.documento_identidad} onChange={(e) => setVisitaForm({ ...visitaForm, documento_identidad: e.target.value })} />
                <input style={inputStyle} list="seg-empresas-datalist" placeholder="Empresa o Agencia" value={visitaForm.empresa_procedencia} onChange={(e) => setVisitaForm({ ...visitaForm, empresa_procedencia: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input style={inputStyle} required placeholder="Área visitada" value={visitaForm.area_visitada} onChange={(e) => setVisitaForm({ ...visitaForm, area_visitada: e.target.value })} />
                <input style={inputStyle} list="seg-autorizadores-datalist" required placeholder="Autorizado por (ENAPU)" value={visitaForm.autorizado_por} onChange={(e) => setVisitaForm({ ...visitaForm, autorizado_por: e.target.value })} />
              </div>
              <input style={inputStyle} required placeholder="Motivo de visita" value={visitaForm.motivo_visita} onChange={(e) => setVisitaForm({ ...visitaForm, motivo_visita: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input style={inputStyle} placeholder="N° Pase visitante (opcional)" value={visitaForm.numero_pase} onChange={(e) => setVisitaForm({ ...visitaForm, numero_pase: e.target.value })} />
                <input style={inputStyle} placeholder="Placa de vehículo (opcional)" value={visitaForm.placa_vehiculo} onChange={(e) => setVisitaForm({ ...visitaForm, placa_vehiculo: e.target.value })} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
                {renderSubjectAvatar(visitaForm.nombres_apellidos || 'VS', visitaForm.foto_url, 'Persona')}
                <div style={{ flex: 1, fontSize: '0.76rem', color: '#475569' }}>
                  Fotografía del visitante (opcional)
                </div>
                <label
                  style={{
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    color: '#0f172a',
                    padding: '6px 10px',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <IonIcon icon={cameraOutline} />
                  <span>{visitaForm.foto_url ? 'Cambiar' : 'Subir foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      void handleUploadSeguridadPhoto(f, 'visita');
                    }}
                  />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowVisitaModal(false)} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}>
                  Cancelar
                </button>
                <button type="submit" style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: 'var(--enapu-primary, #0c66e4)', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}>
                  Validar e Emitir Pase
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* MODAL TICKET QR DE VISITA */}
        <IonModal isOpen={Boolean(ticketVisita)} onDidDismiss={() => setTicketVisita(null)}>
          {ticketVisita && (
            <div style={{ padding: '24px', textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 6px', fontWeight: 800 }}>Ticket Digital de Visita</h3>
              <p style={{ margin: '0 0 14px', fontSize: '0.84rem', color: '#64748b' }}>
                {ticketVisita.codigo_visita} · Pase {ticketVisita.numero_pase}
              </p>
              {ticketQrImg && <img src={ticketQrImg} alt="QR Visita" style={{ width: '200px', height: '200px', margin: '0 auto 14px', display: 'block' }} />}
              <div style={{ textAlign: 'left', fontSize: '0.84rem', background: '#f8fafc', padding: '12px', borderRadius: '10px', lineHeight: 1.55 }}>
                <div><strong>Visitante:</strong> {ticketVisita.nombres_apellidos} ({ticketVisita.documento_identidad})</div>
                <div><strong>Puerta:</strong> {ticketVisita.puerta_acceso}</div>
                <div><strong>Área:</strong> {ticketVisita.area_visitada}</div>
                <div><strong>Autorizado por:</strong> {ticketVisita.autorizado_por}</div>
              </div>
              <button
                type="button"
                onClick={() => setTicketVisita(null)}
                style={{ marginTop: '16px', padding: '9px 20px', borderRadius: '8px', border: 'none', background: 'var(--enapu-primary, #0c66e4)', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
              >
                Cerrar
              </button>
            </div>
          )}
        </IonModal>

        {/* MODAL REGISTRAR AVITUALLAMIENTO */}
        <IonModal isOpen={showAvitModal} onDidDismiss={() => setShowAvitModal(false)}>
          <div style={{ padding: '20px', overflowY: 'auto', maxHeight: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontWeight: 800, color: '#0f172a' }}>Solicitud de Avituallamiento (4.2.6)</h3>
              <button type="button" onClick={() => setShowAvitModal(false)} style={{ border: 'none', background: 'transparent', fontSize: '22px', cursor: 'pointer' }}>
                <IonIcon icon={closeOutline} />
              </button>
            </div>
            <form onSubmit={handleRegistrarAvit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input style={inputStyle} list="seg-empresas-datalist" required placeholder="Agencia Fluvial" value={avitForm.agencia_fluvial} onChange={(e) => setAvitForm({ ...avitForm, agencia_fluvial: e.target.value })} />
                <input style={inputStyle} list="seg-empresas-datalist" required placeholder="Empresa de Avituallamiento" value={avitForm.empresa_avituallamiento} onChange={(e) => setAvitForm({ ...avitForm, empresa_avituallamiento: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    style={inputStyle}
                    required
                    placeholder="Nombre de la Nave"
                    value={avitForm.nombre_nave}
                    onFocus={() => setAvitNaveAcOpen(true)}
                    onBlur={() => setTimeout(() => setAvitNaveAcOpen(false), 180)}
                    onChange={(e) => {
                      setAvitForm({ ...avitForm, nombre_nave: e.target.value });
                      setAvitNaveAcOpen(true);
                    }}
                  />
                  {avitNaveAcOpen && avitNaveFilteredSuggestions.length > 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 4px)',
                        left: 0,
                        right: 0,
                        zIndex: 60,
                        background: '#ffffff',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        boxShadow: '0 12px 28px rgba(15, 23, 42, 0.16)',
                        maxHeight: '165px',
                        overflowY: 'auto',
                      }}
                    >
                      {avitNaveFilteredSuggestions.map((nv) => (
                        <button
                          key={nv.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setAvitForm((prev) => ({
                              ...prev,
                              nombre_nave: nv.nombre,
                              matricula_nave: nv.documento || prev.matricula_nave,
                              agencia_fluvial: prev.agencia_fluvial || nv.empresa,
                            }));
                            setAvitNaveAcOpen(false);
                          }}
                          style={{
                            width: '100%',
                            textAlign: 'left',
                            background: '#ffffff',
                            border: 'none',
                            borderBottom: '1px solid #f1f5f9',
                            padding: '8px 10px',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{nv.nombre}</div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            {nv.documento || 'Sin matrícula'}{nv.empresa ? ` · ${nv.empresa}` : ''}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <input style={inputStyle} list="seg-matriculas-datalist" placeholder="Matrícula IMO" value={avitForm.matricula_nave} onChange={(e) => setAvitForm({ ...avitForm, matricula_nave: e.target.value })} />
              </div>
              <textarea style={{ ...inputStyle, minHeight: '68px' }} required placeholder="Detalle nominal de víveres, rancho, peso y envase..." value={avitForm.detalle_viveres_rancho} onChange={(e) => setAvitForm({ ...avitForm, detalle_viveres_rancho: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input style={inputStyle} required placeholder="Placa vehículo" value={avitForm.placa_vehiculo} onChange={(e) => setAvitForm({ ...avitForm, placa_vehiculo: e.target.value })} />
                <input style={inputStyle} type="number" placeholder="Peso declarado (kg)" value={avitForm.peso_declarado_kg} onChange={(e) => setAvitForm({ ...avitForm, peso_declarado_kg: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input style={inputStyle} required placeholder="Nombre del chofer" value={avitForm.chofer_nombre} onChange={(e) => setAvitForm({ ...avitForm, chofer_nombre: e.target.value })} />
                <input style={inputStyle} required placeholder="Licencia de Conducir" value={avitForm.chofer_licencia} onChange={(e) => setAvitForm({ ...avitForm, chofer_licencia: e.target.value })} />
              </div>
              <input style={inputStyle} placeholder="Nombres y DNI de acompañantes" value={avitForm.acompanantes} onChange={(e) => setAvitForm({ ...avitForm, acompanantes: e.target.value })} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input style={inputStyle} placeholder="Ref. Factura Comercial" value={avitForm.factura_comercial_ref} onChange={(e) => setAvitForm({ ...avitForm, factura_comercial_ref: e.target.value })} />
                <input style={inputStyle} type="number" placeholder="Peso ingreso Balanza 1 (kg)" value={avitForm.peso_ingreso_balanza_kg} onChange={(e) => setAvitForm({ ...avitForm, peso_ingreso_balanza_kg: e.target.value })} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
                <input type="checkbox" checked={avitForm.aut_capitania} onChange={(e) => setAvitForm({ ...avitForm, aut_capitania: e.target.checked })} />
                <span>Autorización escrita de Capitanía de Puerto (4.2.6.b)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
                <input type="checkbox" checked={avitForm.aut_aduana} onChange={(e) => setAvitForm({ ...avitForm, aut_aduana: e.target.checked })} />
                <span>Autorización de Aduana y Factura Comercial (4.2.6.c-d)</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem' }}>
                <input type="checkbox" checked={avitForm.epp_verificado} onChange={(e) => setAvitForm({ ...avitForm, epp_verificado: e.target.checked })} />
                <span>EPP completo verificado: casco, botines y guantes (4.2.6.g)</span>
              </label>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button type="button" onClick={() => setShowAvitModal(false)} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}>
                  Cancelar
                </button>
                <button type="submit" className="pm-sec-btn-primary" style={{ flex: 'none', padding: '9px 18px' }}>
                  Registrar Ingreso
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        <datalist id="seg-empresas-datalist">
          <option value="ENAPU S.A." />
          {empresaSuggestions.map((emp) => (
            <option key={emp.id} value={emp.nombre} />
          ))}
        </datalist>

        <datalist id="seg-naves-datalist">
          {flotaSuggestions.map((nv) => (
            <option key={nv.id} value={nv.nombre} />
          ))}
        </datalist>

        <datalist id="seg-matriculas-datalist">
          {flotaSuggestions
            .filter((nv) => Boolean(nv.documento))
            .map((nv) => (
              <option key={nv.id} value={nv.documento}>{`${nv.documento} - ${nv.nombre}`}</option>
            ))}
        </datalist>

        <datalist id="seg-autorizadores-datalist">
          {catalogUsuarios
            .filter((u) => u?.tipo_cuenta === 'interno' && u?.nombres_apellidos)
            .map((u) => (
              <option key={u.id_usuario ?? u.nombres_apellidos} value={u.nombres_apellidos} />
            ))}
        </datalist>

        <IonModal isOpen={Boolean(previewPhoto)} onDidDismiss={() => setPreviewPhoto(null)}>
          {previewPhoto && (
            <div style={{ padding: '20px', textAlign: 'center', background: '#0f172a', color: '#ffffff', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '14px' }}>
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{previewPhoto.title}</div>
              <img
                src={previewPhoto.url}
                alt={previewPhoto.title}
                style={{ maxWidth: '100%', maxHeight: '72vh', borderRadius: '10px', objectFit: 'contain' }}
              />
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid #475569', background: '#1e293b', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
              >
                Cerrar
              </button>
            </div>
          )}
        </IonModal>

        <QrCameraVerifierModal
          isOpen={showQrVerifier}
          onDidDismiss={() => setShowQrVerifier(false)}
          title={tr('Escanear QR · Control de Acceso')}
          localSanciones={sanciones as any}
          quickSamples={[
            ...sanciones
              .filter((s) => s.estado === 'Activa')
              .slice(0, 2)
              .map((s) => ({
                label: `Sancionado: ${s.documento_identidad || s.nombre_sujeto}`,
                payload: JSON.stringify({
                  nombre: s.nombre_sujeto,
                  documento: s.documento_identidad || '',
                  empresa: s.empresa_relacionada || '',
                }),
                tone: (s.es_no_grata || s.inhabilitado_ingreso ? 'danger' : 'amber') as 'danger' | 'amber',
              })),
            ...(visitas[0]
              ? [
                  {
                    label: `Visita: ${visitas[0].nombres_apellidos}`,
                    payload: JSON.stringify({
                      codigo_visita: visitas[0].codigo_visita,
                      documento: visitas[0].documento_identidad,
                      nombre: visitas[0].nombres_apellidos,
                      pase: visitas[0].numero_pase || '',
                    }),
                    tone: 'primary' as const,
                  },
                ]
              : []),
          ]}
          onOpenSanciones={(san) => {
            setShowQrVerifier(false);
            setActiveTab('sanciones');
            setSancionFilter(san.es_no_grata ? 'nogratas' : 'activas');
            setSancionSearch(san.nombre_sujeto || san.documento_identidad || '');
            setToastMsg(`Mostrando sanción de ${san.nombre_sujeto}`);
            setShowToast(true);
          }}
        />

        <IonToast isOpen={showToast} message={toastMsg} duration={3200} onDidDismiss={() => setShowToast(false)} />
      </IonContent>
    </IonPage>
  );
};

export default SeguridadPortuaria;
