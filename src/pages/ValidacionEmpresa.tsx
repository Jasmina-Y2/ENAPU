import React, { useEffect, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonModal,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  alertCircleOutline,
  checkmarkCircleOutline,
  closeOutline,
  cloudUploadOutline,
  documentTextOutline,
  expandOutline,
  sendOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth, VerificacionDoc, VerificacionDocItem } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import PdfViewer from '../components/PdfViewer';
import {
  dataUrlToBlobUrl,
  loadVerificationFileData,
  loadVerificationSlotData,
  saveVerificationFileData,
  saveVerificationSlotData,
} from '../utils/docStorage';
import './Perfil.css';

type DocSlotKey = 'fichaRuc' | 'vigenciaPoder' | 'dniRepresentante';

const DOC_SLOTS: { key: DocSlotKey; title: string; desc: string; accept: string }[] = [
  {
    key: 'fichaRuc',
    title: '1. Ficha RUC (SUNAT) *',
    desc: 'Archivo PDF e imagen de la Ficha RUC con estado Activo y Habido.',
    accept: '.pdf,application/pdf,image/*',
  },
  {
    key: 'vigenciaPoder',
    title: '2. Vigencia de Poder (SUNARP) *',
    desc: 'Certificado de vigencia de poder del Representante Legal (≤ 30 días).',
    accept: '.pdf,application/pdf,image/*',
  },
  {
    key: 'dniRepresentante',
    title: '3. DNI del Representante Legal *',
    desc: 'Archivo PDF e imagen del DNI (ambas caras) del representante registrado.',
    accept: '.pdf,application/pdf,image/*',
  },
];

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

