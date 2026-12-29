import React, { useEffect, useMemo, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonModal,
  IonPage,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  boatOutline,
  closeOutline,
  cloudUploadOutline,
  documentTextOutline,
  expandOutline,
  imageOutline,
  sendOutline,
  trashOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { FleetDocumentMeta, SolicitudFlota, useFleet } from '../context/FleetContext';
import PdfViewer from '../components/PdfViewer';
import {
  dataUrlToBlobUrl,
  loadVerificationFileData,
  saveFleetFileData,
  saveVerificationFileData,
} from '../utils/docStorage';
import './Perfil.css';

type StepState = 'done' | 'active' | 'rejected' | 'pending';

interface StepItem {
  num: number;
  label: string;
  detail: string;
  state: StepState;
}

const buildFlotaSteps = (sol: SolicitudFlota | null): StepItem[] => {
  if (!sol) {
    return [
      { num: 1, label: 'Enviado', detail: 'Sin enviar', state: 'pending' },
      { num: 2, label: 'Revisado', detail: 'Esperando envío', state: 'pending' },
      { num: 3, label: 'Activado / Rechazado', detail: 'Sin evaluar', state: 'pending' },
      { num: 4, label: 'Pertenece a la Empresa', detail: 'No afiliado', state: 'pending' },
    ];
  }

  const isAccepted = sol.estado === 'Aceptada';
  const isRejected = sol.estado === 'Rechazada';
  const isReviewed = Boolean(sol.leida || isAccepted || isRejected);

  return [
    {
      num: 1,
      label: 'Enviado',
      detail: sol.fecha ? `Enviado el ${sol.fecha}` : 'Solicitud enviada',
      state: 'done',
    },
    {
      num: 2,
      label: 'Revisado',
      detail: isReviewed
        ? sol.fechaRevision
          ? `Revisado el ${sol.fechaRevision}`
          : 'Revisado por la empresa'
        : `Pendiente de revisión`,
      state: isReviewed ? 'done' : 'active',
    },
    {
      num: 3,
      label: isAccepted ? 'Activado' : isRejected ? 'Rechazado' : 'Activado / Rechazado',
      detail: isAccepted
        ? sol.fechaRespuesta
          ? `Activado el ${sol.fechaRespuesta}`
          : 'Aprobado por la empresa'
        : isRejected
          ? sol.motivoRespuesta || 'Solicitud rechazada'
          : 'En evaluación',
      state: isAccepted ? 'done' : isRejected ? 'rejected' : isReviewed ? 'active' : 'pending',
    },
    {
      num: 4,
      label: 'Pertenece a la Empresa',
      detail: isAccepted
        ? sol.empresaNombre
        : isRejected
          ? 'No afiliado'
          : `Destino: ${sol.empresaNombre}`,
      state: isAccepted ? 'done' : isRejected ? 'rejected' : 'pending',
    },
  ];
};

const stepColors: Record<StepState, { bg: string; border: string; text: string; badgeBg: string }> = {
  done: { bg: '#ecfdf5', border: '#059669', text: '#047857', badgeBg: '#059669' },
  active: { bg: '#eff6ff', border: '#0c66e4', text: '#0c66e4', badgeBg: '#0c66e4' },
  rejected: { bg: '#fef2f2', border: '#dc2626', text: '#dc2626', badgeBg: '#dc2626' },
  pending: { bg: '#f8fafc', border: '#cbd5e1', text: '#64748b', badgeBg: '#94a3b8' },
};

const FlotaProgressSteps: React.FC<{ sol: SolicitudFlota | null }> = ({ sol }) => {
  const steps = buildFlotaSteps(sol);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '10px',
        padding: '14px 16px',
        background: '#ffffff',
      }}
    >
      {steps.map((step) => {
        const c = stepColors[step.state];
        return (
          <div
            key={step.num}
            style={{
              background: c.bg,
              border: `1px solid ${c.border}`,
              borderRadius: '10px',
              padding: '10px 12px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: c.badgeBg,
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: 800,
                flexShrink: 0,
                marginTop: '1px',
              }}
            >
              {step.state === 'done' ? '✓' : step.state === 'rejected' ? '✕' : step.num}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 800, color: c.text, lineHeight: 1.2 }}>
                {step.label}
              </div>
              <div
                style={{
                  fontSize: '0.72rem',
                  color: '#475569',
                  marginTop: '3px',
                  lineHeight: 1.3,
                  wordBreak: 'break-word',
                }}
              >
                {step.detail}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.readAsDataURL(file);
  });

