import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonMenuButton,
  IonModal,
  IonPage,
  IonPopover,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  addOutline,
  alertCircleOutline,
  boatOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  closeOutline,
  cloudUploadOutline,
  copyOutline,
  documentTextOutline,
  downloadOutline,
  ellipsisVerticalOutline,
  eyeOutline,
  imageOutline,
  qrCodeOutline,
  saveOutline,
  shareSocialOutline,
  shieldCheckmarkOutline,
  timeOutline,
  trashOutline,
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { FleetDocumentMeta, NaveItem, SolicitudFlota, useFleet } from '../context/FleetContext';
import { ENDPOINTS } from '../config/api';
import PdfViewer from '../components/PdfViewer';
import {
  dataUrlToBlobUrl,
  loadFleetFileData,
  loadVerificationFileData,
  saveFleetFileData,
} from '../utils/docStorage';
import './Perfil.css';
import './Clientes.css';

const FLEET_IMAGES: Record<string, string> = {
  portacontenedores: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=800&q=80',
  granelero: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=800&q=80',
  fluvial: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
  barcaza: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
  petrolero: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
};

const getFleetImage = (tipo: string, customUrl?: string): string => {
  if (customUrl && customUrl.trim()) return customUrl;
  const lower = (tipo || '').toLowerCase();
  for (const [key, url] of Object.entries(FLEET_IMAGES)) {
    if (lower.includes(key)) return url;
  }
  return 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=800&q=80';
};

interface DetailTarget {
  kind: 'nave' | 'solicitud' | 'rechazada_sol' | 'rechazada_nave';
  titulo: string;
  flotaNombre: string;
  imo: string;
  tipo: string;
  bandera: string;
  trb: string;
  estado: string;
  imagenUrl: string;
  creadorNombre: string;
  creadorUsuario: string;
  creadorCorreo?: string;
  creadorDni?: string;
  creadorTelefono?: string;
  creadorVerificado: boolean;
  fecha?: string;
  origenEmpresa?: string;
  mensaje?: string;
  docMeta?: FleetDocumentMeta;
  naveRef?: NaveItem;
  solRef?: SolicitudFlota;
}