const ValidacionEmpresa: React.FC = () => {
  const { t, tr } = useLanguage();
  const {
    user,
    submitVerificationDocument,
    submitEmpresaVerificationRequest,
    refreshCurrentUser,
  } = useAuth();

  const [uploadingSlot, setUploadingSlot] = useState<DocSlotKey | null>(null);
  const [codigoSunarp, setCodigoSunarp] = useState<string>(
    () => user?.documento_verificacion?.codigoVerificacionSunarp || ''
  );
  const [empresaComentario, setEmpresaComentario] = useState<string>(
    () => user?.documento_verificacion?.comentario || ''
  );
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false);
  const [showResubmitForm, setShowResubmitForm] = useState(false);

  const [previewModal, setPreviewModal] = useState<{
    open: boolean;
    title: string;
    src: string;
    isPdf: boolean;
    filename: string;
  }>({ open: false, title: '', src: '', isPdf: false, filename: '' });

  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const notificar = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  useEffect(() => {
    refreshCurrentUser();
  }, [user?.id_usuario]);

  useEffect(() => {
    if (user?.documento_verificacion?.codigoVerificacionSunarp && !codigoSunarp) {
      setCodigoSunarp(user.documento_verificacion.codigoVerificacionSunarp);
    }
    if (user?.documento_verificacion?.comentario && !empresaComentario) {
      setEmpresaComentario(user.documento_verificacion.comentario);
    }
  }, [
    user?.documento_verificacion?.codigoVerificacionSunarp,
    user?.documento_verificacion?.comentario,
  ]);

  useEffect(() => {
    refreshCurrentUser();
  }, [user?.id_usuario]);

  useEffect(() => {
    return () => {
      if (previewModal.src.startsWith('blob:')) {
        URL.revokeObjectURL(previewModal.src);
      }
    };
  }, [previewModal.src]);

  const isAccountActivated =
    user?.estado === 'Activo' && user?.activado_por_enapu === true;

  const currentDoc = user?.documento_verificacion;
  const fichaRucDoc = currentDoc?.fichaRuc;
  const vigenciaDoc = currentDoc?.vigenciaPoder;
  const dniRepDoc = currentDoc?.dniRepresentante;

  const openItemPreview = async (
    item: VerificacionDocItem | undefined,
    title: string,
    slot?: DocSlotKey
  ) => {
    if (!item) return;
    const isPdf =
      item.tipoArchivo === 'application/pdf' ||
      item.nombreArchivo.toLowerCase().endsWith('.pdf');

    if (item.url) {
      setPreviewModal({
        open: true,
        title,
        src: item.url,
        isPdf,
        filename: item.nombreArchivo,
      });
      return;
    }

    let rawData = item.dataUrl || null;
    if (!rawData && user?.id_usuario && slot) {
      rawData = await loadVerificationSlotData(user.id_usuario, slot);
    }
    if (!rawData && user?.id_usuario) {
      rawData = await loadVerificationFileData(user.id_usuario);
    }
    if (!rawData) {
      notificar(tr("No se encontró la vista previa del documento en este navegador."));
      return;
    }

    const src =
      isPdf && rawData.startsWith('data:')
        ? dataUrlToBlobUrl(rawData, 'application/pdf') || rawData
        : rawData;

    setPreviewModal({
      open: true,
      title,
      src,
      isPdf,
      filename: item.nombreArchivo,
    });
  };

  const handleSlotUpload = async (
    slot: DocSlotKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      notificar(tr("El documento debe ser menor a 10MB"));
      return;
    }

    setUploadingSlot(slot);
    try {
      const isImage = file.type.startsWith('image/');
      const dataUrl = isImage
        ? await compressImageFile(file)
        : await readFileAsDataUrl(file);

      if (user?.id_usuario) {
        await saveVerificationSlotData(user.id_usuario, slot, dataUrl);
        if (slot === 'fichaRuc' || !currentDoc) {
          await saveVerificationFileData(user.id_usuario, dataUrl);
        }
      }

      let cloudUrl: string | undefined;
      if (user?.id_usuario) {
        const uploadPayload = JSON.stringify({
          base64: dataUrl,
          filename: file.name,
          mimeType: file.type,
        });
        try {
          const res = await fetch(`${ENDPOINTS.UPLOAD}/documento/${user.id_usuario}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: uploadPayload,
          });
          if (res.ok) {
            const json = await res.json();
            if (json.success && json.url) {
              cloudUrl = json.url;
            }
          }
        } catch {
          // Respaldo IndexedDB garantizado
        }
      }

      const newItem: VerificacionDocItem = {
        nombreArchivo: file.name,
        tipoArchivo:
          file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
        fechaSubida: new Date().toISOString().split('T')[0],
        url: cloudUrl,
        dataUrl,
        almacenamiento: cloudUrl ? 'AWS S3' : 'Local',
      };

      const updatedDoc: VerificacionDoc = {
        nombreArchivo:
          slot === 'fichaRuc'
            ? newItem.nombreArchivo
            : currentDoc?.nombreArchivo || newItem.nombreArchivo,
        tipoArchivo:
          slot === 'fichaRuc'
            ? newItem.tipoArchivo
            : currentDoc?.tipoArchivo || newItem.tipoArchivo,
        fechaSubida: newItem.fechaSubida,
        url: slot === 'fichaRuc' ? newItem.url : currentDoc?.url || newItem.url,
        dataUrl: slot === 'fichaRuc' ? newItem.dataUrl : currentDoc?.dataUrl || newItem.dataUrl,
        almacenamiento: newItem.almacenamiento,
        comentario: empresaComentario.trim() || currentDoc?.comentario,
        codigoVerificacionSunarp: codigoSunarp.trim() || currentDoc?.codigoVerificacionSunarp,
        fichaRuc: slot === 'fichaRuc' ? newItem : currentDoc?.fichaRuc,
        vigenciaPoder: slot === 'vigenciaPoder' ? newItem : currentDoc?.vigenciaPoder,
        dniRepresentante: slot === 'dniRepresentante' ? newItem : currentDoc?.dniRepresentante,
      };

      submitVerificationDocument(updatedDoc);
      notificar(`"${file.name}" adjuntado correctamente.`);
    } catch {
      notificar(tr("No se pudo adjuntar el documento"));
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleEnviarSolicitud = async () => {
    if (!fichaRucDoc || !vigenciaDoc || !dniRepDoc) {
      notificar(tr("Debes subir los 3 documentos: Ficha RUC, Vigencia de Poder y DNI del Representante Legal"));
      return;
    }

    const finalDoc: VerificacionDoc = {
      ...(currentDoc || fichaRucDoc),
      fichaRuc: fichaRucDoc,
      vigenciaPoder: vigenciaDoc,
      dniRepresentante: dniRepDoc,
      codigoVerificacionSunarp: codigoSunarp.trim() || undefined,
      comentario: empresaComentario.trim() || undefined,
    };

    setEnviandoSolicitud(true);
    try {
      await submitEmpresaVerificationRequest(finalDoc, empresaComentario);
      setShowResubmitForm(false);
      notificar(
        solicitudEnviada
          ? 'Documentos actualizados y reenviados al Administrador de ENAPU S.A. para aprobación.'
          : 'Solicitud enviada al Administrador de ENAPU S.A. para su aprobación.'
      );
    } finally {
      setEnviandoSolicitud(false);
    }
  };

  const openUpdateForm = () => {
    setCodigoSunarp(currentDoc?.codigoVerificacionSunarp || '');
    setEmpresaComentario(currentDoc?.comentario || '');
    setShowResubmitForm(true);
  };

  const verifEstado = isAccountActivated ? 'Aprobada' : user?.verificacion_estado || 'Sin enviar';
  const solicitudEnviada =
    isAccountActivated ||
    verifEstado === 'Rechazada' ||
    (verifEstado !== 'Sin enviar' && Boolean(currentDoc));
  const mostrarFormulario = !solicitudEnviada || showResubmitForm;

  const isApproved = isAccountActivated || verifEstado === 'Aprobada';
  const isRejected = !isApproved && verifEstado === 'Rechazada';
  const isReviewed = isApproved || isRejected || verifEstado === 'Revisado';

  const empSteps = [
    {
      num: 1,
      label: 'Enviado',
      detail: user?.verificacion_fecha ? `Enviado el ${user.verificacion_fecha}` : 'Documentos enviados',
      state: 'done' as const,
    },
    {
      num: 2,
      label: 'Revisado',
      detail: isReviewed
        ? user?.verificacion_revision_fecha
          ? `Revisado el ${user.verificacion_revision_fecha}`
          : 'Revisado por Administrador'
        : 'Pendiente de revisión',
      state: isReviewed ? ('done' as const) : ('active' as const),
    },
    {
      num: 3,
      label: isApproved ? 'Activado' : isRejected ? 'Rechazado' : 'Evaluación',
      detail: isApproved
        ? user?.verificacion_respuesta_fecha
          ? `Aprobado el ${user.verificacion_respuesta_fecha}`
          : 'Aprobado por Administrador'
        : isRejected
          ? user?.verificacion_motivo || 'Rechazado por Administrador'
          : 'En evaluación del Administrador',
      state: isApproved
        ? ('done' as const)
        : isRejected
          ? ('rejected' as const)
          : isReviewed
            ? ('active' as const)
            : ('pending' as const),
    },
    {
      num: 4,
      label: 'Empresa Aprobada',
      detail: isApproved
        ? 'Cuenta activa en ENAPU S.A.'
        : isRejected
          ? 'Requiere nueva solicitud'
          : 'Esperando aprobación',
      state: isApproved ? ('done' as const) : isRejected ? ('rejected' as const) : ('pending' as const),
    },
  ];

  const stepColors = {
    done: { bg: '#ecfdf5', border: '#059669', text: '#047857', badgeBg: '#059669' },
    active: { bg: '#eff6ff', border: '#0c66e4', text: '#0c66e4', badgeBg: '#0c66e4' },
    rejected: { bg: '#fef2f2', border: '#dc2626', text: '#dc2626', badgeBg: '#dc2626' },
    pending: { bg: '#f8fafc', border: '#cbd5e1', text: '#64748b', badgeBg: '#94a3b8' },
  };

  const docsSummaryList: { key?: DocSlotKey; label: string; item?: VerificacionDocItem }[] =
    fichaRucDoc || vigenciaDoc || dniRepDoc
      ? [
          { key: 'fichaRuc', label: 'Ficha RUC (SUNAT)', item: fichaRucDoc },
          { key: 'vigenciaPoder', label: 'Vigencia de Poder (SUNARP)', item: vigenciaDoc },
          { key: 'dniRepresentante', label: 'DNI del Representante Legal', item: dniRepDoc },
        ]
      : currentDoc
        ? [{ label: 'Documento Oficial', item: currentDoc }]
        : [];

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Validación de Empresa', 'Company Verification')}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="pm-container">
          {mostrarFormulario ? (
            <div className="pm-card">
              <div className="pm-card-header" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <IonIcon icon={documentTextOutline} />
                  <span>{tr("Validación de Titularidad — Solicitud al Administrador")}</span>
                </div>
                {showResubmitForm && (
                  <button
                    type="button"
                    className="pm-btn-secondary"
                    style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                    onClick={() => setShowResubmitForm(false)}
                  >
                    {tr("Volver al estado")} </button>
                )}
              </div>

              {isRejected && (
                <div
                  style={{
                    margin: '12px 16px 0',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                  }}
                >
                  <IonIcon icon={alertCircleOutline} style={{ color: '#dc2626', fontSize: '20px', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#dc2626' }}>
                      {tr("Observación previa del Administrador")} </div>
                    <div style={{ fontSize: '0.82rem', color: '#991b1b', marginTop: '2px' }}>
                      {user?.verificacion_motivo || 'Corrige y actualiza tus documentos para volver a enviar la solicitud.'}
                    </div>
                  </div>
                </div>
              )}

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

                {DOC_SLOTS.map((slot) => {
                  const uploaded =
                    slot.key === 'fichaRuc'
                      ? fichaRucDoc
                      : slot.key === 'vigenciaPoder'
                        ? vigenciaDoc
                        : dniRepDoc;
                  const inputId = `emp-doc-${slot.key}`;
                  const isBusy = uploadingSlot === slot.key;

                  return (
                    <div
                      key={slot.key}
                      className="pm-item"
                      style={{ alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}
                    >
                      <input
                        type="file"
                        id={inputId}
                        accept={slot.accept}
                        onChange={(e) => handleSlotUpload(slot.key, e)}
                        disabled={Boolean(uploadingSlot)}
                        style={{ display: 'none' }}
                      />

                      <div style={{ flex: 1, minWidth: '220px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {uploaded && (
                            <IonIcon icon={checkmarkCircleOutline} style={{ color: '#059669', fontSize: '18px' }} />
                          )}
                          <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a' }}>
                            {slot.title}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                          {uploaded
                            ? `${uploaded.nombreArchivo} • Subido el ${uploaded.fechaSubida}`
                            : slot.desc}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {uploaded && (
                          <button
                            type="button"
                            onClick={() => openItemPreview(uploaded, slot.title, slot.key)}
                            title={tr("Ver documento")}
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
                          htmlFor={inputId}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: uploaded ? '#eff6ff' : '#0c66e4',
                            color: uploaded ? '#0c66e4' : '#ffffff',
                            border: uploaded ? '1px solid #bfdbfe' : 'none',
                            padding: '7px 13px',
                            borderRadius: '8px',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {isBusy ? (
                            <IonSpinner
                              name="crescent"
                              style={{
                                width: '16px',
                                height: '16px',
                                color: uploaded ? '#0c66e4' : '#ffffff',
                              }}
                            />
                          ) : (
                            <IonIcon icon={cloudUploadOutline} />
                          )}
                          <span>{isBusy ? 'Subiendo...' : uploaded ? 'Cambiar' : 'Subir'}</span>
                        </label>
                      </div>
                    </div>
                  );
                })}

                <div className="pm-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                  <label className="pm-label" style={{ width: 'auto' }}>
                    N° Partida Registral y Código Verificación SUNARP (opcional)
                  </label>
                  <input
                    type="text"
                    value={codigoSunarp}
                    onChange={(e) => setCodigoSunarp(e.target.value)}
                    placeholder="Ej: Partida 11023456 • Cód. Verif. SUNARP 89412"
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

                <div className="pm-item" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '6px' }}>
                  <label className="pm-label" style={{ width: 'auto' }}>
                    {tr("Nota para el Administrador (opcional)")} </label>
                  <input
                    type="text"
                    value={empresaComentario}
                    onChange={(e) => setEmpresaComentario(e.target.value)}
                    placeholder="Ej: Solicito activación para operar en el Terminal de Ilo"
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

                {solicitudEnviada && (
                  <div className="pm-item" style={{ borderBottom: 'none', paddingBottom: '2px' }}>
                    <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      {tr("Al actualizar y reenviar, tu solicitud volverá al Administrador para una nueva aprobación.")} </span>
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
                    onClick={handleEnviarSolicitud}
                    disabled={Boolean(uploadingSlot) || enviandoSolicitud}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      padding: '9px 16px',
                    }}
                  >
                    {enviandoSolicitud ? (
                      <IonSpinner name="crescent" style={{ width: '16px', height: '16px', color: '#ffffff' }} />
                    ) : (
                      <IonIcon icon={sendOutline} />
                    )}
                    <span>
                      {enviandoSolicitud
                        ? 'Enviando solicitud...'
                        : solicitudEnviada
                          ? 'Actualizar y Reenviar al Administrador'
                          : 'Enviar Solicitud al Administrador'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {isRejected && (
                <div
                  className="pm-card"
                  style={{
                    border: '1px solid #fecaca',
                    background: '#fef2f2',
                  }}
                >
                  <div
                    style={{
                      padding: '16px 18px',
                      display: 'flex',
                      alignItems: 'flex-start',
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
                          background: '#ffffff',
                          border: '1px solid #fecaca',
                          color: '#dc2626',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '20px',
                          flexShrink: 0,
                        }}
                      >
                        <IonIcon icon={alertCircleOutline} />
                      </div>
                      <div>
                        <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#dc2626' }}>
                          {tr("Solicitud de Validación Rechazada")} {user?.verificacion_respuesta_fecha ? ` (${user.verificacion_respuesta_fecha})` : ''}
                        </div>
                        <div style={{ fontSize: '0.84rem', color: '#991b1b', marginTop: '4px', lineHeight: 1.45 }}>
                          <strong>{tr("Motivo del Administrador:")}</strong>{' '}
                          {user?.verificacion_motivo ||
                            'Documentación con observaciones. Revisa los archivos adjuntos y vuelve a enviar tu solicitud.'}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="pm-btn-primary"
                      onClick={openUpdateForm}
                    >
                      {tr("Corregir y Reenviar")} </button>
                  </div>
                </div>
              )}

              {isApproved && user?.verificacion_motivo && (
                <div
                  className="pm-card"
                  style={{
                    border: '1px solid #bfdbfe',
                    background: '#eff6ff',
                  }}
                >
                  <div style={{ padding: '12px 16px', fontSize: '0.84rem', color: '#0f172a' }}>
                    <strong style={{ color: '#0c66e4' }}>{tr("Nota del Administrador:")}</strong>{' '}
                    {user.verificacion_motivo}
                  </div>
                </div>
              )}

              <div className="pm-card">
                <div className="pm-card-header">
                  <IonIcon icon={shieldCheckmarkOutline} />
                  <span>{tr("Estado y Aprobación de la Empresa")}</span>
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
                      {user?.empresa_nombre || user?.razon_social || user?.nombres_apellidos}
                      {user?.ruc ? ` • RUC ${user.ruc}` : ''}
                    </div>
                  </div>

                  {currentDoc?.codigoVerificacionSunarp && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Partida y SUNARP")}</div>
                      <div className="pm-value">{currentDoc.codigoVerificacionSunarp}</div>
                    </div>
                  )}
                </div>

                <div style={{ borderTop: '1px solid #e2e8f0' }}>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: '10px',
                      padding: '14px 16px',
                      background: '#ffffff',
                    }}
                  >
                    {empSteps.map((step) => {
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
                            <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: '3px', lineHeight: 1.3 }}>
                              {step.detail}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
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
                    {isRejected
                      ? 'Corrige los documentos observados y vuelve a enviarlos para revisión.'
                      : 'Si te equivocaste en algún archivo, puedes actualizarlo y volver a enviarlo al Administrador para aprobación.'}
                  </span>
                  <button
                    type="button"
                    className="pm-btn-primary"
                    onClick={openUpdateForm}
                  >
                    {isRejected ? tr("Corregir y Reenviar") : 'Actualizar y Reenviar'}
                  </button>
                </div>
              </div>

              {docsSummaryList.length > 0 && (
                <div className="pm-card">
                  <div className="pm-card-header">
                    <IonIcon icon={documentTextOutline} />
                    <span>{tr("Documentación Enviada")}</span>
                  </div>

                  <div className="pm-list">
                    {docsSummaryList.map((entry, idx) =>
                      entry.item ? (
                        <div key={idx} className="pm-item">
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                              {entry.label}: {entry.item.nombreArchivo}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>
                              {tr("Subido el")} {entry.item.fechaSubida}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => openItemPreview(entry.item, entry.label, entry.key)}
                            style={{
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              color: '#0c66e4',
                              padding: '6px 12px',
                              borderRadius: '6px',
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              cursor: 'pointer',
                            }}
                          >
                            {tr("Ver Documento")} </button>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* MODAL: VISTA EXTENDIDA DEL DOCUMENTO */}
        <IonModal
          isOpen={previewModal.open}
          onDidDismiss={() => setPreviewModal((prev) => ({ ...prev, open: false }))}
          className="pm-modal-wrapper"
        >
          <div className="pm-modal-box" style={{ maxWidth: '820px', width: '94vw' }}>
            <div className="pm-modal-header">
              <h2 className="pm-modal-title">{previewModal.title || previewModal.filename}</h2>
              <button
                type="button"
                className="pm-modal-close-btn"
                onClick={() => setPreviewModal((prev) => ({ ...prev, open: false }))}
                title={tr("Cerrar")}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>
            <div className="pm-modal-body" style={{ padding: '16px' }}>
              {previewModal.src &&
                (previewModal.isPdf ? (
                  <PdfViewer src={previewModal.src} maxHeight="68vh" />
                ) : (
                  <img
                    src={previewModal.src}
                    alt={previewModal.filename}
                    style={{
                      display: 'block',
                      maxWidth: '100%',
                      maxHeight: '68vh',
                      margin: '0 auto',
                      borderRadius: '8px',
                      objectFit: 'contain',
                    }}
                  />
                ))}
            </div>
            <div className="pm-modal-footer">
              {previewModal.src && (
                <a
                  href={previewModal.src}
                  download={previewModal.filename}
                  className="pm-btn-primary"
                  style={{ textDecoration: 'none' }}
                >
                  {tr("Descargar")} </a>
              )}
              <button
                type="button"
                className="pm-btn-secondary"
                onClick={() => setPreviewModal((prev) => ({ ...prev, open: false }))}
              >
                {tr("Cerrar")} </button>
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

export default ValidacionEmpresa;