const compressImageFile = (file: File, maxSize = 1280, quality = 0.82): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error leyendo imagen'));
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });

const DocumentoFlota: React.FC = () => {
  const { t, tr } = useLanguage();
  const {
    user,
    empresas,
    registeredAccounts,
    submitVerificationDocument,
    updateUserEmpresaAffiliation,
    activateFlotaAccountByEmpresa,
  } = useAuth();
  const { getSolicitudesEnviadas, enviarFlotaPerfilAEmpresa, refreshFleetsFromDB } = useFleet();

  useEffect(() => {
    if (user?.id_usuario) {
      void refreshFleetsFromDB();
    }
  }, [user?.id_usuario]);

  const [subiendoDoc, setSubiendoDoc] = useState(false);
  const [subiendoFotoBarco, setSubiendoFotoBarco] = useState(false);
  const [docPreviewUrl, setDocPreviewUrl] = useState('');
  const [docIsPdf, setDocIsPdf] = useState(false);
  const [showDocPreviewModal, setShowDocPreviewModal] = useState(false);
  const [showShipPhotoModal, setShowShipPhotoModal] = useState(false);
  const [enviandoAEmpresa, setEnviandoAEmpresa] = useState(false);
  const [showResubmitForm, setShowResubmitForm] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const notificar = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const empresasDisponibles = useMemo(() => {
    const map = new Map<string, { id: string; razon_social: string; ruc?: string }>();
    empresas.forEach((emp) => {
      map.set(emp.id, { id: emp.id, razon_social: emp.razon_social, ruc: emp.ruc });
    });
    registeredAccounts.forEach((acc) => {
      if (acc.tipo_cuenta === 'empresa' || acc.rol === 'Empresa') {
        const id = acc.empresa_id || `emp-${acc.nombre_usuario}`;
        const razon = acc.empresa_nombre || acc.razon_social || acc.nombres_apellidos;
        if (!map.has(id)) {
          map.set(id, { id, razon_social: razon, ruc: acc.ruc });
        }
      }
    });
    return Array.from(map.values());
  }, [empresas, registeredAccounts]);

  const misSolicitudesFlota = useMemo(() => getSolicitudesEnviadas(user), [user, getSolicitudesEnviadas]);
  const latestFlotaSolicitud = useMemo(() => {
    const fromPerfil = misSolicitudesFlota.find((s) => s.origenPerfil);
    return fromPerfil || misSolicitudesFlota[0] || null;
  }, [misSolicitudesFlota]);

  const isAccountActivated =
    (user?.estado === 'Activo' && user?.activado_por_enapu === true) ||
    latestFlotaSolicitud?.estado === 'Aceptada';

  useEffect(() => {
    if (
      user &&
      latestFlotaSolicitud?.estado === 'Aceptada' &&
      (user.estado !== 'Activo' || user.activado_por_enapu !== true)
    ) {
      activateFlotaAccountByEmpresa({
        username: user.nombre_usuario,
        userId: user.id_usuario,
        empresaId: latestFlotaSolicitud.empresaId,
        empresaNombre: latestFlotaSolicitud.empresaNombre,
        activated: true,
      });
    }
  }, [
    user?.id_usuario,
    user?.estado,
    user?.activado_por_enapu,
    latestFlotaSolicitud?.estado,
  ]);

  const [selectedEmpresaId, setSelectedEmpresaId] = useState<string>(
    () => user?.empresa_id || latestFlotaSolicitud?.empresaId || ''
  );
  const [flotaNombreInput, setFlotaNombreInput] = useState<string>(
    () =>
      latestFlotaSolicitud?.flotaNombre ||
      (user?.nombres_apellidos ? `Flota ${user.nombres_apellidos}` : '')
  );
  const [naveNombreInput, setNaveNombreInput] = useState<string>(
    () => latestFlotaSolicitud?.naveNombre || ''
  );
  const [naveImoInput, setNaveImoInput] = useState<string>(
    () => latestFlotaSolicitud?.imo || ''
  );
  const [naveTipoInput, setNaveTipoInput] = useState<string>(
    () => latestFlotaSolicitud?.tipo || 'Portacontenedores'
  );
  const [naveTrbInput, setNaveTrbInput] = useState<string>(
    () => latestFlotaSolicitud?.trb || '25,000 TRB'
  );
  const [naveFotoUrl, setNaveFotoUrl] = useState<string>(
    () => latestFlotaSolicitud?.imagen_url || ''
  );

  useEffect(() => {
    if (user?.empresa_id && !selectedEmpresaId) {
      setSelectedEmpresaId(user.empresa_id);
    } else if (latestFlotaSolicitud?.empresaId && !selectedEmpresaId) {
      setSelectedEmpresaId(latestFlotaSolicitud.empresaId);
    }
    if (latestFlotaSolicitud?.flotaNombre && !flotaNombreInput) {
      setFlotaNombreInput(latestFlotaSolicitud.flotaNombre);
    }
    if (latestFlotaSolicitud?.naveNombre && !naveNombreInput) {
      setNaveNombreInput(latestFlotaSolicitud.naveNombre);
    }
    if (latestFlotaSolicitud?.imo && !naveImoInput) {
      setNaveImoInput(latestFlotaSolicitud.imo);
    }
    if (latestFlotaSolicitud?.imagen_url && !naveFotoUrl) {
      setNaveFotoUrl(latestFlotaSolicitud.imagen_url);
    }
  }, [
    user?.empresa_id,
    latestFlotaSolicitud?.empresaId,
    latestFlotaSolicitud?.flotaNombre,
    latestFlotaSolicitud?.naveNombre,
    latestFlotaSolicitud?.imo,
    latestFlotaSolicitud?.imagen_url,
  ]);

  useEffect(() => {
    let active = true;
    let createdBlobUrl: string | null = null;

    const resolveDocPreview = async () => {
      const doc = latestFlotaSolicitud?.documento_pdf || user?.documento_verificacion;
      if (!doc) {
        if (active) {
          setDocPreviewUrl('');
          setDocIsPdf(false);
        }
        return;
      }

      const isPdfFile =
        doc.tipoArchivo === 'application/pdf' ||
        doc.nombreArchivo.toLowerCase().endsWith('.pdf');
      if (active) setDocIsPdf(isPdfFile);

      if (doc.url) {
        if (active) setDocPreviewUrl(doc.url);
        return;
      }

      let rawData = doc.dataUrl || null;
      if (!rawData && user?.id_usuario) {
        rawData = await loadVerificationFileData(user.id_usuario);
      }

      if (!active || !rawData) return;

      if (isPdfFile && rawData.startsWith('data:')) {
        createdBlobUrl = dataUrlToBlobUrl(rawData);
        setDocPreviewUrl(createdBlobUrl || rawData);
      } else {
        setDocPreviewUrl(rawData);
      }
    };

    resolveDocPreview();
    return () => {
      active = false;
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [user?.id_usuario, user?.documento_verificacion, latestFlotaSolicitud?.documento_pdf]);

  const handleVerificationDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setSubiendoDoc(true);
    try {
      const isImage = file.type.startsWith('image/');
      const dataUrl = isImage
        ? await compressImageFile(file)
        : await readFileAsDataUrl(file);

      if (user?.id_usuario) {
        await saveVerificationFileData(user.id_usuario, dataUrl);
      }

      let cloudUrl: string | undefined;
      if (user?.id_usuario) {
        const uploadPayload = JSON.stringify({
          base64: dataUrl,
          filename: file.name,
          mimeType: file.type,
        });
        for (const uploadPath of [
          `${ENDPOINTS.UPLOAD}/documento/${user.id_usuario}`,
          `${ENDPOINTS.UPLOAD}/avatar/${user.id_usuario}`,
        ]) {
          try {
            const res = await fetch(uploadPath, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: uploadPayload,
            });
            if (res.ok) {
              const json = await res.json();
              if (json.success && json.url) {
                cloudUrl = json.url;
                break;
              }
            }
          } catch {
            // Intentar siguiente endpoint o mantener respaldo IndexedDB
          }
        }
      }

      submitVerificationDocument({
        nombreArchivo: file.name,
        tipoArchivo: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
        fechaSubida: new Date().toISOString().split('T')[0],
        url: cloudUrl,
        dataUrl,
        almacenamiento: cloudUrl ? 'AWS S3' : 'Local',
      });

      notificar(tr("PDF de documentos oficiales adjuntado. Elige la empresa y presiona Enviar."));
    } catch {
      notificar(tr("No se pudo adjuntar el documento"));
    } finally {
      setSubiendoDoc(false);
    }
  };

  const handleShipPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setSubiendoFotoBarco(true);
    try {
      const dataUrl = await compressImageFile(file, 960, 0.82);
      let serverUrl = dataUrl;
      if (user?.id_usuario) {
        try {
          const res = await fetch(`${ENDPOINTS.UPLOAD}/documento/${user.id_usuario}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              base64: dataUrl,
              filename: file.name || 'nave.jpg',
              mimeType: file.type || 'image/jpeg',
            }),
          });
          if (res.ok) {
            const json = await res.json();
            if (json.success && json.url) serverUrl = json.url;
          }
        } catch {
          // Usar dataUrl en memoria si el servidor no responde
        }
      }
      setNaveFotoUrl(serverUrl);
      notificar(tr("Foto del barco cargada correctamente."));
    } catch {
      notificar(tr("No se pudo cargar la foto del barco"));
    } finally {
      setSubiendoFotoBarco(false);
    }
  };

  const handleRemoveShipPhoto = () => {
    setNaveFotoUrl('');
  };

  const activeDocMeta = user?.documento_verificacion || latestFlotaSolicitud?.documento_pdf;

  const openUpdateForm = () => {
    if (latestFlotaSolicitud) {
      if (latestFlotaSolicitud.empresaId) setSelectedEmpresaId(latestFlotaSolicitud.empresaId);
      if (latestFlotaSolicitud.flotaNombre) setFlotaNombreInput(latestFlotaSolicitud.flotaNombre);
      if (latestFlotaSolicitud.naveNombre) setNaveNombreInput(latestFlotaSolicitud.naveNombre);
      if (latestFlotaSolicitud.imo) setNaveImoInput(latestFlotaSolicitud.imo);
      if (latestFlotaSolicitud.tipo) setNaveTipoInput(latestFlotaSolicitud.tipo);
      if (latestFlotaSolicitud.trb) setNaveTrbInput(latestFlotaSolicitud.trb);
      if (latestFlotaSolicitud.imagen_url) setNaveFotoUrl(latestFlotaSolicitud.imagen_url);
    }
    setShowResubmitForm(true);
  };

  const handleEnviarFlotaAEmpresa = async () => {
    if (!user) return;
    const emp = empresasDisponibles.find((e) => e.id === selectedEmpresaId);
    if (!emp) {
      notificar(tr("Selecciona la empresa a la que pertenece tu flota"));
      return;
    }
    if (!activeDocMeta) {
      notificar(tr("Primero sube el documento PDF o imagen de tu flota"));
      return;
    }

    setEnviandoAEmpresa(true);
    try {
      const storageKey = `fleet_doc_perfil_${user.id_usuario}_${Date.now()}`;
      let rawData: string | null = activeDocMeta.dataUrl || null;
      if (!rawData) {
        rawData = await loadVerificationFileData(user.id_usuario);
      }
      if (rawData) {
        await saveFleetFileData(storageKey, rawData);
      }

      const docMeta: FleetDocumentMeta = {
        nombreArchivo: activeDocMeta.nombreArchivo,
        tipoArchivo: activeDocMeta.tipoArchivo,
        fechaSubida: activeDocMeta.fechaSubida,
        storageKey: rawData ? storageKey : undefined,
        url: activeDocMeta.url,
        dataUrl: rawData && rawData.length <= 400_000 ? rawData : undefined,
        creatorUserId: user.id_usuario,
      };

      await activateFlotaAccountByEmpresa({
        username: user.nombre_usuario,
        userId: user.id_usuario,
        empresaId: emp.id,
        empresaNombre: emp.razon_social,
        activated: false,
      });
      updateUserEmpresaAffiliation(emp.id, emp.razon_social);
      enviarFlotaPerfilAEmpresa({
        user,
        empresaId: emp.id,
        empresaNombre: emp.razon_social,
        flotaNombre: flotaNombreInput.trim() || `Flota ${user.nombres_apellidos}`,
        naveNombre: naveNombreInput.trim() || flotaNombreInput.trim() || `Nave ${user.nombres_apellidos}`,
        imo: naveImoInput.trim() || undefined,
        tipoNave: naveTipoInput,
        trb: naveTrbInput.trim() || undefined,
        imagen_url: naveFotoUrl || undefined,
        documento_pdf: docMeta,
      });

      setShowResubmitForm(false);
      notificar(
        `Documentos enviados a "${emp.razon_social}". Tu flota quedó en estado Pendiente hasta que la empresa los apruebe.`
      );
    } finally {
      setEnviandoAEmpresa(false);
    }
  };

  const mostrarFormularioEnvio = !latestFlotaSolicitud || showResubmitForm;

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Documento de Flota', 'Fleet Document')}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="pm-container">
          {/* MODO A: YA ENVIADO -> SOLO SEGUIMIENTO EN PASOS + RESUMEN (SIN FORMULARIO NI BOTÓN ENVIAR/ACTUALIZAR) */}
          {!mostrarFormularioEnvio && latestFlotaSolicitud ? (
            <>
              <div className="pm-card">
                <div className="pm-card-header">
                  <IonIcon icon={boatOutline} />
                  <span>{tr("Seguimiento de tu Flota")}</span>
                </div>

                <div className="pm-list">
                  <div className="pm-item">
                    <div className="pm-label">{tr("Estado de cuenta")}</div>
                    <div className="pm-value">
                      {isAccountActivated ? (
                        <span className="pm-status-text">{tr("Activado")}</span>
                      ) : (
                        <span className="pm-status-text inactive">{tr("Desactivado")}</span>
                      )}
                    </div>
                  </div>

                  <div className="pm-item">
                    <div className="pm-label">{tr("Empresa")}</div>
                    <div className="pm-value" style={{ fontWeight: 600 }}>
                      {latestFlotaSolicitud.empresaNombre}
                    </div>
                  </div>

                  {latestFlotaSolicitud.motivoRespuesta && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Observación")}</div>
                      <div className="pm-value" style={{ color: '#dc2626' }}>
                        {latestFlotaSolicitud.motivoRespuesta}
                      </div>
                    </div>
                  )}
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0' }}>
                  <FlotaProgressSteps sol={latestFlotaSolicitud} />
                </div>

                <div
                  className="pm-item"
                  style={{
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    borderTop: '1px solid #e2e8f0',
                  }}
                >
                  <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                    {latestFlotaSolicitud.estado === 'Rechazada'
                      ? 'Corrige los datos o el PDF y vuelve a enviarlo para revisión.'
                      : 'Si actualizas datos o documentos, se volverá a enviar a la empresa para aprobación.'}
                  </span>
                  <button
                    type="button"
                    className="pm-btn-primary"
                    onClick={openUpdateForm}
                  >
                    {latestFlotaSolicitud.estado === 'Rechazada'
                      ? tr("Corregir y Reenviar")
                      : 'Actualizar y Reenviar'}
                  </button>
                </div>
              </div>

              {/* Resumen de solo lectura de la nave y documentos enviados */}
              <div className="pm-card">
                <div className="pm-card-header">
                  <IonIcon icon={documentTextOutline} />
                  <span>{tr("Resumen Enviado")}</span>
                </div>

                <div className="pm-list">
                  {(latestFlotaSolicitud.imagen_url || naveFotoUrl) && (
                    <div className="pm-item" style={{ gap: '14px' }}>
                      <img
                        src={latestFlotaSolicitud.imagen_url || naveFotoUrl}
                        alt={latestFlotaSolicitud.naveNombre}
                        onClick={() => setShowShipPhotoModal(true)}
                        style={{
                          width: '96px',
                          height: '66px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a' }}>
                          {tr("Foto del Barco")} </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {tr("Toca la imagen para ampliar")} </div>
                      </div>
                    </div>
                  )}

                  <div className="pm-item">
                    <div className="pm-label">{tr("Nave")}</div>
                    <div className="pm-value" style={{ fontWeight: 600 }}>
                      {latestFlotaSolicitud.naveNombre} ({latestFlotaSolicitud.imo})
                    </div>
                  </div>

                  <div className="pm-item">
                    <div className="pm-label">{tr("Flota")}</div>
                    <div className="pm-value">{latestFlotaSolicitud.flotaNombre}</div>
                  </div>

                  <div className="pm-item">
                    <div className="pm-label">{tr("Tipo / Capacidad")}</div>
                    <div className="pm-value">
                      {latestFlotaSolicitud.tipo} &bull; {latestFlotaSolicitud.trb}
                    </div>
                  </div>

                  <div className="pm-item">
                    <div className="pm-label">{tr("PDF Oficial")}</div>
                    <div className="pm-value" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600 }}>
                        {latestFlotaSolicitud.documento_pdf?.nombreArchivo || user?.documento_verificacion?.nombreArchivo || 'Documento PDF'}
                      </span>
                      {docPreviewUrl && (
                        <button
                          type="button"
                          onClick={() => setShowDocPreviewModal(true)}
                          style={{
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#0c66e4',
                            padding: '5px 12px',
                            borderRadius: '6px',
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                            cursor: 'pointer',
                          }}
                        >
                          {tr("Ver PDF")} </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* MODO B: AÚN NO ENVIADO -> FORMULARIO PARA REGISTRAR Y ENVIAR A LA EMPRESA */
            <div className="pm-card">
              <div className="pm-card-header">
                <IonIcon icon={documentTextOutline} />
                <span>{tr("Documento de la Flota")}</span>
              </div>

            <input
              type="file"
              id="pm-flota-doc-input"
              accept=".pdf,application/pdf"
              onChange={handleVerificationDocUpload}
              disabled={subiendoDoc}
              style={{ display: 'none' }}
            />

            <input
              type="file"
              id="pm-flota-ship-photo-input"
              accept="image/*"
              onChange={handleShipPhotoUpload}
              disabled={subiendoFotoBarco}
              style={{ display: 'none' }}
            />

            <div className="pm-list">
              <div className="pm-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                <label className="pm-label" style={{ width: 'auto' }}>
                  {tr("Empresa a la que pertenece *")} </label>
                <select
                  value={selectedEmpresaId}
                  onChange={(e) => setSelectedEmpresaId(e.target.value)}
                  style={{
                    width: '100%',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '9px 11px',
                    fontSize: '0.86rem',
                    color: '#0f172a',
                    background: '#ffffff',
                    outline: 'none',
                  }}
                >
                  <option value="">-- Selecciona una empresa --</option>
                  {empresasDisponibles.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.razon_social}{emp.ruc ? ` (RUC: ${emp.ruc})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pm-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                <label className="pm-label" style={{ width: 'auto' }}>
                  {tr("Nombre de la Flota")} </label>
                <input
                  type="text"
                  value={flotaNombreInput}
                  onChange={(e) => setFlotaNombreInput(e.target.value)}
                  placeholder={`Ej: Flota ${user?.nombres_apellidos || 'Pacífico'}`}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    border: '1px solid #cbd5e1',
                    borderRadius: '8px',
                    padding: '9px 11px',
                    fontSize: '0.86rem',
                    color: '#0f172a',
                    background: '#ffffff',
                    outline: 'none',
                  }}
                />
              </div>

              <div className="pm-item" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="pm-label" style={{ width: 'auto' }}>
                    {tr("Nombre de tu Nave *")} </label>
                  <input
                    type="text"
                    value={naveNombreInput}
                    onChange={(e) => setNaveNombreInput(e.target.value)}
                    placeholder="Ej: B/M PACÍFICO I"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '9px 11px',
                      fontSize: '0.86rem',
                      color: '#0f172a',
                      background: '#ffffff',
                      outline: 'none',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="pm-label" style={{ width: 'auto' }}>
                    {tr("Matrícula / IMO")} </label>
                  <input
                    type="text"
                    value={naveImoInput}
                    onChange={(e) => setNaveImoInput(e.target.value)}
                    placeholder="Ej: IMO 9876543"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '9px 11px',
                      fontSize: '0.86rem',
                      color: '#0f172a',
                      background: '#ffffff',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              <div className="pm-item" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="pm-label" style={{ width: 'auto' }}>
                    {tr("Tipo de Embarcación")} </label>
                  <select
                    value={naveTipoInput}
                    onChange={(e) => setNaveTipoInput(e.target.value)}
                    style={{
                      width: '100%',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '9px 11px',
                      fontSize: '0.86rem',
                      color: '#0f172a',
                      background: '#ffffff',
                      outline: 'none',
                    }}
                  >
                    <option value="Portacontenedores">{tr("Portacontenedores")}</option>
                    <option value="Granelero">{tr("Granelero")}</option>
                    <option value="Barcaza Fluvial">{tr("Barcaza Fluvial")}</option>
                    <option value="Petrolero">{tr("Petrolero")}</option>
                    <option value="Remolcador">{tr("Remolcador")}</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="pm-label" style={{ width: 'auto' }}>
                    {tr("Capacidad (TRB)")} </label>
                  <input
                    type="text"
                    value={naveTrbInput}
                    onChange={(e) => setNaveTrbInput(e.target.value)}
                    placeholder="Ej: 25,000 TRB"
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '9px 11px',
                      fontSize: '0.86rem',
                      color: '#0f172a',
                      background: '#ffffff',
                      outline: 'none',
                    }}
                  />
                </div>
              </div>

              {/* Foto del Barco / Embarcación */}
              {!naveFotoUrl ? (
                <div className="pm-item pm-item-switch" style={{ alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                  <div className="pm-security-left" style={{ flex: 1, minWidth: '220px' }}>
                    <div className="pm-security-header">
                      <IonIcon icon={imageOutline} className="pm-security-icon" />
                      <span className="pm-label pm-security-title">{tr("Foto del Barco / Embarcación")}</span>
                    </div>
                    <div className="pm-security-desc">
                      {tr("Sube una fotografía actual de tu barco o embarcación (JPG, PNG o WebP) para que la empresa la identifique.")} </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label
                      htmlFor="pm-flota-ship-photo-input"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: '#eff6ff',
                        color: '#0c66e4',
                        border: '1px solid #bfdbfe',
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <IonIcon icon={imageOutline} />
                      <span>{subiendoFotoBarco ? 'Cargando...' : 'Subir Foto'}</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="pm-item" style={{ gap: '14px', flexWrap: 'wrap' }}>
                  <img
                    src={naveFotoUrl}
                    alt="Foto del barco"
                    onClick={() => setShowShipPhotoModal(true)}
                    style={{
                      width: '88px',
                      height: '62px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: '160px' }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                      {tr("Foto del Barco Adjuntada")} </div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                      {tr("Se enviará junto a la solicitud a la empresa")} </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setShowShipPhotoModal(true)}
                      title={tr("Ampliar foto del barco")}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#0c66e4',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={expandOutline} />
                    </button>

                    <label
                      htmlFor="pm-flota-ship-photo-input"
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: '#0c66e4',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {subiendoFotoBarco ? 'Cargando...' : tr("Cambiar")}
                    </label>

                    <button
                      type="button"
                      onClick={handleRemoveShipPhoto}
                      title={tr("Quitar foto")}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        border: '1px solid #fecaca',
                        background: '#fef2f2',
                        color: '#dc2626',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={trashOutline} />
                    </button>
                  </div>
                </div>
              )}

              {/* PDF de los Documentos Oficiales */}
              {!activeDocMeta ? (
                <div className="pm-item pm-item-switch" style={{ alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
                  <div className="pm-security-left" style={{ flex: 1, minWidth: '220px' }}>
                    <div className="pm-security-header">
                      <IonIcon icon={cloudUploadOutline} className="pm-security-icon" />
                      <span className="pm-label pm-security-title">{tr("PDF de Documentos Oficiales *")}</span>
                    </div>
                    <div className="pm-security-desc">
                      {tr("Sube el archivo PDF con los documentos oficiales de la nave/flota (Certificado de Matrícula DICAPI, Permiso de Navegación o Ficha).")} </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label
                      htmlFor="pm-flota-doc-input"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: '#0c66e4',
                        color: '#ffffff',
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <IonIcon icon={cloudUploadOutline} />
                      <span>{subiendoDoc ? 'Subiendo...' : 'Subir PDF'}</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="pm-item">
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                      {activeDocMeta.nombreArchivo}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                      {tr("Subido el")} {activeDocMeta.fechaSubida}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {docPreviewUrl && (
                      <button
                        type="button"
                        onClick={() => setShowDocPreviewModal(true)}
                        title={tr("Extender documento")}
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          color: '#0c66e4',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px',
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon icon={expandOutline} />
                      </button>
                    )}

                    <label
                      htmlFor="pm-flota-doc-input"
                      style={{
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        color: '#0c66e4',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {subiendoDoc ? 'Subiendo...' : tr("Cambiar")}
                    </label>
                  </div>
                </div>
              )}

              <div className="pm-item" style={{ justifyContent: 'flex-end', gap: '10px' }}>
                {showResubmitForm && (
                  <button
                    type="button"
                    className="pm-btn-outline"
                    onClick={() => setShowResubmitForm(false)}
                  >
                    {tr("Cancelar")} </button>
                )}
                <button
                  type="button"
                  className="pm-btn-primary"
                  onClick={handleEnviarFlotaAEmpresa}
                  disabled={subiendoDoc || enviandoAEmpresa}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '9px 16px',
                  }}
                >
                  <IonIcon icon={sendOutline} />
                  <span>{enviandoAEmpresa ? 'Enviando...' : 'Enviar a la Empresa'}</span>
                </button>
              </div>
            </div>
          </div>
          )}
        </div>

        {/* MODAL: VISTA EXTENDIDA DEL DOCUMENTO */}
        <IonModal
          isOpen={showDocPreviewModal}
          onDidDismiss={() => setShowDocPreviewModal(false)}
          className="pm-modal-wrapper"
        >
          <div className="pm-modal-box" style={{ maxWidth: '820px', width: '94vw' }}>
            <div className="pm-modal-header">
              <h2 className="pm-modal-title">
                {user?.documento_verificacion?.nombreArchivo || 'Documento de Flota'}
              </h2>
              <button
                type="button"
                className="pm-modal-close-btn"
                onClick={() => setShowDocPreviewModal(false)}
                title={tr("Cerrar ventana")}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>
            <div className="pm-modal-body" style={{ padding: '16px' }}>
              {docPreviewUrl ? (
                docIsPdf ? (
                  <PdfViewer src={docPreviewUrl} maxHeight="68vh" />
                ) : (
                  <img
                    src={docPreviewUrl}
                    alt={user?.documento_verificacion?.nombreArchivo || 'Documento'}
                    style={{
                      display: 'block',
                      maxWidth: '100%',
                      maxHeight: '68vh',
                      margin: '0 auto',
                      borderRadius: '8px',
                      objectFit: 'contain',
                    }}
                  />
                )
              ) : null}
            </div>
          </div>
        </IonModal>

        {/* MODAL: VISTA AMPLIADA DE FOTO DEL BARCO */}
        <IonModal
          isOpen={showShipPhotoModal}
          onDidDismiss={() => setShowShipPhotoModal(false)}
          className="pm-modal-wrapper"
        >
          <div className="pm-modal-box" style={{ maxWidth: '760px', width: '94vw' }}>
            <div className="pm-modal-header">
              <h2 className="pm-modal-title">
                {naveNombreInput.trim() || 'Foto del Barco'}
              </h2>
              <button
                type="button"
                className="pm-modal-close-btn"
                onClick={() => setShowShipPhotoModal(false)}
                title={tr("Cerrar ventana")}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>
            <div className="pm-modal-body" style={{ padding: '16px' }}>
              {naveFotoUrl && (
                <img
                  src={naveFotoUrl}
                  alt={naveNombreInput.trim() || 'Foto del barco'}
                  style={{
                    display: 'block',
                    maxWidth: '100%',
                    maxHeight: '68vh',
                    margin: '0 auto',
                    borderRadius: '8px',
                    objectFit: 'contain',
                  }}
                />
              )}
            </div>
          </div>
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2600}
          position="bottom"
          color="primary"
        />
      </IonContent>
    </IonPage>
  );
};

export default DocumentoFlota;