const MisFlotas: React.FC = () => {
  const { t, tr } = useLanguage();
  const navigate = useNavigate();
  const { user, registeredAccounts, activateFlotaAccountByEmpresa, refreshCurrentUser } = useAuth();
  const isEmpresaAccount =
    user?.rol === 'Empresa' || user?.tipo_cuenta === 'empresa' || user?.tipo_persona === 'JURIDICA';
  const isEmpresaActivated = user?.estado === 'Activo' && user?.activado_por_enapu === true;

  const {
    naves,
    refreshFleetsFromDB,
    registrarNaveOFlota,
    actualizarNave,
    eliminarNave,
    responderSolicitudFlota,
    marcarSolicitudRevisada,
    getNotificacionesEmpresa,
  } = useFleet();
  const [dbUsuarios, setDbUsuarios] = useState<any[]>([]);

  useEffect(() => {
    refreshCurrentUser();
    void refreshFleetsFromDB();
    fetch(ENDPOINTS.USUARIO)
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setDbUsuarios(json.data);
        }
      })
      .catch(() => {});
  }, [user?.id_usuario]);

  const [activeTab, setActiveTab] = useState<'mias' | 'externas' | 'rechazadas'>('mias');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<DetailTarget | null>(null);
  const [detailPdfUrl, setDetailPdfUrl] = useState<string>('');
  const [detailIsPdf, setDetailIsPdf] = useState<boolean>(true);
  const [popoverState, setPopoverState] = useState<{
    show: boolean;
    event?: any;
    card: DetailTarget | null;
  }>({ show: false, event: undefined, card: null });
  const [showShareQRModal, setShowShareQRModal] = useState(false);
  const [shareQRData, setShareQRData] = useState<{
    card: DetailTarget;
    qrImageUrl: string;
    payloadText: string;
  } | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const [newFlotaForm, setNewFlotaForm] = useState({
    flota_nombre: '',
    nombre: '',
    imo: '',
    bandera: 'Perú',
    tipo: 'Portacontenedores',
    trb: '25,000 TRB',
  });
  const [newFleetImg, setNewFleetImg] = useState<string>('');
  const [newFleetDoc, setNewFleetDoc] = useState<{ meta: FleetDocumentMeta; dataUrl: string } | null>(null);

  const empresaId = user?.empresa_id || `emp-${user?.nombre_usuario || 'empresa'}`;
  const empresaNombre =
    user?.empresa_nombre || user?.razon_social || user?.nombres_apellidos || 'Mi Empresa';

  const belongsToThisCompany = (n: NaveItem): boolean => {
    if (user?.rol === 'Administrador') return true;
    if (user?.empresa_id && n.empresa_id && n.empresa_id === user.empresa_id) return true;
    const naveCompany = (n.empresa_nombre || '').trim().toLowerCase();
    if (!naveCompany) return false;
    const companyAliases = [
      empresaNombre,
      user?.empresa_nombre,
      user?.razon_social,
      user?.nombres_apellidos,
      user?.nombre_comercial,
    ]
      .map((s) => (s || '').trim().toLowerCase())
      .filter(Boolean);
    return companyAliases.includes(naveCompany);
  };

  const resolveCreatorInfo = (username?: string) => {
    if (!username) return undefined;
    const clean = username.trim().toLowerCase();
    return (
      registeredAccounts.find((a) => a.nombre_usuario.toLowerCase() === clean) ||
      dbUsuarios.find((u) => String(u.nombre_usuario || '').toLowerCase() === clean)
    );
  };

  const misFlotasActivas = useMemo(() => {
    return naves.filter(
      (n) =>
        belongsToThisCompany(n) &&
        n.estado !== 'Pendiente de Aprobación' &&
        n.estado !== 'Rechazada'
    );
  }, [naves, user]);

  const solicitudesPendientes = useMemo(() => {
    return getNotificacionesEmpresa(user).filter((s) => s.estado === 'Pendiente');
  }, [user, getNotificacionesEmpresa]);

  const solicitudesRechazadas = useMemo(() => {
    return getNotificacionesEmpresa(user).filter((s) => s.estado === 'Rechazada');
  }, [user, getNotificacionesEmpresa]);

  const misFlotasRechazadas = useMemo(() => {
    return naves.filter((n) => belongsToThisCompany(n) && n.estado === 'Rechazada');
  }, [naves, user]);

  // Cargar PDF o imagen de respaldo cuando se abre el modal de detalle
  useEffect(() => {
    let active = true;
    let blobUrl: string | null = null;

    const loadDoc = async () => {
      if (!selectedDetail) {
        if (active) setDetailPdfUrl('');
        return;
      }

      let rawData: string | null = null;
      let isPdf = true;

      if (selectedDetail.docMeta) {
        isPdf =
          selectedDetail.docMeta.tipoArchivo === 'application/pdf' ||
          selectedDetail.docMeta.nombreArchivo.toLowerCase().endsWith('.pdf');
        if (selectedDetail.docMeta.url) {
          if (active) {
            setDetailIsPdf(isPdf);
            setDetailPdfUrl(selectedDetail.docMeta.url);
          }
          return;
        }
        if (selectedDetail.docMeta.dataUrl) {
          rawData = selectedDetail.docMeta.dataUrl;
        }
        if (!rawData && selectedDetail.docMeta.storageKey) {
          rawData = await loadFleetFileData(selectedDetail.docMeta.storageKey);
        }
        if (!rawData && selectedDetail.docMeta.creatorUserId) {
          rawData = await loadVerificationFileData(selectedDetail.docMeta.creatorUserId);
        }
      }

      // Respaldo: buscar el documento de verificación del creador si la flota no trajo uno propio
      if (!rawData && selectedDetail.creadorUsuario) {
        const creator = resolveCreatorInfo(selectedDetail.creadorUsuario);
        if (creator?.documento_verificacion) {
          const cDoc = creator.documento_verificacion;
          isPdf =
            cDoc.tipoArchivo === 'application/pdf' ||
            cDoc.nombreArchivo.toLowerCase().endsWith('.pdf');
          if (cDoc.url) {
            if (active) {
              setDetailIsPdf(isPdf);
              setDetailPdfUrl(cDoc.url);
            }
            return;
          }
          rawData = cDoc.dataUrl || (await loadVerificationFileData(creator.id_usuario));
        }

        // Si el usuario creador vino desde Neon DB y no está en registeredAccounts, buscar su id_usuario
        if (!rawData && !creator) {
          try {
            const res = await fetch(ENDPOINTS.USUARIO);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
              const foundDb = json.data.find(
                (u: any) =>
                  String(u.nombre_usuario || '').toLowerCase() ===
                  selectedDetail.creadorUsuario.toLowerCase()
              );
              if (foundDb?.id_usuario) {
                rawData = await loadVerificationFileData(foundDb.id_usuario);
              }
            }
          } catch {
            // Ignorar
          }
        }
      }

      if (!active) return;
      setDetailIsPdf(isPdf);

      if (!rawData) {
        setDetailPdfUrl('');
        return;
      }

      if (isPdf && rawData.startsWith('data:')) {
        blobUrl = dataUrlToBlobUrl(rawData, 'application/pdf');
        setDetailPdfUrl(blobUrl || rawData);
      } else {
        setDetailPdfUrl(rawData);
      }
    };

    loadDoc();
    return () => {
      active = false;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [selectedDetail, registeredAccounts]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const handleAddOwnFleet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlotaForm.nombre.trim() || !newFlotaForm.imo.trim()) {
      notify(tr("Ingresa el nombre de la nave y su matrícula / IMO"));
      return;
    }

    let docMeta: FleetDocumentMeta | undefined;
    if (newFleetDoc) {
      const storageKey = `fleet_doc_${Date.now()}`;
      await saveFleetFileData(storageKey, newFleetDoc.dataUrl);
      docMeta = {
        ...newFleetDoc.meta,
        storageKey,
        dataUrl: newFleetDoc.dataUrl.length <= 400_000 ? newFleetDoc.dataUrl : undefined,
        creatorUserId: user?.id_usuario,
      };
    }

    const { nave } = await registrarNaveOFlota({
      nombre: newFlotaForm.nombre,
      imo: newFlotaForm.imo,
      bandera: newFlotaForm.bandera,
      tipo: newFlotaForm.tipo,
      trb: newFlotaForm.trb,
      imagen_url: newFleetImg || undefined,
      flota_nombre: newFlotaForm.flota_nombre.trim() || `Flota ${empresaNombre}`,
      empresa_id: empresaId,
      empresa_nombre: empresaNombre,
      propietario_usuario: user?.nombre_usuario,
      propietario_nombre: empresaNombre,
      propietario_correo: user?.correo,
      propietario_verificado: user?.activado_por_enapu === true,
      documento_pdf: docMeta,
      creado_por_empresa_misma: true,
    });
    setShowAddModal(false);
    setNewFleetImg('');
    setNewFleetDoc(null);
    setNewFlotaForm({
      flota_nombre: '',
      nombre: '',
      imo: '',
      bandera: 'Perú',
      tipo: 'Portacontenedores',
      trb: '25,000 TRB',
    });
    notify(`Flota "${nave.flota_nombre}" registrada.`);
  };

  const handleDecisionSolicitud = (sol: SolicitudFlota, decision: 'Aceptada' | 'Rechazada') => {
    responderSolicitudFlota(sol.id, decision);
    activateFlotaAccountByEmpresa({
      username: sol.solicitanteUsuario,
      userId: sol.documento_pdf?.creatorUserId,
      empresaId: sol.empresaId,
      empresaNombre: sol.empresaNombre,
      activated: decision === 'Aceptada',
    });
    setSelectedDetail(null);
    notify(
      decision === 'Aceptada'
        ? `"${sol.flotaNombre}" incorporada a Mis Flotas y cuenta activada.`
        : `"${sol.flotaNombre}" rechazada.`
    );
  };

  const abrirCompartirQR = async (card: DetailTarget) => {
    setPopoverState({ show: false, event: undefined, card: null });
    const payload = JSON.stringify({
      empresa: empresaNombre,
      ruc: user?.ruc || undefined,
      flota: card.flotaNombre,
      nave: card.titulo,
      imo: card.imo,
      tipo: card.tipo,
      bandera: card.bandera,
      trb: card.trb,
      creador: `${card.creadorNombre} (@${card.creadorUsuario})`,
      verificado_enapu: card.creadorVerificado,
    });
    try {
      const url = await QRCode.toDataURL(payload, {
        width: 320,
        margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      });
      setShareQRData({ card, qrImageUrl: url, payloadText: payload });
      setShowShareQRModal(true);
    } catch {
      notify(tr("No se pudo generar el código QR"));
    }
  };

  const copiarDatosQR = () => {
    if (!shareQRData) return;
    navigator.clipboard.writeText(shareQRData.payloadText);
    notify(tr("Datos del QR copiados al portapapeles"));
  };

  const descargarImagenQR = () => {
    if (!shareQRData) return;
    const a = document.createElement('a');
    a.href = shareQRData.qrImageUrl;
    a.download = `QR_${shareQRData.card.flotaNombre.replace(/\s+/g, '_')}_${shareQRData.card.titulo.replace(/\s+/g, '_')}.png`;
    a.click();
    notify(tr("Imagen QR descargada"));
  };

  const compartirFlotaQR = async () => {
    if (!shareQRData) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `ENAPU - ${shareQRData.card.titulo} (${shareQRData.card.flotaNombre})`,
          text: `Nave ${shareQRData.card.titulo} (${shareQRData.card.imo}) - ${shareQRData.card.flotaNombre} • Empresa: ${empresaNombre}`,
          url: window.location.href,
        });
      } catch {
        // Cancelado
      }
    } else {
      copiarDatosQR();
    }
  };

  const buildNaveCardData = (
    nave: NaveItem,
    kind: DetailTarget['kind']
  ): DetailTarget => {
    const creator = resolveCreatorInfo(nave.propietario_usuario);
    return {
      kind,
      titulo: nave.nombre,
      flotaNombre: nave.flota_nombre || 'Flota',
      imo: nave.imo,
      tipo: nave.tipo,
      bandera: nave.bandera,
      trb: nave.trb,
      estado: nave.estado,
      imagenUrl: getFleetImage(nave.tipo, nave.imagen_url),
      creadorNombre: nave.propietario_nombre || creator?.nombres_apellidos || nave.empresa_nombre || 'ENAPU / Registro Base',
      creadorUsuario: nave.propietario_usuario || 'sistema',
      creadorCorreo: nave.propietario_correo || creator?.correo,
      creadorDni: nave.propietario_dni || creator?.dni,
      creadorTelefono: nave.propietario_telefono || creator?.telefono,
      creadorVerificado: Boolean(
        nave.propietario_verificado ||
          (creator?.activado_por_enapu === true && creator?.estado === 'Activo')
      ),
      fecha: nave.fecha_creacion,
      origenEmpresa: nave.empresa_nombre,
      docMeta: nave.documento_pdf || (creator?.documento_verificacion ? {
        nombreArchivo: creator.documento_verificacion.nombreArchivo,
        tipoArchivo: creator.documento_verificacion.tipoArchivo,
        fechaSubida: creator.documento_verificacion.fechaSubida,
        url: creator.documento_verificacion.url,
      } : undefined),
      naveRef: nave,
    };
  };

  const buildSolCardData = (
    sol: SolicitudFlota,
    kind: DetailTarget['kind']
  ): DetailTarget => {
    const creator = resolveCreatorInfo(sol.solicitanteUsuario);
    return {
      kind,
      titulo: sol.naveNombre,
      flotaNombre: sol.flotaNombre,
      imo: sol.imo,
      tipo: sol.tipo,
      bandera: sol.bandera,
      trb: sol.trb,
      estado: sol.estado,
      imagenUrl: getFleetImage(sol.tipo, sol.imagen_url),
      creadorNombre: sol.solicitanteNombre,
      creadorUsuario: sol.solicitanteUsuario,
      creadorCorreo: sol.solicitanteCorreo || creator?.correo,
      creadorDni: sol.solicitanteDni || creator?.dni,
      creadorTelefono: sol.solicitanteTelefono || creator?.telefono,
      creadorVerificado: Boolean(
        sol.solicitanteVerificado ||
          (creator?.activado_por_enapu === true && creator?.estado === 'Activo')
      ),
      fecha: sol.fecha,
      origenEmpresa: sol.empresaNombre,
      mensaje: sol.mensaje,
      docMeta: sol.documento_pdf || (creator?.documento_verificacion ? {
        nombreArchivo: creator.documento_verificacion.nombreArchivo,
        tipoArchivo: creator.documento_verificacion.tipoArchivo,
        fechaSubida: creator.documento_verificacion.fechaSubida,
        url: creator.documento_verificacion.url,
      } : undefined),
      solRef: sol,
    };
  };

  const cardsToRender: DetailTarget[] = useMemo(() => {
    if (activeTab === 'mias') {
      return misFlotasActivas.map((n) => buildNaveCardData(n, 'nave'));
    }
    if (activeTab === 'externas') {
      return solicitudesPendientes.map((s) => buildSolCardData(s, 'solicitud'));
    }
    return [
      ...solicitudesRechazadas.map((s) => buildSolCardData(s, 'rechazada_sol')),
      ...misFlotasRechazadas.map((n) => buildNaveCardData(n, 'rechazada_nave')),
    ];
  }, [
    activeTab,
    misFlotasActivas,
    solicitudesPendientes,
    solicitudesRechazadas,
    misFlotasRechazadas,
    registeredAccounts,
  ]);

  const totalPorEvaluar = solicitudesPendientes.length;
  const totalRechazadas = solicitudesRechazadas.length + misFlotasRechazadas.length;

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Mis Flotas', 'My Fleets')}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                background: '#0c66e4',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                padding: '7px 12px',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                marginRight: '8px',
              }}
            >
              <IonIcon icon={addOutline} />
              <span>{tr("Nueva Flota")}</span>
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
        <div style={{ maxWidth: '1150px', margin: '0 auto', paddingBottom: '40px' }}>
          {isEmpresaAccount && !isEmpresaActivated && (
            <div
              style={{
                background: user?.verificacion_estado === 'Rechazada' ? '#fef2f2' : '#ffffff',
                border: user?.verificacion_estado === 'Rechazada' ? '1px solid #fecaca' : '1px solid #bfdbfe',
                borderRadius: '12px',
                padding: '14px 18px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1, minWidth: '240px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: user?.verificacion_estado === 'Rechazada' ? '#ffffff' : '#eff6ff',
                    border: user?.verificacion_estado === 'Rechazada' ? '1px solid #fecaca' : '1px solid #bfdbfe',
                    color: user?.verificacion_estado === 'Rechazada' ? '#dc2626' : '#0c66e4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    flexShrink: 0,
                  }}
                >
                  <IonIcon icon={user?.verificacion_estado === 'Rechazada' ? alertCircleOutline : shieldCheckmarkOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.94rem', fontWeight: 700, color: user?.verificacion_estado === 'Rechazada' ? '#dc2626' : '#0f172a' }}>
                    {user?.verificacion_estado === 'Rechazada'
                      ? `Solicitud de Empresa Rechazada${user?.verificacion_respuesta_fecha ? ` (${user.verificacion_respuesta_fecha})` : ''}`
                      : user?.verificacion_estado === 'Enviado' || user?.verificacion_estado === 'Revisado'
                        ? `Validación de Empresa: ${user.verificacion_estado}`
                        : 'Validación de Empresa Pendiente'}
                  </div>
                  <div style={{ fontSize: '0.83rem', color: user?.verificacion_estado === 'Rechazada' ? '#991b1b' : '#475569', marginTop: '2px', lineHeight: 1.4 }}>
                    {user?.verificacion_estado === 'Rechazada'
                      ? (
                        <>
                          <strong>{tr("Motivo del Administrador:")}</strong>{' '}
                          {user?.verificacion_motivo || 'Documentación observada. Revisa los archivos y envía una nueva solicitud.'}
                        </>
                      )
                      : user?.verificacion_estado === 'Enviado' || user?.verificacion_estado === 'Revisado'
                        ? 'El Administrador de ENAPU S.A. está revisando tus documentos oficiales para habilitar la empresa.'
                        : 'Sube tus documentos oficiales (Ficha RUC, Vigencia de Poder y DNI) para que el Administrador active tu empresa.'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/validacion-empresa')}
                style={{
                  background: '#0c66e4',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 14px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {user?.verificacion_estado === 'Rechazada'
                  ? 'Corregir documentos'
                  : 'Ver Validación de Empresa'}
              </button>
            </div>
          )}

          {/* Segment minimalista Postman Azul */}
          <div style={{ marginBottom: '18px' }}>
            <IonSegment
              value={activeTab}
              onIonChange={(e) => setActiveTab((e.detail.value as 'mias' | 'externas' | 'rechazadas') || 'mias')}
              style={{
                '--background': '#e2e8f0',
                borderRadius: '10px',
              } as React.CSSProperties}
            >
              <IonSegmentButton value="mias">
                <IonLabel>{tr("Mis Flotas (")}{misFlotasActivas.length})</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="externas">
                <IonLabel>{tr("Por Aceptar (")}{totalPorEvaluar})</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="rechazadas">
                <IonLabel>{tr("Rechazadas (")}{totalRechazadas})</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          {cardsToRender.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '56px 20px', color: '#64748b' }}>
              {activeTab === 'mias'
                ? 'No tienes flotas registradas todavía.'
                : activeTab === 'externas'
                  ? 'No tienes solicitudes de flotas por aceptar.'
                  : 'No hay flotas rechazadas.'}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
                gap: '16px',
              }}
            >
              {cardsToRender.map((card, idx) => (
                <div
                  key={`${card.kind}-${card.naveRef?.id || card.solRef?.id || idx}`}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  {/* 1. Imagen Grande Superior (sin badges arriba) */}
                  <div style={{ position: 'relative', height: '175px', background: '#0f172a', overflow: 'hidden' }}>
                    <img
                      src={card.imagenUrl}
                      alt={card.titulo}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(to bottom, rgba(15,23,42,0.05) 0%, rgba(15,23,42,0.88) 100%)',
                        padding: '12px 14px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px' }}>
                        <div>
                          <h3 style={{ margin: 0, color: '#ffffff', fontSize: '1.05rem', fontWeight: 800 }}>
                            {card.titulo}
                          </h3>
                          <div style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.85)', marginTop: '2px' }}>
                            {card.imo} &bull; {card.tipo}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPopoverState({ show: true, event: e.nativeEvent, card });
                          }}
                          title={tr("Opciones de flota")}
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '8px',
                            border: '1px solid rgba(255,255,255,0.28)',
                            background: 'rgba(15,23,42,0.55)',
                            color: '#ffffff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '18px',
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                        >
                          <IonIcon icon={ellipsisVerticalOutline} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 2. Filas de Detalles Debajo de la Imagen */}
                  <div className="pm-list">
                    <div className="pm-item" style={{ padding: '10px 14px' }}>
                      <div className="pm-label">{tr("Flota")}</div>
                      <div className="pm-value" style={{ fontWeight: 600 }}>
                        {card.flotaNombre}
                      </div>
                    </div>

                    <div className="pm-item" style={{ padding: '10px 14px' }}>
                      <div className="pm-label">{tr("Verificado")}</div>
                      <div
                        className="pm-value"
                        style={{
                          fontWeight: 600,
                          color: card.creadorVerificado ? '#059669' : '#dc2626',
                        }}
                      >
                        {card.creadorVerificado ? tr("Verificado") : 'No verificado'}
                      </div>
                    </div>

                    <div className="pm-item" style={{ padding: '10px 14px' }}>
                      <div className="pm-label">{tr("Creado por")}</div>
                      <div className="pm-value" style={{ fontWeight: 600 }}>
                        {card.creadorNombre} (@{card.creadorUsuario})
                      </div>
                    </div>

                    <div className="pm-item" style={{ padding: '10px 14px' }}>
                      <div className="pm-label">{tr("Capacidad / Bandera")}</div>
                      <div className="pm-value">
                        {card.trb} &bull; {card.bandera}
                      </div>
                    </div>

                    {card.creadorDni && (
                      <div className="pm-item" style={{ padding: '10px 14px' }}>
                        <div className="pm-label">{tr("DNI / Contacto")}</div>
                        <div className="pm-value">
                          {card.creadorDni}
                          {card.creadorTelefono ? ` • ${card.creadorTelefono}` : ''}
                        </div>
                      </div>
                    )}

                    <div
                      className="pm-item"
                      style={{ padding: '10px 14px', cursor: 'pointer' }}
                      onClick={() => {
                        if (card.solRef) {
                          marcarSolicitudRevisada(card.solRef.id);
                        }
                        setSelectedDetail(card);
                      }}
                    >
                      <div className="pm-label">{tr("Respaldo de PDF")}</div>
                      <div className="pm-value">
                        {card.docMeta ? (
                          <span style={{ color: '#0c66e4', fontWeight: 700, textDecoration: 'underline' }}>
                            {card.docMeta.nombreArchivo}
                          </span>
                        ) : (
                          <span style={{ color: '#0c66e4', fontWeight: 600 }}>
                            {tr("Ver respaldo / Sin PDF")} </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {card.kind === 'solicitud' && card.solRef && (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '10px',
                        padding: '12px 14px',
                        borderTop: '1px solid #e2e8f0',
                        background: '#f8fafc',
                        marginTop: 'auto',
                      }}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDecisionSolicitud(card.solRef!, 'Rechazada');
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: '1px solid #fecaca',
                          background: '#fef2f2',
                          color: '#dc2626',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon icon={closeCircleOutline} style={{ fontSize: '17px' }} />
                        <span>{tr("Rechazar")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDecisionSolicitud(card.solRef!, 'Aceptada');
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: '#059669',
                          color: '#ffffff',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '17px' }} />
                        <span>{tr("Aceptar")}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MODAL DETALLES DE QUIEN LO CREÓ Y VISOR PDF */}
        <IonModal
          isOpen={!!selectedDetail}
          onDidDismiss={() => setSelectedDetail(null)}
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle>{selectedDetail?.titulo || 'Ficha Técnica'}</IonTitle>
              <IonButtons slot="end">
                <IonButton color="medium" onClick={() => setSelectedDetail(null)}>
                  <IonIcon icon={closeOutline} style={{ fontSize: '24px' }} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
          {selectedDetail && (
            <div style={{ maxWidth: '880px', margin: '0 auto', paddingBottom: '28px' }}>
              <div style={{ marginBottom: '14px' }}>
                <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                  {selectedDetail.titulo}
                </h2>
                <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  {selectedDetail.flotaNombre} &bull; {selectedDetail.imo}
                </span>
              </div>

              {/* Card de datos de quien creó la flota */}
              <div className="pm-card" style={{ marginBottom: '14px' }}>
                <div className="pm-card-header">
                  <IonIcon icon={shieldCheckmarkOutline} />
                  <span>{tr("Detalles del Creador y Autenticidad")}</span>
                </div>
                <div className="pm-list">
                  <div className="pm-item">
                    <div className="pm-label">{tr("Creado por")}</div>
                    <div className="pm-value" style={{ fontWeight: 700 }}>
                      {selectedDetail.creadorNombre} (@{selectedDetail.creadorUsuario})
                    </div>
                  </div>
                  <div className="pm-item">
                    <div className="pm-label">{tr("Validación ENAPU")}</div>
                    <div className="pm-value">
                      <span
                        style={{
                          fontWeight: 700,
                          color: selectedDetail.creadorVerificado ? '#047857' : '#dc2626',
                        }}
                      >
                        {selectedDetail.creadorVerificado
                          ? 'Usuario Real Verificado por ENAPU'
                          : 'Cuenta No Verificada (Revisar documento antes de aceptar)'}
                      </span>
                    </div>
                  </div>
                  {selectedDetail.creadorCorreo && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Correo")}</div>
                      <div className="pm-value">{selectedDetail.creadorCorreo}</div>
                    </div>
                  )}
                  {selectedDetail.creadorDni && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("DNI / Documento")}</div>
                      <div className="pm-value">{selectedDetail.creadorDni}</div>
                    </div>
                  )}
                  {selectedDetail.creadorTelefono && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Teléfono")}</div>
                      <div className="pm-value">{selectedDetail.creadorTelefono}</div>
                    </div>
                  )}
                  {selectedDetail.fecha && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Fecha de registro")}</div>
                      <div className="pm-value">{selectedDetail.fecha}</div>
                    </div>
                  )}
                  {selectedDetail.mensaje && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Mensaje")}</div>
                      <div className="pm-value">{selectedDetail.mensaje}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Visor de PDF / Imagen */}
              <div className="pm-card" style={{ marginBottom: '16px' }}>
                <div className="pm-card-header" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <IonIcon icon={documentTextOutline} />
                    <span>
                      {selectedDetail.docMeta?.nombreArchivo || 'Documento PDF de Respaldo'}
                    </span>
                  </div>
                  {detailPdfUrl && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => window.open(detailPdfUrl, '_blank', 'noopener,noreferrer')}
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          color: '#ffffff',
                          background: '#0c66e4',
                          border: 'none',
                          borderRadius: '6px',
                          padding: '5px 12px',
                          cursor: 'pointer',
                        }}
                      >
                        {tr("Abrir en pestaña")} </button>
                      {selectedDetail.docMeta && (
                        <a
                          href={detailPdfUrl}
                          download={selectedDetail.docMeta.nombreArchivo}
                          style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#0c66e4',
                            textDecoration: 'none',
                            padding: '5px 10px',
                            borderRadius: '6px',
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                          }}
                        >
                          {tr("Descargar")} </a>
                      )}
                    </div>
                  )}
                </div>

                <div style={{ padding: '14px' }}>
                  {detailPdfUrl ? (
                    detailIsPdf ? (
                      <PdfViewer src={detailPdfUrl} maxHeight="520px" />
                    ) : (
                      <img
                        src={detailPdfUrl}
                        alt={selectedDetail.docMeta?.nombreArchivo || 'Documento'}
                        style={{ maxWidth: '100%', maxHeight: '420px', borderRadius: '8px', objectFit: 'contain' }}
                      />
                    )
                  ) : (
                    <div style={{ fontSize: '0.84rem', color: '#b45309', padding: '10px 0' }}>
                      {tr("Esta flota no tiene un documento PDF adjunto ni el creador subió acreditación en su perfil.")} </div>
                  )}
                </div>
              </div>

              {/* Botones de Decisión debajo del PDF: Izquierda (Rechazar) y Derecha (Aceptar) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                  marginTop: '14px',
                }}
              >
                {selectedDetail.kind === 'solicitud' && selectedDetail.solRef ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleDecisionSolicitud(selectedDetail.solRef!, 'Rechazada')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: '1px solid #fecaca',
                        background: '#fef2f2',
                        color: '#dc2626',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={closeCircleOutline} style={{ fontSize: '19px' }} />
                      <span>{tr("Rechazar")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDecisionSolicitud(selectedDetail.solRef!, 'Aceptada')}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: 'none',
                        background: '#059669',
                        color: '#ffffff',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '19px' }} />
                      <span>{tr("Aceptar")}</span>
                    </button>
                  </>
                ) : selectedDetail.kind === 'nave' && selectedDetail.naveRef ? (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        await actualizarNave({
                          ...selectedDetail.naveRef!,
                          estado: 'Rechazada',
                        });
                        setSelectedDetail(null);
                        notify(`"${selectedDetail.titulo}" rechazada.`);
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: '1px solid #fecaca',
                        background: '#fef2f2',
                        color: '#dc2626',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={closeCircleOutline} style={{ fontSize: '19px' }} />
                      <span>{tr("Rechazar")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedDetail(null)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: 'none',
                        background: '#0c66e4',
                        color: '#ffffff',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '19px' }} />
                      <span>{tr("Aceptar")}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedDetail(null)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#475569',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={closeOutline} style={{ fontSize: '19px' }} />
                      <span>{tr("Cerrar")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        if (selectedDetail.kind === 'rechazada_sol' && selectedDetail.solRef) {
                          handleDecisionSolicitud(selectedDetail.solRef, 'Aceptada');
                        } else if (selectedDetail.kind === 'rechazada_nave' && selectedDetail.naveRef) {
                          await actualizarNave({
                            ...selectedDetail.naveRef,
                            estado: 'Operativo',
                          });
                          setSelectedDetail(null);
                          notify(`"${selectedDetail.titulo}" aceptada en Mis Flotas.`);
                        }
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px 16px',
                        borderRadius: '10px',
                        border: 'none',
                        background: '#059669',
                        color: '#ffffff',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '19px' }} />
                      <span>{tr("Aceptar")}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
          </IonContent>
        </IonModal>

        {/* MODAL NUEVA FLOTA */}
        <IonModal
          isOpen={showAddModal}
          onDidDismiss={() => setShowAddModal(false)}
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle>{t('Nueva Flota', 'New Fleet')}</IonTitle>
              <IonButtons slot="end">
                <IonButton color="medium" onClick={() => setShowAddModal(false)}>
                  <IonIcon icon={closeOutline} style={{ fontSize: '24px' }} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
            <form onSubmit={handleAddOwnFleet} style={{ maxWidth: '680px', margin: '0 auto', paddingBottom: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', fontWeight: 800, color: '#0c66e4', textTransform: 'uppercase' }}>
                  <IonIcon icon={boatOutline} style={{ fontSize: '16px' }} />
                  <span>{tr("Datos de la Flota y Nave")}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Nombre de la Flota")} </label>
                    <input
                      type="text"
                      value={newFlotaForm.flota_nombre}
                      placeholder={`Ej. Flota ${empresaNombre}`}
                      onChange={(e) => setNewFlotaForm({ ...newFlotaForm, flota_nombre: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Nombre de la Nave *")} </label>
                    <input
                      type="text"
                      value={newFlotaForm.nombre}
                      placeholder="Ej. B/M PACÍFICO I"
                      onChange={(e) => setNewFlotaForm({ ...newFlotaForm, nombre: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Matrícula / IMO *")} </label>
                    <input
                      type="text"
                      value={newFlotaForm.imo}
                      placeholder="IMO 9876543"
                      onChange={(e) => setNewFlotaForm({ ...newFlotaForm, imo: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Bandera")} </label>
                    <input
                      type="text"
                      value={newFlotaForm.bandera}
                      onChange={(e) => setNewFlotaForm({ ...newFlotaForm, bandera: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Tipo de Embarcación")} </label>
                    <select
                      value={newFlotaForm.tipo}
                      onChange={(e) => setNewFlotaForm({ ...newFlotaForm, tipo: e.target.value })}
                      style={{
                        width: '100%',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                    >
                      <option value="Portacontenedores">{tr("Portacontenedores")}</option>
                      <option value="Granelero">{tr("Granelero")}</option>
                      <option value="Barcaza Fluvial">{tr("Barcaza Fluvial")}</option>
                      <option value="Petrolero">{tr("Petrolero")}</option>
                      <option value="Remolcador">{tr("Remolcador")}</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Capacidad (TRB)")} </label>
                    <input
                      type="text"
                      value={newFlotaForm.trb}
                      onChange={(e) => setNewFlotaForm({ ...newFlotaForm, trb: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', fontWeight: 800, color: '#0c66e4', textTransform: 'uppercase' }}>
                  <IonIcon icon={documentTextOutline} style={{ fontSize: '16px' }} />
                  <span>{tr("Foto del Barco y PDF Oficial")}</span>
                </div>

                <input
                  id="misflotas-new-photo-input"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setNewFleetImg((reader.result as string) || '');
                    reader.readAsDataURL(file);
                  }}
                />

                <input
                  id="misflotas-new-pdf-input"
                  type="file"
                  accept=".pdf,application/pdf,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      setNewFleetDoc({
                        meta: {
                          nombreArchivo: file.name,
                          tipoArchivo: file.type || 'application/pdf',
                          fechaSubida: new Date().toISOString().split('T')[0],
                        },
                        dataUrl: (reader.result as string) || '',
                      });
                    };
                    reader.readAsDataURL(file);
                  }}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {newFleetImg ? (
                    <div style={{ border: '1px solid #cbd5e1', borderRadius: '10px', padding: '10px', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <img
                        src={newFleetImg}
                        alt="Vista previa nave"
                        style={{ width: '100%', height: '105px', objectFit: 'cover', borderRadius: '6px' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label
                          htmlFor="misflotas-new-photo-input"
                          style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0c66e4', cursor: 'pointer' }}
                        >
                          {tr("Cambiar foto")} </label>
                        <button
                          type="button"
                          onClick={() => setNewFleetImg('')}
                          style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          {tr("Quitar")} </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="misflotas-new-photo-input"
                      style={{
                        border: '1.5px dashed #93c5fd',
                        borderRadius: '10px',
                        padding: '18px 12px',
                        background: '#f8fbff',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      <IonIcon icon={imageOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0c66e4' }}>{tr("Subir Foto del Barco")}</span>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>JPG, PNG o WebP</span>
                    </label>
                  )}

                  {newFleetDoc ? (
                    <div style={{ border: '1px solid #bfdbfe', borderRadius: '10px', padding: '12px', background: '#eff6ff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <IonIcon icon={documentTextOutline} style={{ fontSize: '22px', color: '#0c66e4', flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', wordBreak: 'break-word' }}>
                            {newFleetDoc.meta.nombreArchivo}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{tr("PDF adjuntado")}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label
                          htmlFor="misflotas-new-pdf-input"
                          style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0c66e4', cursor: 'pointer' }}
                        >
                          {tr("Cambiar PDF")} </label>
                        <button
                          type="button"
                          onClick={() => setNewFleetDoc(null)}
                          style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          {tr("Quitar")} </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="misflotas-new-pdf-input"
                      style={{
                        border: '1.5px dashed #cbd5e1',
                        borderRadius: '10px',
                        padding: '18px 12px',
                        background: '#f8fafc',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      <IonIcon icon={cloudUploadOutline} style={{ fontSize: '24px', color: '#475569' }} />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>{tr("Subir PDF Oficial")}</span>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{tr("Matrícula o Certificado")}</span>
                    </label>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '12px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#475569',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {tr("Cancelar")} </button>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#0c66e4',
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={saveOutline} style={{ fontSize: '18px' }} />
                  <span>{tr("Guardar Flota")}</span>
                </button>
              </div>
            </form>
          </IonContent>
        </IonModal>

        {/* POPOVER DE 3 PUNTOS PARA CADA FLOTA */}
        <IonPopover
          isOpen={popoverState.show}
          event={popoverState.event}
          onDidDismiss={() => setPopoverState({ show: false, event: undefined, card: null })}
          dismissOnSelect={true}
        >
          {popoverState.card && (
            <div style={{ padding: '6px', display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '210px', background: '#ffffff' }}>
              <button
                type="button"
                className="client-popover-item"
                onClick={() => {
                  if (popoverState.card?.solRef) {
                    marcarSolicitudRevisada(popoverState.card.solRef.id);
                  }
                  setSelectedDetail(popoverState.card);
                  setPopoverState({ show: false, event: undefined, card: null });
                }}
              >
                <IonIcon icon={eyeOutline} />
                <span>{tr("Ver Ficha Técnica")}</span>
              </button>

              <button
                type="button"
                className="client-popover-item"
                onClick={() => abrirCompartirQR(popoverState.card!)}
              >
                <IonIcon icon={qrCodeOutline} style={{ color: '#0c66e4' }} />
                <span>{tr("Compartir Código QR")}</span>
              </button>

              {(popoverState.card.kind === 'solicitud' || popoverState.card.kind === 'rechazada_sol') && popoverState.card.solRef && (
                <button
                  type="button"
                  className="client-popover-item"
                  onClick={() => handleDecisionSolicitud(popoverState.card!.solRef!, 'Aceptada')}
                >
                  <IonIcon icon={checkmarkCircleOutline} style={{ color: '#059669' }} />
                  <span>{tr("Aceptar Flota")}</span>
                </button>
              )}

              {popoverState.card.kind === 'rechazada_nave' && popoverState.card.naveRef && (
                <button
                  type="button"
                  className="client-popover-item"
                  onClick={async () => {
                    await actualizarNave({
                      ...popoverState.card!.naveRef!,
                      estado: 'Operativo',
                    });
                    notify(`"${popoverState.card!.titulo}" restaurada a Mis Flotas.`);
                  }}
                >
                  <IonIcon icon={checkmarkCircleOutline} style={{ color: '#059669' }} />
                  <span>{tr("Aceptar Flota")}</span>
                </button>
              )}

              {popoverState.card.kind === 'nave' && popoverState.card.naveRef && (
                <button
                  type="button"
                  className="client-popover-item"
                  onClick={async () => {
                    await actualizarNave({
                      ...popoverState.card!.naveRef!,
                      estado: 'Pendiente de Aprobación',
                    });
                    notify(`"${popoverState.card!.titulo}" puesta en Pendiente.`);
                  }}
                >
                  <IonIcon icon={timeOutline} style={{ color: '#d97706' }} />
                  <span>{tr("Poner Pendiente")}</span>
                </button>
              )}

              {popoverState.card.kind === 'solicitud' && popoverState.card.solRef && (
                <button
                  type="button"
                  className="client-popover-item"
                  onClick={() => handleDecisionSolicitud(popoverState.card!.solRef!, 'Rechazada')}
                >
                  <IonIcon icon={closeCircleOutline} style={{ color: '#dc2626' }} />
                  <span>{tr("Rechazar Nave")}</span>
                </button>
              )}

              {popoverState.card.kind === 'nave' && popoverState.card.naveRef && (
                <button
                  type="button"
                  className="client-popover-item"
                  onClick={() => {
                    actualizarNave({
                      ...popoverState.card!.naveRef!,
                      estado: 'Rechazada',
                    });
                    notify(`"${popoverState.card!.titulo}" rechazada.`);
                  }}
                >
                  <IonIcon icon={closeCircleOutline} style={{ color: '#dc2626' }} />
                  <span>{tr("Rechazar Nave")}</span>
                </button>
              )}

              {popoverState.card.kind === 'nave' && popoverState.card.naveRef && (
                <button
                  type="button"
                  className="client-popover-item danger"
                  onClick={() => {
                    if (window.confirm(`¿Eliminar "${popoverState.card!.titulo}" de tus flotas?`)) {
                      eliminarNave(popoverState.card!.naveRef!.id);
                      notify(`"${popoverState.card!.titulo}" eliminada.`);
                    }
                  }}
                >
                  <IonIcon icon={trashOutline} />
                  <span>{tr("Eliminar Nave")}</span>
                </button>
              )}
            </div>
          )}
        </IonPopover>

        {/* MODAL COMPARTIR CÓDIGO QR DE LA FLOTA */}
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
                    <h3 className="pm-term-modal-title">{tr("Código QR de la Flota")}</h3>
                    <p className="pm-term-modal-sub">
                      {tr("Escanea o comparte este código QR de la embarcación")} </p>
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

              <div className="pm-share-qr-card">
                <div className="pm-share-qr-empresa">
                  <span className="pm-share-qr-label">{tr("Flota / Empresa")}</span>
                  <div className="pm-share-qr-empresa-name">{shareQRData.card.flotaNombre}</div>
                  <div className="pm-share-qr-empresa-sub">
                    {empresaNombre}{user?.ruc ? ` • RUC ${user.ruc}` : ''}
                  </div>
                </div>

                <div className="pm-share-qr-nave">
                  <span className="pm-share-qr-label">{tr("Embarcación")}</span>
                  <div className="pm-share-qr-nave-name">{shareQRData.card.titulo}</div>
                  <div className="pm-share-qr-nave-sub">
                    <span>{shareQRData.card.imo}</span>
                    <span className="pm-sep">&bull;</span>
                    <span>{shareQRData.card.tipo}</span>
                    <span className="pm-sep">&bull;</span>
                    <span>{shareQRData.card.trb}</span>
                  </div>
                </div>
              </div>

              <div className="pm-share-qr-center">
                <div className="pm-share-qr-frame">
                  <img
                    src={shareQRData.qrImageUrl}
                    alt={`Código QR ${shareQRData.card.titulo}`}
                    className="pm-share-qr-img"
                  />
                </div>
              </div>

              <div className="pm-share-qr-actions">
                <button type="button" className="pm-btn-cancel" onClick={copiarDatosQR}>
                  <IonIcon icon={copyOutline} />
                  <span>{tr("Copiar Datos")}</span>
                </button>
                <button type="button" className="pm-btn-cancel" onClick={descargarImagenQR}>
                  <IonIcon icon={downloadOutline} />
                  <span>{tr("Descargar PNG")}</span>
                </button>
                <button type="button" className="pm-btn-submit" onClick={compartirFlotaQR}>
                  <IonIcon icon={shareSocialOutline} />
                  <span>{tr("Compartir")}</span>
                </button>
              </div>
            </div>
          )}
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2200}
          position="bottom"
        />
      </IonContent>
    </IonPage>
  );
};

export default MisFlotas;
