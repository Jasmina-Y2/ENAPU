import React, { useEffect, useMemo, useState } from 'react';
import {
  IonIcon,
  IonLabel,
  IonModal,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  alertCircleOutline,
  cameraOutline,
  closeOutline,
  downloadOutline,
  qrCodeOutline,
  scanOutline,
  trashOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import QrCameraVerifierModal, { VisitQrVerificationResult } from './QrCameraVerifierModal';
import {
  SeguridadVisita,
  downloadVisitPassCard,
  generateVisitQrDataUrl,
} from '../utils/visitPassCard';
import '../pages/SeguridadPortuaria.css';

export const OFFLINE_SANCIONES_KEY = 'enapu_offline_sanciones_v1';
const OFFLINE_SEG_CATALOGS_KEY = 'enapu_seguridad_catalogs_v1';

interface PersonaSuggestion {
  id: string;
  sublabel: string;
  nombre: string;
  documento: string;
  empresa: string;
  foto: string;
}

interface OperacionesVisitasPanelProps {
  openModalTrigger: number;
  openQrTrigger?: number;
  onCountChange?: (total: number) => void;
}

export const formatFechaMarcada = (raw?: string | Date | null): string => {
  if (!raw) return 'fecha registrada';
  const d = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleString('es-PE', {
    timeZone: 'America/Lima',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const OperacionesVisitasPanel: React.FC<OperacionesVisitasPanelProps> = ({
  openModalTrigger,
  openQrTrigger = 0,
  onCountChange,
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState<boolean>(false);
  const [visitas, setVisitas] = useState<SeguridadVisita[]>([]);
  const [sanciones, setSanciones] = useState<any[]>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_SANCIONES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [terminales, setTerminales] = useState<any[]>([]);
  const [catalogPersonas, setCatalogPersonas] = useState<any[]>([]);
  const [catalogUsuarios, setCatalogUsuarios] = useState<any[]>([]);
  const [catalogClientes, setCatalogClientes] = useState<any[]>([]);
  const [catalogEmpresas, setCatalogEmpresas] = useState<any[]>([]);
  const [catalogNaves, setCatalogNaves] = useState<any[]>([]);

  const [filterSeg, setFilterSeg] = useState<'todas' | 'activas' | 'listanegra' | 'finalizadas'>('todas');
  const [showModal, setShowModal] = useState<boolean>(false);
  const [showQrVerifier, setShowQrVerifier] = useState<boolean>(false);
  const [visitaAcOpen, setVisitaAcOpen] = useState<boolean>(false);
  const [uploadingPhoto, setUploadingPhoto] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [ticketVisita, setTicketVisita] = useState<SeguridadVisita | null>(null);
  const [ticketQrImg, setTicketQrImg] = useState<string>('');
  const [previewPhoto, setPreviewPhoto] = useState<{ url: string; title: string } | null>(null);
  const [toastMsg, setToastMsg] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);
  const [remoteBlockMatch, setRemoteBlockMatch] = useState<{ sancion: any; fechaMarcada: string } | null>(null);

  const [visitaForm, setVisitaForm] = useState({
    id_terminal: user?.id_terminal ? String(user.id_terminal) : '',
    puerta_acceso: 'Puerta 2 - Principal Peatonal',
    tipo_visitante: 'Visita General',
    nombres_apellidos: '',
    documento_identidad: '',
    empresa_procedencia: '',
    empresa_destino: '',
    flota_destino: '',
    area_visitada: '',
    motivo_visita: '',
    autorizado_por: user?.nombres_apellidos || '',
    numero_pase: '',
    placa_vehiculo: '',
    foto_url: '',
    observaciones: '',
  });

  useEffect(() => {
    if (openQrTrigger > 0) {
      setShowQrVerifier(true);
    }
  }, [openQrTrigger]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const cargarVisitasYCatalogos = async () => {
    setLoading(true);
    try {
      const [visRes, sancRes, termRes, cliRes, empRes, usrRes, perRes, naveRes] = await Promise.all([
        fetch(`${ENDPOINTS.SEGURIDAD}/visitas`).then((r) => r.json()).catch(() => null),
        fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.TERMINAL).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.CLIENTE).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.EMPRESAS).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.USUARIO).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.PERSONA).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.NAVE).then((r) => r.json()).catch(() => null),
      ]);

      if (visRes?.success && Array.isArray(visRes.data)) {
        setVisitas(visRes.data);
        onCountChange?.(visRes.data.length);
      }
      if (sancRes?.success && Array.isArray(sancRes.data)) {
        setSanciones(sancRes.data);
        try {
          localStorage.setItem(OFFLINE_SANCIONES_KEY, JSON.stringify(sancRes.data));
        } catch {}
      }
      if (termRes?.success && Array.isArray(termRes.data)) setTerminales(termRes.data);
      if (cliRes?.success && Array.isArray(cliRes.data)) setCatalogClientes(cliRes.data);
      if (empRes?.success && Array.isArray(empRes.data)) setCatalogEmpresas(empRes.data);
      if (usrRes?.success && Array.isArray(usrRes.data)) setCatalogUsuarios(usrRes.data);
      if (perRes?.success && Array.isArray(perRes.data)) setCatalogPersonas(perRes.data);
      if (naveRes?.success && Array.isArray(naveRes.data)) setCatalogNaves(naveRes.data);

      if (!cliRes && !usrRes && !perRes) {
        try {
          const cached = JSON.parse(localStorage.getItem(OFFLINE_SEG_CATALOGS_KEY) || '{}');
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
    void cargarVisitasYCatalogos();
  }, []);

  useEffect(() => {
    if (openModalTrigger > 0) {
      setShowModal(true);
    }
  }, [openModalTrigger]);

  // Validación en vivo contra Lista Negra local y backend mientras se escribe
  const localBlockMatch = useMemo(() => {
    const tokens = [
      visitaForm.documento_identidad,
      visitaForm.nombres_apellidos,
      visitaForm.empresa_procedencia,
    ]
      .map((v) => String(v || '').trim().toLowerCase())
      .filter((v) => v.length >= 3);

    if (tokens.length === 0) return null;

    const matched = sanciones.find((s) => {
      if (s?.estado !== 'Activa') return false;
      if (!s?.es_no_grata && !s?.inhabilitado_ingreso) return false;
      const doc = String(s.documento_identidad || '').trim().toLowerCase();
      const subj = String(s.nombre_sujeto || '').trim().toLowerCase();
      const emp = String(s.empresa_relacionada || '').trim().toLowerCase();
      return tokens.some((tk) => (doc && doc === tk) || (subj && subj === tk) || (emp && emp === tk));
    });

    if (!matched) return null;
    return {
      sancion: matched,
      fechaMarcada: formatFechaMarcada(matched.fecha_registro),
    };
  }, [sanciones, visitaForm.documento_identidad, visitaForm.nombres_apellidos, visitaForm.empresa_procedencia]);

  useEffect(() => {
    if (!showModal) {
      setRemoteBlockMatch(null);
      return;
    }
    const doc = visitaForm.documento_identidad.trim();
    const nom = visitaForm.nombres_apellidos.trim();
    const emp = visitaForm.empresa_procedencia.trim();
    if (doc.length < 3 && nom.length < 3 && emp.length < 3) {
      setRemoteBlockMatch(null);
      return;
    }

    const timer = setTimeout(async () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      try {
        const qs = new URLSearchParams({ documento: doc, nombre: nom, empresa: emp }).toString();
        const res = await fetch(`${ENDPOINTS.SEGURIDAD}/validar-acceso?${qs}`).then((r) => r.json());
        if (res?.success && res.data?.bloqueado && res.data?.sancion) {
          setRemoteBlockMatch({
            sancion: res.data.sancion,
            fechaMarcada: res.data.fecha_marcada || formatFechaMarcada(res.data.sancion.fecha_registro),
          });
        } else {
          setRemoteBlockMatch(null);
        }
      } catch {}
    }, 320);

    const handleReportForgery = async (visitRes: VisitQrVerificationResult) => {
    const sujeto =
      visitRes.visita?.nombres_apellidos ||
      visitRes.datosQrLeidos.nombre ||
      'Visitante con QR Inválido';
    const doc =
      visitRes.visita?.documento_identidad ||
      visitRes.datosQrLeidos.documento ||
      'SIN-DOC';
    const empresa =
      visitRes.visita?.empresa_destino ||
      visitRes.visita?.empresa_procedencia ||
      '';

    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_terminal: user?.id_terminal ? Number(user.id_terminal) : null,
          terminal_nombre: user?.terminal_nombre || 'Terminal Portuario',
          tipo_sujeto: 'Persona',
          nombre_sujeto: sujeto,
          documento_identidad: doc,
          empresa_relacionada: empresa || null,
          articulo_manual: '4.1.c Documento de Identidad o Fotocontrol Falso (P.N.P.)',
          gravedad: 'Muy Grave',
          medida_aplicada: 'Inhabilitado permanente y Lista No Grata (4.2.4.c y 4.2.7.f)',
          es_no_grata: true,
          inhabilitado_ingreso: true,
          motivo: `Intento de ingreso con Pase QR inválido o falsificado (${visitRes.estadoVerificacion}): ${visitRes.motivoInvalidez || 'Firma QR rechazada'}.`,
          registrado_por: user?.nombres_apellidos || 'Control de Visitas',
        }),
      });
      if (resp.ok) {
        setShowQrVerifier(false);
        notify('Sanción Art. 4.1.c registrada en Lista No Grata.');
        void cargarVisitasYCatalogos();
      } else {
        notify('No se pudo registrar la sanción automática.');
      }
    } catch {
      notify('Error de conexión al registrar la sanción.');
    }
  };

  return () => clearTimeout(timer);
  }, [showModal, visitaForm.documento_identidad, visitaForm.nombres_apellidos, visitaForm.empresa_procedencia]);

  const activeBlacklistAlert = localBlockMatch || remoteBlockMatch;

  const personaSuggestions = useMemo<PersonaSuggestion[]>(() => {
    const map = new Map<string, PersonaSuggestion>();
    const pushPer = (nombreRaw: any, docRaw: any, empRaw: any, fotoRaw: any, sublabel: string, idPrefix: string) => {
      const nombre = String(nombreRaw || '').trim();
      if (!nombre) return;
      const key = nombre.toLowerCase();
      const doc = String(docRaw || '').trim();
      const empresa = String(empRaw || '').trim();
      const foto = String(fotoRaw || '').trim();
      const existing = map.get(key);
      if (existing) {
        if (!existing.documento && doc) existing.documento = doc;
        if (!existing.empresa && empresa) existing.empresa = empresa;
        if (!existing.foto && foto) existing.foto = foto;
        return;
      }
      map.set(key, { id: `${idPrefix}-${key}`, sublabel, nombre, documento: doc, empresa, foto });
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

  const empresaList = useMemo<string[]>(() => {
    const set = new Set<string>(['ENAPU S.A.']);
    catalogClientes.forEach((c) => c?.razon_social && set.add(String(c.razon_social).trim()));
    catalogEmpresas.forEach((e) => (e?.razon_social || e?.nombre_comercial) && set.add(String(e.razon_social || e.nombre_comercial).trim()));
    return Array.from(set).sort();
  }, [catalogClientes, catalogEmpresas]);

  const visitaFilteredSuggestions = useMemo(() => {
    const q = visitaForm.nombres_apellidos.trim().toLowerCase();
    if (!q) return personaSuggestions.slice(0, 10);
    return personaSuggestions
      .filter((item) => `${item.nombre} ${item.documento} ${item.empresa}`.toLowerCase().includes(q))
      .slice(0, 10);
  }, [personaSuggestions, visitaForm.nombres_apellidos]);

  const counts = useMemo(
    () => ({
      todas: visitas.length,
      activas: visitas.filter((v) => !v.fecha_salida && !v.estado_pase.includes('Rechazado')).length,
      listanegra: visitas.filter((v) => v.estado_pase.includes('Lista Negra')).length,
      finalizadas: visitas.filter((v) => Boolean(v.fecha_salida)).length,
    }),
    [visitas]
  );

  const visitasFiltradas = useMemo(() => {
    return visitas.filter((v) => {
      if (filterSeg === 'activas') return !v.fecha_salida && !v.estado_pase.includes('Rechazado');
      if (filterSeg === 'listanegra') return v.estado_pase.includes('Lista Negra');
      if (filterSeg === 'finalizadas') return Boolean(v.fecha_salida);
      return true;
    });
  }, [visitas, filterSeg]);

  const openTicketModal = async (vis: SeguridadVisita) => {
    setTicketVisita(vis);
    try {
      const qr = await generateVisitQrDataUrl(vis);
      setTicketQrImg(qr);
    } catch {
      setTicketQrImg('');
    }
  };

  const handleUploadFoto = async (file: File | undefined) => {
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
      const uploadId = user?.id_usuario || 'visita';
      const upRes = await fetch(`${ENDPOINTS.UPLOAD}/documento/${uploadId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64: dataUrl,
          filename: file.name || `visita-${Date.now()}.jpg`,
          mimeType: file.type || 'image/jpeg',
        }),
      });
      const upJson = await upRes.json().catch(() => null);
      if (upRes.ok && upJson?.success && upJson?.url) {
        finalUrl = upJson.url;
      }
      setVisitaForm((prev) => ({ ...prev, foto_url: finalUrl }));
      notify('Fotografía adjuntada.');
    } catch {
      notify('No se pudo subir la fotografía.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const enviarVisita = async (modoListaNegra?: 'rechazado' | 'observado') => {
    if (
      !visitaForm.nombres_apellidos.trim() ||
      !visitaForm.documento_identidad.trim() ||
      !visitaForm.area_visitada.trim() ||
      !visitaForm.motivo_visita.trim() ||
      !visitaForm.autorizado_por.trim()
    ) {
      notify('Completa nombres, documento, área visitada, motivo y quien autoriza.');
      return;
    }

    setSubmitting(true);
    const termObj = terminales.find((x) => Number(x.id_terminal) === Number(visitaForm.id_terminal));
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/visitas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...visitaForm,
          id_terminal: visitaForm.id_terminal ? Number(visitaForm.id_terminal) : null,
          terminal_nombre: termObj?.nombre || user?.terminal_nombre || 'Terminal Portuario',
          ...(modoListaNegra ? { modo_lista_negra: modoListaNegra } : {}),
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.success) {
        if (json?.blockedBySecurity && json?.sancion) {
          setRemoteBlockMatch({
            sancion: json.sancion,
            fechaMarcada: json.fecha_marcada || formatFechaMarcada(json.sancion.fecha_registro),
          });
        }
        notify(json?.message || 'Ingreso bloqueado por Lista Negra.');
        return;
      }

      setShowModal(false);
      setRemoteBlockMatch(null);
      setVisitaForm((prev) => ({
        ...prev,
        nombres_apellidos: '',
        documento_identidad: '',
        empresa_procedencia: '',
        empresa_destino: '',
        flota_destino: '',
        area_visitada: '',
        motivo_visita: '',
        numero_pase: '',
        placa_vehiculo: '',
        foto_url: '',
        observaciones: '',
      }));
      notify(json.message || 'Registro guardado.');
      if (json.data && modoListaNegra !== 'rechazado') {
        void openTicketModal(json.data);
      }
      void cargarVisitasYCatalogos();
    } catch {
      notify('Error de conexión al guardar la visita.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSalidaVisita = async (id: number, estadoPase: 'Devuelto' | 'Perdido') => {
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/visitas/${id}/salida`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado_pase: estadoPase }),
      });
      if (resp.ok) {
        notify(`Salida registrada (Pase: ${estadoPase}).`);
        void cargarVisitasYCatalogos();
      }
    } catch {}
  };

  const handleEliminarVisita = async (id: number) => {
    if (!window.confirm('¿Eliminar este registro de visita?')) return;
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/visitas/${id}`, { method: 'DELETE' });
      if (resp.ok) {
        setVisitas((prev) => {
          const next = prev.filter((x) => x.id_visita !== id);
          onCountChange?.(next.length);
          return next;
        });
        notify('Registro eliminado.');
      }
    } catch {}
  };

  const getInitials = (name: string) => {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'VS';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  };

  const renderAvatar = (nombre: string, fotoUrl?: string | null) => {
    const handleReportForgery = async (visitRes: VisitQrVerificationResult) => {
    const sujeto =
      visitRes.visita?.nombres_apellidos ||
      visitRes.datosQrLeidos.nombre ||
      'Visitante con QR Inválido';
    const doc =
      visitRes.visita?.documento_identidad ||
      visitRes.datosQrLeidos.documento ||
      'SIN-DOC';
    const empresa =
      visitRes.visita?.empresa_destino ||
      visitRes.visita?.empresa_procedencia ||
      '';

    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_terminal: user?.id_terminal ? Number(user.id_terminal) : null,
          terminal_nombre: user?.terminal_nombre || 'Terminal Portuario',
          tipo_sujeto: 'Persona',
          nombre_sujeto: sujeto,
          documento_identidad: doc,
          empresa_relacionada: empresa || null,
          articulo_manual: '4.1.c Documento de Identidad o Fotocontrol Falso (P.N.P.)',
          gravedad: 'Muy Grave',
          medida_aplicada: 'Inhabilitado permanente y Lista No Grata (4.2.4.c y 4.2.7.f)',
          es_no_grata: true,
          inhabilitado_ingreso: true,
          motivo: `Intento de ingreso con Pase QR inválido o falsificado (${visitRes.estadoVerificacion}): ${visitRes.motivoInvalidez || 'Firma QR rechazada'}.`,
          registrado_por: user?.nombres_apellidos || 'Control de Visitas',
        }),
      });
      if (resp.ok) {
        setShowQrVerifier(false);
        notify('Sanción Art. 4.1.c registrada en Lista No Grata.');
        void cargarVisitasYCatalogos();
      } else {
        notify('No se pudo registrar la sanción automática.');
      }
    } catch {
      notify('Error de conexión al registrar la sanción.');
    }
  };

  return (
      <div className="pm-sec-avatar-wrap">
        {fotoUrl ? (
          <img
            src={fotoUrl}
            alt={nombre}
            className="pm-sec-avatar-img"
            onClick={() => setPreviewPhoto({ url: fotoUrl, title: nombre })}
          />
        ) : (
          <span>{getInitials(nombre)}</span>
        )}
      </div>
    );
  };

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

  const handleReportForgery = async (visitRes: VisitQrVerificationResult) => {
    const sujeto =
      visitRes.visita?.nombres_apellidos ||
      visitRes.datosQrLeidos.nombre ||
      'Visitante con QR Inválido';
    const doc =
      visitRes.visita?.documento_identidad ||
      visitRes.datosQrLeidos.documento ||
      'SIN-DOC';
    const empresa =
      visitRes.visita?.empresa_destino ||
      visitRes.visita?.empresa_procedencia ||
      '';

    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_terminal: user?.id_terminal ? Number(user.id_terminal) : null,
          terminal_nombre: user?.terminal_nombre || 'Terminal Portuario',
          tipo_sujeto: 'Persona',
          nombre_sujeto: sujeto,
          documento_identidad: doc,
          empresa_relacionada: empresa || null,
          articulo_manual: '4.1.c Documento de Identidad o Fotocontrol Falso (P.N.P.)',
          gravedad: 'Muy Grave',
          medida_aplicada: 'Inhabilitado permanente y Lista No Grata (4.2.4.c y 4.2.7.f)',
          es_no_grata: true,
          inhabilitado_ingreso: true,
          motivo: `Intento de ingreso con Pase QR inválido o falsificado (${visitRes.estadoVerificacion}): ${visitRes.motivoInvalidez || 'Firma QR rechazada'}.`,
          registrado_por: user?.nombres_apellidos || 'Control de Visitas',
        }),
      });
      if (resp.ok) {
        setShowQrVerifier(false);
        notify('Sanción Art. 4.1.c registrada en Lista No Grata.');
        void cargarVisitasYCatalogos();
      } else {
        notify('No se pudo registrar la sanción automática.');
      }
    } catch {
      notify('Error de conexión al registrar la sanción.');
    }
  };

  return (
    <div>
      <IonSegment
        className="pm-sec-segment"
        value={filterSeg}
        onIonChange={(e) =>
          setFilterSeg((e.detail.value as 'todas' | 'activas' | 'listanegra' | 'finalizadas') || 'todas')
        }
      >
        <IonSegmentButton value="todas">
          <IonLabel>Todas ({counts.todas})</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="activas">
          <IonLabel>En terminal ({counts.activas})</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="listanegra">
          <IonLabel>Lista Negra ({counts.listanegra})</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="finalizadas">
          <IonLabel>Salidas ({counts.finalizadas})</IonLabel>
        </IonSegmentButton>
      </IonSegment>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <IonSpinner name="crescent" color="primary" />
        </div>
      ) : visitasFiltradas.length === 0 ? (
        <div className="pm-sec-empty">
          No hay registros de visitas bajo este filtro. Pulsa el botón + superior para registrar una persona.
        </div>
      ) : (
        <div className="pm-sec-grid">
          {visitasFiltradas.map((v) => {
            const isBlacklistRecord = v.estado_pase.includes('Lista Negra');
            const isRejected = v.estado_pase.includes('Rechazado');
            const handleReportForgery = async (visitRes: VisitQrVerificationResult) => {
    const sujeto =
      visitRes.visita?.nombres_apellidos ||
      visitRes.datosQrLeidos.nombre ||
      'Visitante con QR Inválido';
    const doc =
      visitRes.visita?.documento_identidad ||
      visitRes.datosQrLeidos.documento ||
      'SIN-DOC';
    const empresa =
      visitRes.visita?.empresa_destino ||
      visitRes.visita?.empresa_procedencia ||
      '';

    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_terminal: user?.id_terminal ? Number(user.id_terminal) : null,
          terminal_nombre: user?.terminal_nombre || 'Terminal Portuario',
          tipo_sujeto: 'Persona',
          nombre_sujeto: sujeto,
          documento_identidad: doc,
          empresa_relacionada: empresa || null,
          articulo_manual: '4.1.c Documento de Identidad o Fotocontrol Falso (P.N.P.)',
          gravedad: 'Muy Grave',
          medida_aplicada: 'Inhabilitado permanente y Lista No Grata (4.2.4.c y 4.2.7.f)',
          es_no_grata: true,
          inhabilitado_ingreso: true,
          motivo: `Intento de ingreso con Pase QR inválido o falsificado (${visitRes.estadoVerificacion}): ${visitRes.motivoInvalidez || 'Firma QR rechazada'}.`,
          registrado_por: user?.nombres_apellidos || 'Control de Visitas',
        }),
      });
      if (resp.ok) {
        setShowQrVerifier(false);
        notify('Sanción Art. 4.1.c registrada en Lista No Grata.');
        void cargarVisitasYCatalogos();
      } else {
        notify('No se pudo registrar la sanción automática.');
      }
    } catch {
      notify('Error de conexión al registrar la sanción.');
    }
  };

  return (
              <article key={v.id_visita} className="pm-sec-card">
                <div className="pm-sec-header">
                  {renderAvatar(v.nombres_apellidos, v.foto_url)}
                  <div className="pm-sec-title-block">
                    <div className="pm-sec-title-row">
                      <h3 className="pm-sec-title" title={v.nombres_apellidos}>
                        {v.nombres_apellidos}
                      </h3>
                      <button
                        type="button"
                        className="pm-sec-icon-btn"
                        onClick={() => void handleEliminarVisita(v.id_visita)}
                        title="Eliminar"
                      >
                        <IonIcon icon={trashOutline} />
                      </button>
                    </div>
                    <div className="pm-sec-meta">
                      <span className="pm-sec-doc">DOC {v.documento_identidad}</span>
                      {v.empresa_procedencia && (
                        <>
                          <span>&bull;</span>
                          <span>{v.empresa_procedencia}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pm-sec-stats-bar">
                  <div className="pm-sec-stat-item">
                    <span className={`pm-sec-stat-value ${isRejected ? 'danger' : isBlacklistRecord ? 'warn' : 'primary'}`}>
                      {v.estado_pase}
                    </span>
                    <span className="pm-sec-stat-label">Estado</span>
                  </div>
                  <div className="pm-sec-stat-divider" />
                  <div className="pm-sec-stat-item">
                    <span className="pm-sec-stat-value">{v.numero_pase || v.codigo_visita}</span>
                    <span className="pm-sec-stat-label">Pase</span>
                  </div>
                  <div className="pm-sec-stat-divider" />
                  <div className="pm-sec-stat-item">
                    <span className="pm-sec-stat-value">{v.area_visitada}</span>
                    <span className="pm-sec-stat-label">Área</span>
                  </div>
                </div>

                <div className="pm-sec-detail-box">
                  <div className="pm-sec-detail-motivo">
                    {v.puerta_acceso} · Autorizó: {v.autorizado_por}
                    {v.placa_vehiculo ? ` · Vehículo: ${v.placa_vehiculo}` : ''}
                  </div>
                  {v.observaciones && (
                    <div className="pm-sec-detail-sub" style={isBlacklistRecord ? { color: '#b91c1c', fontWeight: 600 } : undefined}>
                      {v.observaciones}
                    </div>
                  )}
                  <div className="pm-sec-detail-sub">
                    Ingreso: {new Date(v.fecha_ingreso).toLocaleString('es-PE')}
                    {v.fecha_salida ? ` · Salida: ${new Date(v.fecha_salida).toLocaleString('es-PE')}` : ''}
                  </div>
                </div>

                <div className="pm-sec-footer">
                  {!isRejected ? (
                    <>
                      <button
                        type="button"
                        className="pm-sec-btn-primary"
                        onClick={() => void openTicketModal(v)}
                      >
                        <IonIcon icon={qrCodeOutline} />
                        <span>Ticket QR</span>
                      </button>
                      <button
                        type="button"
                        className="pm-sec-btn-outline"
                        onClick={() => void downloadVisitPassCard(v)}
                      >
                        <IonIcon icon={downloadOutline} />
                        <span>Descargar</span>
                      </button>
                    </>
                  ) : (
                    <div className="pm-sec-btn-outline" style={{ flex: 1, cursor: 'default', color: '#dc2626' }}>
                      Intento Rechazado
                    </div>
                  )}
                  {!v.fecha_salida && !isRejected && (
                    <>
                      <button
                        type="button"
                        className="pm-sec-btn-outline"
                        onClick={() => void handleSalidaVisita(v.id_visita, 'Devuelto')}
                      >
                        Devolver pase
                      </button>
                      <button
                        type="button"
                        className="pm-sec-btn-outline"
                        onClick={() => void handleSalidaVisita(v.id_visita, 'Perdido')}
                      >
                        Perdido
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* ESCÁNER QR ANTI-FALSIFICACIÓN DE PASES DE VISITA */}
      <QrCameraVerifierModal
        isOpen={showQrVerifier}
        onDidDismiss={() => setShowQrVerifier(false)}
        title="Validar QR de Pase de Visita"
        mode="visita"
        localSanciones={sanciones}
        onReportForgery={(res) => void handleReportForgery(res)}
      />

      {/* MODAL REGISTRAR VISITA CON ALERTA EN TIEMPO REAL DE LISTA NEGRA */}
      <IonModal isOpen={showModal} onDidDismiss={() => { setShowModal(false); setVisitaAcOpen(false); }}>
        <div style={{ padding: '20px', overflowY: 'auto', maxHeight: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ margin: 0, fontWeight: 800, color: '#0f172a' }}>Control de Acceso de Visita</h3>
            <button type="button" onClick={() => { setShowModal(false); setVisitaAcOpen(false); }} style={{ border: 'none', background: 'transparent', fontSize: '22px', cursor: 'pointer' }}>
              <IonIcon icon={closeOutline} />
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void enviarVisita();
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            {activeBlacklistAlert && (
              <div
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderLeft: '4px solid #dc2626',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  color: '#991b1b',
                  fontSize: '0.82rem',
                  lineHeight: 1.45,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '0.88rem' }}>
                  <IonIcon icon={alertCircleOutline} style={{ fontSize: '18px', color: '#dc2626' }} />
                  <span>Esta persona ha sido marcada el {activeBlacklistAlert.fechaMarcada}</span>
                </div>
                <div style={{ marginTop: '4px', color: '#7f1d1d' }}>
                  <strong>{activeBlacklistAlert.sancion.nombre_sujeto}</strong> · {activeBlacklistAlert.sancion.articulo_manual} · {activeBlacklistAlert.sancion.gravedad}
                </div>
                <div style={{ marginTop: '4px' }}>
                  Motivo: {activeBlacklistAlert.sancion.motivo}
                </div>
                <div style={{ marginTop: '6px', fontSize: '0.76rem', color: '#b91c1c', fontWeight: 600 }}>
                  Puedes guardar el registro del intento rechazado en el historial o emitirlo bajo observación.
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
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
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <input
                  list="enapu-visita-empresas-dl"
                  style={inputStyle}
                  placeholder="Enviar pase a Empresa (opcional)"
                  value={visitaForm.empresa_destino}
                  onChange={(e) => setVisitaForm({ ...visitaForm, empresa_destino: e.target.value })}
                />
                <datalist id="enapu-visita-empresas-dl">
                  {Array.from(
                    new Set(
                      [
                        ...catalogClientes.map((c: any) => String(c.razon_social || c.nombre_comercial || '').trim()),
                        ...catalogEmpresas.map((em: any) => String(em.razon_social || em.nombre_comercial || '').trim()),
                      ].filter(Boolean)
                    )
                  ).map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </div>
              <div>
                <input
                  list="enapu-visita-flotas-dl"
                  style={inputStyle}
                  placeholder="Enviar pase a Flota o Nave (opcional)"
                  value={visitaForm.flota_destino}
                  onChange={(e) => setVisitaForm({ ...visitaForm, flota_destino: e.target.value })}
                />
                <datalist id="enapu-visita-flotas-dl">
                  {Array.from(
                    new Set(
                      [
                        ...catalogNaves.map((n: any) => String(n.nombre_nave || '').trim()),
                        ...catalogUsuarios
                          .filter((u: any) => String(u.rol || '').toLowerCase().includes('flota'))
                          .map((u: any) => String(u.nombres_apellidos || u.nombre_usuario || '').trim()),
                      ].filter(Boolean)
                    )
                  ).map((name) => (
                    <option key={name} value={name} />
                  ))}
                </datalist>
              </div>
            </div>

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
              <input
                style={inputStyle}
                required
                placeholder="DNI o Documento"
                value={visitaForm.documento_identidad}
                onChange={(e) => setVisitaForm({ ...visitaForm, documento_identidad: e.target.value })}
              />
              <input
                style={inputStyle}
                list="op-visitas-empresas-datalist"
                placeholder="Empresa o Agencia"
                value={visitaForm.empresa_procedencia}
                onChange={(e) => setVisitaForm({ ...visitaForm, empresa_procedencia: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input style={inputStyle} required placeholder="Área visitada" value={visitaForm.area_visitada} onChange={(e) => setVisitaForm({ ...visitaForm, area_visitada: e.target.value })} />
              <input style={inputStyle} required placeholder="Autorizado por (ENAPU)" value={visitaForm.autorizado_por} onChange={(e) => setVisitaForm({ ...visitaForm, autorizado_por: e.target.value })} />
            </div>

            <input style={inputStyle} required placeholder="Motivo de visita" value={visitaForm.motivo_visita} onChange={(e) => setVisitaForm({ ...visitaForm, motivo_visita: e.target.value })} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input style={inputStyle} placeholder="N° Pase visitante (opcional)" value={visitaForm.numero_pase} onChange={(e) => setVisitaForm({ ...visitaForm, numero_pase: e.target.value })} />
              <input style={inputStyle} placeholder="Placa de vehículo (opcional)" value={visitaForm.placa_vehiculo} onChange={(e) => setVisitaForm({ ...visitaForm, placa_vehiculo: e.target.value })} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
              {renderAvatar(visitaForm.nombres_apellidos || 'VS', visitaForm.foto_url)}
              <div style={{ flex: 1, fontSize: '0.76rem', color: '#475569' }}>
                {uploadingPhoto ? 'Subiendo fotografía...' : 'Fotografía del visitante (opcional)'}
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
                    void handleUploadFoto(f);
                  }}
                />
              </label>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              <button type="button" onClick={() => setShowModal(false)} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer' }}>
                Cancelar
              </button>
              {activeBlacklistAlert ? (
                <>
                  <button
                    type="button"
                    disabled={submitting || uploadingPhoto}
                    onClick={() => void enviarVisita('rechazado')}
                    style={{ padding: '9px 14px', borderRadius: '8px', border: 'none', background: '#dc2626', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Guardar intento rechazado
                  </button>
                  <button
                    type="button"
                    disabled={submitting || uploadingPhoto}
                    onClick={() => void enviarVisita('observado')}
                    style={{ padding: '9px 14px', borderRadius: '8px', border: 'none', background: '#b45309', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
                  >
                    Emitir bajo observación
                  </button>
                </>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || uploadingPhoto}
                  style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', background: 'var(--enapu-primary, #0c66e4)', color: '#ffffff', fontWeight: 700, cursor: 'pointer' }}
                >
                  {submitting ? 'Guardando...' : 'Validar y emitir pase'}
                </button>
              )}
            </div>
          </form>
        </div>
      </IonModal>

      {/* MODAL TICKET QR */}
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
              <div><strong>Estado:</strong> {ticketVisita.estado_pase}</div>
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

      {/* LIGHTBOX FOTO */}
      <IonModal isOpen={Boolean(previewPhoto)} onDidDismiss={() => setPreviewPhoto(null)}>
        {previewPhoto && (
          <div style={{ padding: '20px', textAlign: 'center', background: '#0f172a', color: '#ffffff', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: '14px' }}>
            <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{previewPhoto.title}</div>
            <img src={previewPhoto.url} alt={previewPhoto.title} style={{ maxWidth: '100%', maxHeight: '72vh', borderRadius: '10px', objectFit: 'contain' }} />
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

      <datalist id="op-visitas-empresas-datalist">
        {empresaList.map((e) => (
          <option key={e} value={e} />
        ))}
      </datalist>

      <IonToast isOpen={showToast} message={toastMsg} duration={3400} onDidDismiss={() => setShowToast(false)} />
    </div>
  );
};

export default OperacionesVisitasPanel;
