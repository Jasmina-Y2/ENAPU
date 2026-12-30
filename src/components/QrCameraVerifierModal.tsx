import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { IonIcon, IonModal, IonSpinner } from '@ionic/react';
import {
  alertCircleOutline,
  boatOutline,
  businessOutline,
  closeCircleOutline,
  closeOutline,
  flashOutline,
  personOutline,
  qrCodeOutline,
  refreshOutline,
  scanOutline,
  shieldCheckmarkOutline,
  timeOutline,
  warningOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import {
  formatFechaSancionPeru,
  QrSecurityCheckResult,
  SeguridadSancionItem,
  verificarQrContraSeguridad,
} from '../utils/qrSecurityCheck';
import { SeguridadVisita } from '../utils/visitPassCard';

export interface VisitQrVerificationResult {
  qrValido: boolean;
  posibleFalsificacion: boolean;
  estadoVerificacion: string;
  motivoInvalidez: string | null;
  horaIngresoRegistrada?: string | null;
  visita: SeguridadVisita | null;
  datosQrLeidos: {
    codigo_visita: string;
    documento: string;
    pase: string;
    token: string;
    nombre: string;
  };
  bloqueado: boolean;
  sancion: SeguridadSancionItem | null;
  sancionesActivas: SeguridadSancionItem[];
  fecha_marcada: string | null;
}

interface QrQuickSample {
  label: string;
  payload: string;
  tone?: 'danger' | 'primary' | 'amber';
}

interface QrCameraVerifierModalProps {
  isOpen: boolean;
  onDidDismiss: () => void;
  title?: string;
  mode?: 'general' | 'visita';
  escaneadoPor?: string;
  localSanciones?: SeguridadSancionItem[];
  quickSamples?: QrQuickSample[];
  onOpenSanciones?: (sancion: SeguridadSancionItem) => void;
  onReportForgery?: (visitRes: VisitQrVerificationResult) => void;
  onPassValidated?: (visita: SeguridadVisita) => void;
}

const QrCameraVerifierModal: React.FC<QrCameraVerifierModalProps> = ({
  isOpen,
  onDidDismiss,
  title = 'Verificar QR y Sanciones',
  mode = 'general',
  escaneadoPor = '',
  localSanciones = [],
  quickSamples = [],
  onOpenSanciones,
  onReportForgery,
  onPassValidated,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasTorch, setHasTorch] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<QrSecurityCheckResult | null>(null);
  const [visitResult, setVisitResult] = useState<VisitQrVerificationResult | null>(null);

  const stopCamera = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setTorchOn(false);
  };

  const scanFrame = () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      animFrameRef.current = requestAnimationFrame(scanFrame);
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
        inversionAttempts: 'attemptBoth',
      });
      if (code && code.data && code.data.trim()) {
        void handleDecoded(code.data.trim());
        return;
      }
    }

    animFrameRef.current = requestAnimationFrame(scanFrame);
  };

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    stopCamera();
    setCameraError(null);
    setFacingMode(mode);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Tu navegador no permite usar la cámara en vivo.');
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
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
        const caps: any = track?.getCapabilities ? track.getCapabilities() : {};
        setHasTorch(Boolean(caps?.torch));

        scanFrame();
      }
    } catch (err: any) {
      setCameraActive(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraError('Permiso de cámara denegado. Concede acceso y pulsa Reintentar.');
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setCameraError('No se detectó ninguna cámara disponible.');
      } else {
        setCameraError(`No se pudo iniciar la cámara: ${err?.message || 'Error desconocido'}`);
      }
    }
  };

  const handleToggleTorch = async () => {
    if (!streamRef.current || !hasTorch) return;
    try {
      const track = streamRef.current.getVideoTracks()[0];
      const next = !torchOn;
      await (track as any).applyConstraints({ advanced: [{ torch: next }] });
      setTorchOn(next);
    } catch {
      // No soportado por el dispositivo
    }
  };

  const handleDecoded = async (rawText: string) => {
    stopCamera();
    try {
      if (navigator.vibrate) navigator.vibrate(180);
    } catch {}

    setChecking(true);
    if (mode === 'visita') {
      try {
        const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/visitas/verificar-qr`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ raw: rawText, escaneado_por: escaneadoPor || '' }),
        });
        const json = await resp.json().catch(() => null);
        if (resp.ok && json?.success && json.data) {
          const verifiedData = json.data as VisitQrVerificationResult;
          setVisitResult(verifiedData);
          if (verifiedData.qrValido && verifiedData.visita) {
            onPassValidated?.(verifiedData.visita);
          }
          setChecking(false);
          return;
        }
      } catch {
        // Sin conexión con el servidor
      }
      setVisitResult({
        qrValido: false,
        posibleFalsificacion: false,
        estadoVerificacion: 'SIN_CONEXION',
        motivoInvalidez:
          'No se pudo contactar al servidor ENAPU para validar la firma digital del pase. Verifica tu conexión a internet.',
        visita: null,
        datosQrLeidos: {
          codigo_visita: rawText.slice(0, 48),
          documento: '',
          pase: '',
          token: '',
          nombre: '',
        },
        bloqueado: false,
        sancion: null,
        sancionesActivas: [],
        fecha_marcada: null,
      });
      setChecking(false);
      return;
    }

    const verified = await verificarQrContraSeguridad(rawText, {
      localSanciones,
    });
    setResult(verified);
    setChecking(false);
  };

  const handleRescan = () => {
    setResult(null);
    setVisitResult(null);
    setChecking(false);
    setTimeout(() => {
      void startCamera(facingMode);
    }, 150);
  };

  useEffect(() => {
    if (isOpen) {
      setResult(null);
      setVisitResult(null);
      setChecking(false);
      const t = setTimeout(() => {
        void startCamera('environment');
      }, 220);
      return () => {
        clearTimeout(t);
        stopCamera();
      };
    } else {
      stopCamera();
    }
  }, [isOpen]);

  const entityTitle =
    result?.naveInfo?.nombre_nave ||
    result?.visitaInfo?.nombres_apellidos ||
    result?.clienteInfo?.razon_social ||
    result?.parsed.naveNombre ||
    result?.parsed.nombre ||
    result?.parsed.empresa ||
    result?.sancionesActivas[0]?.nombre_sujeto ||
    result?.parsed.matricula ||
    result?.parsed.documento ||
    result?.parsed.raw ||
    'Entidad detectada';

  const entityCode =
    result?.naveInfo?.matricula ||
    result?.visitaInfo?.documento_identidad ||
    result?.clienteInfo?.ruc ||
    result?.parsed.matricula ||
    result?.parsed.documento ||
    result?.parsed.codigoVisita ||
    '';

  const entityCompany =
    result?.naveInfo?.cliente_nombre ||
    result?.visitaInfo?.empresa_procedencia ||
    result?.clienteInfo?.razon_social ||
    result?.parsed.empresa ||
    result?.sancionesActivas[0]?.empresa_relacionada ||
    '';

  const isScanningView = !result && !visitResult && !checking;

  return (
    <IonModal
      isOpen={isOpen}
      onDidDismiss={() => {
        stopCamera();
        onDidDismiss();
      }}
      className={isScanningView ? 'qr-fullscreen-modal' : 'pm-term-sheet-modal'}
    >
      {isScanningView ? (
        <div className="qr-fs-container">
          <video ref={videoRef} className="qr-fs-video" playsInline muted autoPlay />
          <div className="qr-fs-overlay">
            <div className="qr-fs-topbar">
              <button
                type="button"
                className="qr-fs-icon-btn close"
                onClick={() => {
                  stopCamera();
                  onDidDismiss();
                }}
                title="Cerrar cámara"
              >
                <IonIcon icon={closeOutline} />
              </button>

              <div className="qr-fs-title-box">
                <h3 className="qr-fs-title">{title}</h3>
              </div>

              <div className="qr-fs-actions-top">
                {hasTorch && (
                  <button
                    type="button"
                    className={`qr-fs-icon-btn ${torchOn ? 'active' : ''}`}
                    onClick={() => void handleToggleTorch()}
                    title="Linterna"
                  >
                    <IonIcon icon={flashOutline} />
                  </button>
                )}
                <button
                  type="button"
                  className="qr-fs-icon-btn"
                  onClick={() => void startCamera(facingMode === 'environment' ? 'user' : 'environment')}
                  title="Cambiar cámara"
                >
                  <IonIcon icon={refreshOutline} />
                </button>
              </div>
            </div>

            <div className="qr-fs-target-wrap">
              <div className="qr-fs-target-box">
                <div className="qr-corner top-left" />
                <div className="qr-corner top-right" />
                <div className="qr-corner bottom-left" />
                <div className="qr-corner bottom-right" />
                <div className="qr-fs-laser-line" />
              </div>

              {!cameraActive && (
                <div
                  style={{
                    marginTop: '18px',
                    background: 'rgba(15, 23, 42, 0.85)',
                    color: '#f8fafc',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    fontSize: '0.84rem',
                    textAlign: 'center',
                    maxWidth: '300px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    alignItems: 'center',
                  }}
                >
                  <span>{cameraError || 'Activando cámara...'}</span>
                  {cameraError && (
                    <button
                      type="button"
                      onClick={() => void startCamera(facingMode)}
                      style={{
                        background: 'var(--enapu-primary, #0c66e4)',
                        color: '#ffffff',
                        border: 'none',
                        padding: '7px 14px',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Reintentar
                    </button>
                  )}
                </div>
              )}
            </div>

            {quickSamples.length > 0 && (
              <div className="qr-fs-bottombar">
                <div className="qr-fs-pills-row">
                  {quickSamples.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="qr-fs-sim-pill"
                      style={
                        sample.tone === 'danger'
                          ? { borderColor: '#f87171', background: 'rgba(220, 38, 38, 0.25)', color: '#fee2e2' }
                          : sample.tone === 'amber'
                            ? { borderColor: '#fbbf24', background: 'rgba(217, 119, 6, 0.25)', color: '#fef3c7' }
                            : undefined
                      }
                      onClick={() => void handleDecoded(sample.payload)}
                    >
                      <span>{sample.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : checking ? (
        <div
          style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            background: '#ffffff',
            padding: '28px',
          }}
        >
          <IonSpinner name="crescent" color="primary" />
          <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a' }}>
            Consultando historial y sanciones en Control de Acceso...
          </div>
        </div>
      ) : result ? (
        <div
          style={{
            height: '100%',
            overflowY: 'auto',
            background: '#ffffff',
            padding: 'calc(18px + var(--ion-safe-area-top, 0px)) 20px calc(20px + var(--ion-safe-area-bottom, 0px))',
            boxSizing: 'border-box',
          }}
        >
          {/* Header Postman */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '12px',
              marginBottom: '14px',
              borderBottom: '1px solid #e2e8f0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  background: 'var(--enapu-primary-soft, #eff6ff)',
                  border: '1px solid var(--enapu-primary-border, #bfdbfe)',
                  color: 'var(--enapu-primary, #0c66e4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '19px',
                }}
              >
                <IonIcon icon={qrCodeOutline} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                  Resultado de Control QR
                </h3>
                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  Verificación automática de acceso y sanciones
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onDidDismiss();
              }}
              style={{
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#475569',
                borderRadius: '6px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={closeOutline} style={{ fontSize: '19px' }} />
            </button>
          </div>

          {/* Semáforo de Estado */}
          {result.status === 'bloqueado' ? (
            <div
              style={{
                border: '1.5px solid #fca5a5',
                borderLeft: '5px solid #dc2626',
                background: '#fef2f2',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b91c1c', fontWeight: 800, fontSize: '0.94rem' }}>
                  <IonIcon icon={closeCircleOutline} style={{ fontSize: '20px' }} />
                  <span>INGRESO INHABILITADO · CON SANCIÓN ACTIVA</span>
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#dc2626' }}>
                  {result.sancionesActivas.length} {result.sancionesActivas.length === 1 ? 'sanción activa' : 'sanciones activas'}
                </span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#7f1d1d', lineHeight: 1.45 }}>
                Esta entidad fue marcada el <strong>{result.fechaMarcada}</strong> en el registro de seguridad portuaria.
              </p>
            </div>
          ) : result.status === 'advertencia' ? (
            <div
              style={{
                border: '1.5px solid #fcd34d',
                borderLeft: '5px solid #d97706',
                background: '#fffbeb',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b45309', fontWeight: 800, fontSize: '0.94rem' }}>
                <IonIcon icon={warningOutline} style={{ fontSize: '20px' }} />
                <span>OBSERVACIÓN DE SEGURIDAD · SANCIÓN ACTIVA</span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#78350f' }}>
                Registra incidencia activa desde <strong>{result.fechaMarcada}</strong>. Revisar condiciones antes de autorizar.
              </p>
            </div>
          ) : (
            <div
              style={{
                border: '1px solid #a7f3d0',
                borderLeft: '5px solid #059669',
                background: '#ecfdf5',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#047857', fontWeight: 800, fontSize: '0.94rem' }}>
                <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '20px' }} />
                <span>HABILITADO · SIN SANCIONES ACTIVAS</span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#065f46' }}>
                No se encontraron restricciones vigentes para este código QR.
              </p>
            </div>
          )}

          {/* Datos Identificados del QR */}
          <div
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '12px 14px',
              marginBottom: '14px',
              background: '#f8fafc',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '6px',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--enapu-primary, #0c66e4)',
                  fontSize: '18px',
                  flexShrink: 0,
                }}
              >
                <IonIcon
                  icon={
                    result.parsed.tipoDetectado === 'nave'
                      ? boatOutline
                      : result.parsed.tipoDetectado === 'empresa'
                        ? businessOutline
                        : personOutline
                  }
                />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>{entityTitle}</div>
                <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                  {entityCode ? `Identificador: ${entityCode}` : 'Código leído'}
                  {entityCompany && entityCompany !== entityTitle ? ` · ${entityCompany}` : ''}
                </div>
              </div>
            </div>

            {result.visitaInfo && (
              <div style={{ fontSize: '0.78rem', color: '#334155', paddingTop: '8px', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span><strong>Pase de Visita:</strong> {result.visitaInfo.codigo_visita} · Pase #{result.visitaInfo.numero_pase || 'S/N'}</span>
                <span><strong>Puerta:</strong> {result.visitaInfo.puerta_acceso} · <strong>Área:</strong> {result.visitaInfo.area_visitada}</span>
              </div>
            )}

            {result.naveInfo && (
              <div style={{ fontSize: '0.78rem', color: '#334155', paddingTop: '8px', borderTop: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span><strong>Tipo:</strong> {result.naveInfo.tipo_nave} · <strong>Bandera:</strong> {result.naveInfo.bandera}</span>
                <span><strong>Validación Nave:</strong> {result.naveInfo.estado_validacion || 'Validada'}</span>
              </div>
            )}
          </div>

          {/* Listado Detallado de Sanciones Activas */}
          {result.sancionesActivas.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#991b1b', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.03em' }}>
                Detalle de Sanciones Vigentes
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {result.sancionesActivas.map((san, idx) => (
                  <div
                    key={san.id_sancion || idx}
                    style={{
                      border: '1px solid #fecaca',
                      borderLeft: `4px solid ${san.es_no_grata || san.inhabilitado_ingreso ? '#dc2626' : '#d97706'}`,
                      borderRadius: '8px',
                      padding: '12px 14px',
                      background: '#ffffff',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '0.88rem', color: '#0f172a' }}>{san.nombre_sujeto}</strong>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#dc2626' }}>
                        {san.gravedad}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#334155', marginBottom: '8px', background: '#f8fafc', padding: '8px 10px', borderRadius: '6px' }}>
                      {san.motivo}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '6px', fontSize: '0.75rem', color: '#475569' }}>
                      <span><strong>Norma:</strong> {san.articulo_manual}</span>
                      <span><strong>Medida:</strong> {san.medida_aplicada}</span>
                      <span><strong>Fecha:</strong> {formatFechaSancionPeru(san.fecha_registro)}</span>
                      {san.terminal_nombre && <span><strong>Terminal:</strong> {san.terminal_nombre}</span>}
                      {san.denuncia_pnp && <span><strong>Denuncia:</strong> {san.denuncia_pnp}</span>}
                    </div>
                    {onOpenSanciones && (
                      <div style={{ marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => {
                            stopCamera();
                            onOpenSanciones(san);
                          }}
                          style={{
                            border: '1px solid #fca5a5',
                            background: '#fef2f2',
                            color: '#b91c1c',
                            borderRadius: '6px',
                            padding: '5px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <IonIcon icon={alertCircleOutline} />
                          <span>Gestionar Sanción</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Historial de Sanciones Levantadas */}
          {result.sancionesHistorial.length > 0 && (
            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <IonIcon icon={timeOutline} />
                <span>Historial Anterior ({result.sancionesHistorial.length})</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {result.sancionesHistorial.map((san, idx) => (
                  <div
                    key={san.id_sancion || idx}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      padding: '8px 12px',
                      fontSize: '0.76rem',
                      color: '#475569',
                      background: '#f8fafc',
                    }}
                  >
                    <strong>{san.estado}</strong> · {san.articulo_manual} · {san.motivo}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Acciones */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '12px', borderTop: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleRescan}
              style={{
                border: '1px solid var(--enapu-primary, #0c66e4)',
                background: 'var(--enapu-primary, #0c66e4)',
                color: '#ffffff',
                borderRadius: '6px',
                padding: '8px 14px',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <IonIcon icon={scanOutline} />
              <span>Escanear Otro QR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onDidDismiss();
              }}
              style={{
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                color: '#475569',
                borderRadius: '6px',
                padding: '8px 16px',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cerrar
            </button>
          </div>
        </div>
      ) : visitResult ? (
        <div
          style={{
            height: '100%',
            overflowY: 'auto',
            background: '#ffffff',
            padding: 'calc(18px + var(--ion-safe-area-top, 0px)) 20px calc(20px + var(--ion-safe-area-bottom, 0px))',
            boxSizing: 'border-box',
          }}
        >
          {/* Header Postman Validación Pase de Visita */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '12px',
              marginBottom: '14px',
              borderBottom: '1px solid #e2e8f0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  background: visitResult.qrValido
                    ? '#ecfdf5'
                    : visitResult.estadoVerificacion === 'PASE_USADO_O_CERRADO'
                      ? '#fffbeb'
                      : '#fef2f2',
                  border: `1px solid ${
                    visitResult.qrValido
                      ? '#a7f3d0'
                      : visitResult.estadoVerificacion === 'PASE_USADO_O_CERRADO'
                        ? '#fcd34d'
                        : '#fecaca'
                  }`,
                  color: visitResult.qrValido
                    ? '#059669'
                    : visitResult.estadoVerificacion === 'PASE_USADO_O_CERRADO'
                      ? '#d97706'
                      : '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '19px',
                }}
              >
                <IonIcon
                  icon={
                    visitResult.qrValido
                      ? shieldCheckmarkOutline
                      : visitResult.estadoVerificacion === 'PASE_USADO_O_CERRADO'
                        ? timeOutline
                        : closeCircleOutline
                  }
                />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#0f172a' }}>
                  Validación de Pase QR
                </h3>
                <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                  Verificación criptográfica contra registros de garita ENAPU
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onDidDismiss();
              }}
              style={{
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#475569',
                borderRadius: '6px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={closeOutline} style={{ fontSize: '19px' }} />
            </button>
          </div>

          {visitResult.qrValido ? (
            <div
              style={{
                border:
                  visitResult.estadoVerificacion === 'OBSERVADO_PERO_VALIDO'
                    ? '1.5px solid #fcd34d'
                    : '1.5px solid #a7f3d0',
                borderLeft: `5px solid ${visitResult.estadoVerificacion === 'OBSERVADO_PERO_VALIDO' ? '#d97706' : '#059669'}`,
                background:
                  visitResult.estadoVerificacion === 'OBSERVADO_PERO_VALIDO' ? '#fffbeb' : '#ecfdf5',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color:
                    visitResult.estadoVerificacion === 'OBSERVADO_PERO_VALIDO' ? '#b45309' : '#047857',
                  fontWeight: 800,
                  fontSize: '0.95rem',
                }}
              >
                <IonIcon
                  icon={
                    visitResult.estadoVerificacion === 'OBSERVADO_PERO_VALIDO'
                      ? warningOutline
                      : shieldCheckmarkOutline
                  }
                  style={{ fontSize: '20px' }}
                />
                <span>
                  {visitResult.estadoVerificacion === 'OBSERVADO_PERO_VALIDO'
                    ? 'PASE QR AUTÉNTICO · INGRESO BAJO OBSERVACIÓN'
                    : 'PASE QR VÁLIDO · INGRESO REGISTRADO'}
                </span>
              </div>
              <p
                style={{
                  margin: '5px 0 0',
                  fontSize: '0.8rem',
                  color:
                    visitResult.estadoVerificacion === 'OBSERVADO_PERO_VALIDO' ? '#78350f' : '#065f46',
                }}
              >
                Hora de ingreso registrada:{' '}
                <strong>
                  {visitResult.horaIngresoRegistrada ||
                    formatFechaSancionPeru(visitResult.visita?.fecha_uso_qr || visitResult.visita?.fecha_ingreso)}
                </strong>
                . Este pase quedó marcado como USADO y no podrá volver a utilizarse.
              </p>
            </div>
          ) : visitResult.estadoVerificacion === 'PASE_USADO_O_CERRADO' ? (
            <div
              style={{
                border: '1.5px solid #fcd34d',
                borderLeft: '5px solid #d97706',
                background: '#fffbeb',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b45309', fontWeight: 800, fontSize: '0.95rem' }}>
                <IonIcon icon={timeOutline} style={{ fontSize: '21px' }} />
                <span>EL PASE YA HA SIDO USADO</span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#78350f', lineHeight: 1.45 }}>
                {visitResult.motivoInvalidez || 'Este pase ya registró uso anteriormente y no está habilitado para reingreso.'}
              </p>
            </div>
          ) : visitResult.estadoVerificacion === 'PASE_CANCELADO' ? (
            <div
              style={{
                border: '1.5px solid #fca5a5',
                borderLeft: '5px solid #dc2626',
                background: '#fef2f2',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b91c1c', fontWeight: 800, fontSize: '0.95rem' }}>
                <IonIcon icon={closeCircleOutline} style={{ fontSize: '21px' }} />
                <span>PASE CANCELADO · ACCESO DENEGADO</span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#7f1d1d', lineHeight: 1.45 }}>
                {visitResult.motivoInvalidez || 'Este pase fue cancelado por administración y no puede utilizarse.'}
              </p>
            </div>
          ) : (
            <div
              style={{
                border: '1.5px solid #fca5a5',
                borderLeft: '5px solid #dc2626',
                background: '#fef2f2',
                borderRadius: '8px',
                padding: '14px 16px',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#b91c1c', fontWeight: 800, fontSize: '0.95rem' }}>
                <IonIcon icon={closeCircleOutline} style={{ fontSize: '21px' }} />
                <span>
                  {visitResult.posibleFalsificacion
                    ? 'QR INVÁLIDO · POSIBLE FALSIFICACIÓN DETECTADA'
                    : 'PASE INVÁLIDO · INGRESO DENEGADO'}
                </span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#7f1d1d', lineHeight: 1.45 }}>
                {visitResult.motivoInvalidez || 'Este código QR no supera la verificación de seguridad.'}
              </p>
            </div>
          )}

          {visitResult.visita && (
            <div
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '14px',
                marginBottom: '14px',
                background: '#f8fafc',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                {visitResult.visita.foto_url ? (
                  <img
                    src={visitResult.visita.foto_url}
                    alt={visitResult.visita.nombres_apellidos}
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '8px',
                      objectFit: 'cover',
                      border: '1px solid #cbd5e1',
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '8px',
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--enapu-primary, #0c66e4)',
                      fontSize: '22px',
                      flexShrink: 0,
                    }}
                  >
                    <IonIcon icon={personOutline} />
                  </div>
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0f172a' }}>
                    {visitResult.visita.nombres_apellidos}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    Doc: {visitResult.visita.documento_identidad} &bull; {visitResult.visita.tipo_visitante}
                  </div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '6px', fontSize: '0.78rem', color: '#334155', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
                <span><strong>Pase:</strong> {visitResult.visita.numero_pase || 'S/N'} ({visitResult.visita.codigo_visita})</span>
                <span><strong>Estado:</strong> {visitResult.visita.estado_pase}</span>
                <span><strong>Puerta:</strong> {visitResult.visita.puerta_acceso}</span>
                <span><strong>Área:</strong> {visitResult.visita.area_visitada}</span>
                {(visitResult.visita.empresa_destino || visitResult.visita.empresa_procedencia) && (
                  <span><strong>Empresa:</strong> {visitResult.visita.empresa_destino || visitResult.visita.empresa_procedencia}</span>
                )}
                {visitResult.visita.flota_destino && (
                  <span><strong>Flota:</strong> {visitResult.visita.flota_destino}</span>
                )}
              </div>
            </div>
          )}

          {!visitResult.visita && (visitResult.datosQrLeidos.codigo_visita || visitResult.datosQrLeidos.nombre || visitResult.datosQrLeidos.documento) && (
            <div
              style={{
                border: '1px solid #fecaca',
                borderRadius: '8px',
                padding: '12px 14px',
                marginBottom: '14px',
                background: '#fff5f5',
                fontSize: '0.78rem',
                color: '#7f1d1d',
              }}
            >
              <div style={{ fontWeight: 800, marginBottom: '4px' }}>Contenido detectado en el QR rechazado:</div>
              <div><strong>Código:</strong> {visitResult.datosQrLeidos.codigo_visita || 'Sin código'}</div>
              {visitResult.datosQrLeidos.nombre && <div><strong>Nombre declarado:</strong> {visitResult.datosQrLeidos.nombre}</div>}
              {visitResult.datosQrLeidos.documento && <div><strong>Documento declarado:</strong> {visitResult.datosQrLeidos.documento}</div>}
              {visitResult.datosQrLeidos.pase && <div><strong>Pase declarado:</strong> {visitResult.datosQrLeidos.pase}</div>}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', paddingTop: '12px', borderTop: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
            <div>
              {visitResult.posibleFalsificacion && onReportForgery && (
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    onReportForgery(visitResult);
                  }}
                  style={{
                    border: '1px solid #dc2626',
                    background: '#dc2626',
                    color: '#ffffff',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <IonIcon icon={alertCircleOutline} />
                  <span>Registrar Sanción Art. 4.1.c (QR Falso)</span>
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleRescan}
                style={{
                  border: '1px solid var(--enapu-primary, #0c66e4)',
                  background: 'var(--enapu-primary, #0c66e4)',
                  color: '#ffffff',
                  borderRadius: '6px',
                  padding: '8px 14px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <IonIcon icon={scanOutline} />
                <span>Escanear Otro QR</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onDidDismiss();
                }}
                style={{
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#475569',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </IonModal>
  );
};

export default QrCameraVerifierModal;
