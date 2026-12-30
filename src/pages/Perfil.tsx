import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  IonToast,
  IonSpinner,
} from '@ionic/react';
import {
  personOutline,
  businessOutline,
  cameraOutline,
  keyOutline,
  lockClosedOutline,
  closeOutline,
  imageOutline,
  checkmarkOutline,
  shieldCheckmarkOutline,
  fingerPrintOutline,
  eyeOutline,
  eyeOffOutline,
  checkmarkCircleOutline,
  alertCircleOutline,
  saveOutline,
} from 'ionicons/icons';
import EmpresaProveedoraField from '../components/EmpresaProveedoraField';
import { useAuth } from '../context/AuthContext';
import { useFleet } from '../context/FleetContext';
import { useLanguage } from '../context/LanguageContext';
import { ENDPOINTS } from '../config/api';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';
import './Perfil.css';

// Avatares sugeridos para selección rápida
const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
];

// Lista de terminales portuarios de ENAPU
const SEDES_ENAPU = [
  'Terminal Portuario de Ilo',
  'Terminal Portuario de Iquitos',
  'Terminal Portuario de Yurimaguas',
  'Sede Central Callao',
  'Terminal Portuario de Salaverry',
  'Terminal Portuario de Paita',
  'Terminal Portuario de Pisco',
  'Terminal Portuario de Matarani',
  'Terminal Portuario de Chimbote',
  'Terminal Portuario de Huarmey',
  'Gerencia General ENAPU',
];

// Comprime y redimensiona imágenes grandes para que quepan sin problemas en localStorage y en el servidor
const compressImageToDataUrl = (file: File, maxSize = 360, quality = 0.82): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error al leer la imagen'));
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
};

const Perfil: React.FC = () => {
  const navigate = useNavigate();
  const { t, tr } = useLanguage();
  const {
    user,
    updateUserPhoto,
    updateUserProfile,
    activateFlotaAccountByEmpresa,
    refreshCurrentUser,
  } = useAuth();

  useEffect(() => {
    refreshCurrentUser();
  }, [user?.id_usuario]);
  const { getSolicitudesEnviadas, refreshFleetsFromDB } = useFleet();

  const isAdmin =
    user?.rol === 'ADMIN' ||
    user?.rol === 'Administrador' ||
    user?.rol === 'SuperAdmin';

  const isExternalAccount =
    user?.tipo_cuenta === 'empresa' ||
    user?.tipo_cuenta === 'persona' ||
    user?.rol === 'Empresa' ||
    user?.rol === 'Flota' ||
    user?.rol === 'Armador';

  const isEmpresa = user?.tipo_cuenta === 'empresa' || user?.rol === 'Empresa';
  const acceptedFlotaSol = !isEmpresa && isExternalAccount
    ? getSolicitudesEnviadas(user).find((s) => s.estado === 'Aceptada')
    : undefined;

  const isAccountActivated = isExternalAccount
    ? (user?.estado === 'Activo' && user?.activado_por_enapu === true) || Boolean(acceptedFlotaSol)
    : user?.estado !== 'Inactivo' && user?.estado !== 'Desactivado';

  useEffect(() => {
    if (
      user &&
      acceptedFlotaSol &&
      (user.estado !== 'Activo' || user.activado_por_enapu !== true)
    ) {
      activateFlotaAccountByEmpresa({
        username: user.nombre_usuario,
        userId: user.id_usuario,
        empresaId: acceptedFlotaSol.empresaId,
        empresaNombre: acceptedFlotaSol.empresaNombre,
        activated: true,
      });
    }
  }, [
    user?.id_usuario,
    user?.estado,
    user?.activado_por_enapu,
    acceptedFlotaSol?.id,
  ]);

  // Avatar State
  const [avatarUrl, setAvatarUrl] = useState<string>(() => user?.foto_url || '');

  useEffect(() => {
    if (user?.foto_url) {
      setAvatarUrl(user.foto_url);
    }
  }, [user?.foto_url]);

  // Modales
  const [showAvatarModal, setShowAvatarModal] = useState<boolean>(false);
  const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);

  // Lista de sedes desde el backend
  const [sedesList, setSedesList] = useState<string[]>(SEDES_ENAPU);
  const [assignedSedesNames, setAssignedSedesNames] = useState<string[]>(() => {
    if (user?.terminales_nombres && user.terminales_nombres.length > 0) {
      return user.terminales_nombres;
    }
    return user?.terminal_nombre ? [user.terminal_nombre] : [];
  });
  const [accesoSedesMode, setAccesoSedesMode] = useState<string>(
    () => user?.acceso_sedes || (isAdmin ? 'TODAS_SEDES' : 'SOLO_UNA_SEDE')
  );

  // Formulario Cambio de Clave
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [cambiandoClave, setCambiandoClave] = useState(false);
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Subida de foto a Neon S3
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  // Seguridad Biométrica / Huella Dactilar
  const [biometricActive, setBiometricActive] = useState<boolean>(true);

  // Datos editables de Flota / Conductor para Autorización y Operaciones
  const [savingFlotaProfile, setSavingFlotaProfile] = useState<boolean>(false);
  const [flotaProfileForm, setFlotaProfileForm] = useState({
    nombres_apellidos: user?.nombres_apellidos || '',
    dni: user?.dni || user?.numero_documento || '',
    licencia_conducir: user?.licencia_conducir || '',
    telefono: user?.telefono || '',
    empresa_proveedora: user?.empresa_proveedora || '',
  });

  useEffect(() => {
    if (!user) return;
    setFlotaProfileForm({
      nombres_apellidos: user.nombres_apellidos || '',
      dni: user.dni || user.numero_documento || '',
      licencia_conducir: user.licencia_conducir || '',
      telefono: user.telefono || '',
      empresa_proveedora: user.empresa_proveedora || '',
    });
  }, [
    user?.id_usuario,
    user?.nombres_apellidos,
    user?.dni,
    user?.numero_documento,
    user?.licencia_conducir,
    user?.telefono,
    user?.empresa_proveedora,
  ]);

  const handleSaveFlotaProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id_usuario) return;
    if (!flotaProfileForm.nombres_apellidos.trim() || !flotaProfileForm.dni.trim()) {
      notificar(tr('Completa tu nombre completo y número de DNI'));
      return;
    }

    setSavingFlotaProfile(true);
    try {
      const payload = {
        nombres_apellidos: flotaProfileForm.nombres_apellidos.trim(),
        dni: flotaProfileForm.dni.trim(),
        numero_documento: flotaProfileForm.dni.trim(),
        licencia_conducir: flotaProfileForm.licencia_conducir.trim(),
        telefono: flotaProfileForm.telefono.trim(),
        empresa_proveedora: flotaProfileForm.empresa_proveedora.trim(),
      };
      const res = await fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        notificar(json?.message || tr('No se pudieron guardar tus datos en el servidor'));
        return;
      }

      updateUserProfile({
        nombres_apellidos: payload.nombres_apellidos,
        dni: payload.dni,
        numero_documento: payload.dni,
        licencia_conducir: payload.licencia_conducir || undefined,
        telefono: payload.telefono || undefined,
        empresa_proveedora: payload.empresa_proveedora || undefined,
      });
      void refreshCurrentUser();
      void refreshFleetsFromDB();
      notificar(tr('Datos de conductor y flota actualizados correctamente'));
    } catch {
      notificar(tr('Error de conexión al guardar datos de flota'));
    } finally {
      setSavingFlotaProfile(false);
    }
  };

  const handleToggleBiometric = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.checked;

    if (val) {
      // Si está en navegador web, alertar que solo funciona en la app nativa de Android
      if (!Capacitor.isNativePlatform()) {
        notificar(tr("El sensor biométrico no es compatible con el navegador web (solo en app nativa Android)"));
        setBiometricActive(false);
        return;
      }

      try {
        const check = await NativeBiometric.isAvailable().catch(() => ({ isAvailable: false }));
        if (!check || !check.isAvailable) {
          notificar(tr("Este teléfono no cuenta con sensor de huella disponible"));
          setBiometricActive(false);
          return;
        }

        await NativeBiometric.verifyIdentity({
          reason: 'Confirmación de huella para SIGEP ENAPU',
          title: 'Activar acceso biométrico',
          subtitle: 'Coloca tu dedo en el sensor',
          negativeButtonText: 'Cancelar',
        });
      } catch {
        notificar(tr("Verificación de huella cancelada"));
        setBiometricActive(false);
        return;
      }
    }

    setBiometricActive(val);
    notificar(val ? 'Seguridad biométrica activada en tu teléfono' : 'Seguridad biométrica desactivada');
  };

  // Toast
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const notificar = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  useEffect(() => {
    // Sincronizar foto desde el backend PostgreSQL
    if (user?.id_usuario) {
      fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data?.foto_url) {
            setAvatarUrl(json.data.foto_url);
            updateUserPhoto(json.data.foto_url);
          }
        })
        .catch(() => {});
    }

    // Cargar sedes asignadas reales para personal interno de ENAPU
    if (!isExternalAccount && user?.id_usuario) {
      fetch(`${ENDPOINTS.MENU}/sedes/${user.id_usuario}`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data) {
            const disponibles: Array<{ id_terminal: number; nombre: string }> =
              Array.isArray(json.data.terminalesDisponibles) && json.data.terminalesDisponibles.length > 0
                ? json.data.terminalesDisponibles
                : [];
            if (disponibles.length > 0) {
              setSedesList(disponibles.map((t) => t.nombre));
            }
            const sedesIds: number[] = Array.isArray(json.data.sedesAsignadas)
              ? json.data.sedesAsignadas.map((id: unknown) => Number(id))
              : [];
            const modo = json.data.usuario?.acceso_sedes || (isAdmin ? 'TODAS_SEDES' : 'SOLO_UNA_SEDE');
            setAccesoSedesMode(modo);
            if (modo === 'TODAS_SEDES') {
              setAssignedSedesNames(disponibles.length > 0 ? disponibles.map((t) => t.nombre) : SEDES_ENAPU);
            } else if (sedesIds.length > 0 && disponibles.length > 0) {
              const matched = disponibles
                .filter((t) => sedesIds.includes(Number(t.id_terminal)))
                .map((t) => t.nombre);
              if (matched.length > 0) {
                setAssignedSedesNames(matched);
              }
            } else if (json.data.usuario?.terminal_nombre) {
              setAssignedSedesNames([json.data.usuario.terminal_nombre]);
            }
          }
        })
        .catch(() => {});
    } else if (!isExternalAccount) {
      fetch(ENDPOINTS.TERMINAL)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && Array.isArray(json.data) && json.data.length > 0) {
            const names = json.data.map((t: any) => t.nombre);
            setSedesList(names);
          }
        })
        .catch(() => {});
    }
  }, [user?.id_usuario]);

  // Guardar avatar seleccionado en base de datos
  const handleSelectAvatar = async (url: string) => {
    setAvatarUrl(url);
    updateUserPhoto(url);
    setShowAvatarModal(false);
    notificar(tr("Foto de perfil actualizada"));

    if (user?.id_usuario) {
      try {
        await fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foto_url: url }),
        });
      } catch {
        // Guardado reactivo
      }
    }
  };

  // Subir foto comprimida al servidor / base de datos
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      notificar(tr("La imagen debe ser menor a 10MB"));
      return;
    }

    setSubiendoFoto(true);
    try {
      const compressedDataUrl = await compressImageToDataUrl(file);
      setAvatarUrl(compressedDataUrl);
      updateUserPhoto(compressedDataUrl);

      if (user?.id_usuario) {
        try {
          const res = await fetch(`${ENDPOINTS.UPLOAD}/avatar/${user.id_usuario}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ base64: compressedDataUrl, filename: file.name }),
          });
          const json = await res.json();
          if (res.ok && json.success && json.url) {
            setAvatarUrl(json.url);
            updateUserPhoto(json.url);
            notificar(tr("Foto subida y guardada en base de datos"));
            setShowAvatarModal(false);
            return;
          }
        } catch {
          // Respaldo reactivo ya aplicado
        }
      }

      notificar(tr("Foto guardada en tu perfil"));
      setShowAvatarModal(false);
    } catch {
      notificar(tr("No se pudo procesar la imagen seleccionada"));
    } finally {
      setSubiendoFoto(false);
    }
  };

  // Cambiar contraseña
  const handleCambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass || !newPass || !confirmPass) {
      notificar(tr("Complete todos los campos"));
      return;
    }
    if (newPass !== confirmPass) {
      notificar(tr("Las contraseñas no coinciden"));
      return;
    }
    if (newPass.length < 6) {
      notificar(tr("Mínimo 6 caracteres"));
      return;
    }

    setCambiandoClave(true);
    try {
      if (user?.id_usuario) {
        const res = await fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}/password`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentPassword: currentPass,
            newPassword: newPass,
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          notificar(json?.message || 'No se pudo cambiar la contraseña');
          return;
        }
      }
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setShowPasswordModal(false);
      notificar(tr("Contraseña actualizada correctamente"));
    } catch {
      notificar(tr("Error al conectar con el servidor"));
    } finally {
      setCambiandoClave(false);
    }
  };

  const iniciales = user?.nombres_apellidos
    ? user.nombres_apellidos
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
    : 'EN';

  return (
    <IonPage>
      {/* Header */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Mi Perfil', 'My Profile')}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="pm-profile-wrapper">

          {/* 1. Header de Cuenta Postman */}
          <div className="pm-account-hero">
            <div className="pm-hero-left">
              <div className="pm-avatar-box">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="pm-avatar-img" />
                ) : (
                  <div className="pm-avatar-initials">{iniciales}</div>
                )}
                <button
                  type="button"
                  className="pm-avatar-camera-btn"
                  title={t('Cambiar foto', 'Change photo')}
                  onClick={() => setShowAvatarModal(true)}
                >
                  <IonIcon icon={cameraOutline} />
                </button>
              </div>

              <div className="pm-hero-meta">
                <h1 className="pm-hero-name">
                  {user?.nombres_apellidos || t('Usuario', 'User')}
                </h1>
                <div className="pm-hero-sub">
                  {user?.rol || t('Operador', 'Operator')}
                </div>
                <div className="pm-hero-email">
                  {user?.correo || '-'}
                </div>
              </div>
            </div>

            <div>
              <button
                type="button"
                className="pm-btn-outline"
                onClick={() => setShowPasswordModal(true)}
              >
                <IonIcon icon={keyOutline} />
                <span>{t('Cambiar Contraseña', 'Change Password')}</span>
              </button>
            </div>
          </div>

          {/* Alerta de Validación / Rechazo para Empresa */}
          {isEmpresa && !isAccountActivated && (
            <div
              className="pm-card"
              style={{
                border: user?.verificacion_estado === 'Rechazada' ? '1px solid #fecaca' : '1px solid #bfdbfe',
                background: user?.verificacion_estado === 'Rechazada' ? '#fef2f2' : '#ffffff',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', flex: 1, minWidth: '220px' }}>
                  <IonIcon
                    icon={user?.verificacion_estado === 'Rechazada' ? alertCircleOutline : shieldCheckmarkOutline}
                    style={{ color: user?.verificacion_estado === 'Rechazada' ? '#dc2626' : '#0c66e4', fontSize: '22px', flexShrink: 0, marginTop: '2px' }}
                  />
                  <div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: user?.verificacion_estado === 'Rechazada' ? '#dc2626' : '#0f172a' }}>
                      {user?.verificacion_estado === 'Rechazada'
                        ? tr("Validación de Empresa Rechazada")
                        : user?.verificacion_estado === 'Enviado' || user?.verificacion_estado === 'Revisado'
                          ? `Solicitud de Empresa: ${user.verificacion_estado}`
                          : 'Empresa pendiente de validación'}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: user?.verificacion_estado === 'Rechazada' ? '#991b1b' : '#475569', marginTop: '2px' }}>
                      {user?.verificacion_estado === 'Rechazada'
                        ? (
                          <>
                            <strong>{tr("Motivo:")}</strong>{' '}
                            {user?.verificacion_motivo || 'Documentación observada por el Administrador.'}
                          </>
                        )
                        : tr("Consulta o envía tus documentos oficiales en Validación de Empresa.")}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="pm-btn-primary"
                  onClick={() => navigate('/validacion-empresa')}
                >
                  {user?.verificacion_estado === 'Rechazada' ? tr("Corregir y reenviar") : tr("Ir a Validación")}
                </button>
              </div>
            </div>
          )}

          {/* 2. Tarjeta: Datos del Usuario */}
          <div className="pm-card">
            <div className="pm-card-header">
              <IonIcon icon={personOutline} />
              <span>{t('Datos del Usuario', 'User Information')}</span>
            </div>

            <div className="pm-list">
              <div className="pm-item">
                <div className="pm-label">{t('Nombre', 'Name')}</div>
                <div className="pm-value">{user?.nombres_apellidos || '-'}</div>
              </div>

              <div className="pm-item">
                <div className="pm-label">{t('Nombre de usuario', 'Username')}</div>
                <div className="pm-value">{user?.nombre_usuario || '-'}</div>
              </div>

              <div className="pm-item">
                <div className="pm-label">{t('Correo', 'Email')}</div>
                <div className="pm-value">{user?.correo || '-'}</div>
              </div>

              <div className="pm-item">
                <div className="pm-label">{t('Rol', 'Role')}</div>
                <div className="pm-value" style={{ fontWeight: 600, color: '#0c66e4' }}>
                  {user?.rol || t('Operador', 'Operator')}
                </div>
              </div>

              <div className="pm-item">
                <div className="pm-label">{t('Estado', 'Status')}</div>
                <div className="pm-value">
                  {isAccountActivated ? (
                    <span className="pm-status-text">{t('Activado', 'Active')}</span>
                  ) : (
                    <span className="pm-status-text inactive">{t('Desactivado', 'Inactive')}</span>
                  )}
                </div>
              </div>

              {isEmpresa && (
                <>
                  {user?.ruc && (
                    <div className="pm-item">
                      <div className="pm-label">RUC</div>
                      <div className="pm-value">{user.ruc}</div>
                    </div>
                  )}
                  {user?.representante_legal && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Representante Legal")}</div>
                      <div className="pm-value">{user.representante_legal}</div>
                    </div>
                  )}
                  {user?.telefono && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Teléfono Corporativo")}</div>
                      <div className="pm-value">{user.telefono}</div>
                    </div>
                  )}
                  {user?.direccion_fiscal && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Dirección Fiscal")}</div>
                      <div className="pm-value">{user.direccion_fiscal}</div>
                    </div>
                  )}
                </>
              )}

              {!isEmpresa && isExternalAccount && (
                <>
                  {(user?.dni || user?.numero_documento) && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("DNI / Documento")}</div>
                      <div className="pm-value">{user.dni || user.numero_documento}</div>
                    </div>
                  )}
                  {user?.licencia_conducir && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Licencia de Conducir")}</div>
                      <div className="pm-value">{user.licencia_conducir}</div>
                    </div>
                  )}
                  {user?.telefono && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Teléfono")}</div>
                      <div className="pm-value">{user.telefono}</div>
                    </div>
                  )}
                  {user?.empresa_proveedora && (
                    <div className="pm-item">
                      <div className="pm-label">{tr("Empresa Proveedora")}</div>
                      <div className="pm-value">{user.empresa_proveedora}</div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* 2B. Tarjeta Editable para Usuario Flota: DNI, Licencia, Teléfono y Autorización */}
          {!isEmpresa && isExternalAccount && (
            <form className="pm-card" onSubmit={handleSaveFlotaProfile}>
              <div className="pm-card-header">
                <IonIcon icon={shieldCheckmarkOutline} />
                <span>{tr("Datos de Conductor y Flota para Autorización")}</span>
              </div>

              <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                      {tr("Nombre Completo del Chofer")}
                    </label>
                    <input
                      type="text"
                      required
                      value={flotaProfileForm.nombres_apellidos}
                      onChange={(e) => setFlotaProfileForm({ ...flotaProfileForm, nombres_apellidos: e.target.value })}
                      placeholder="Nombre completo"
                      style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '9px 11px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                      {tr("DNI / Documento de Identidad")}
                    </label>
                    <input
                      type="text"
                      required
                      value={flotaProfileForm.dni}
                      onChange={(e) => setFlotaProfileForm({ ...flotaProfileForm, dni: e.target.value })}
                      placeholder="Ej. 76246738"
                      style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '9px 11px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                      {tr("Número de Licencia de Conducir")}
                    </label>
                    <input
                      type="text"
                      value={flotaProfileForm.licencia_conducir}
                      onChange={(e) => setFlotaProfileForm({ ...flotaProfileForm, licencia_conducir: e.target.value })}
                      placeholder="Ej. Q76246738"
                      style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '9px 11px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                      {tr("Teléfono de Contacto")}
                    </label>
                    <input
                      type="text"
                      value={flotaProfileForm.telefono}
                      onChange={(e) => setFlotaProfileForm({ ...flotaProfileForm, telefono: e.target.value })}
                      placeholder="Ej. 9645231854"
                      style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '9px 11px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.76rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                      {tr("Empresa Proveedora Habitual")}
                    </label>
                    <EmpresaProveedoraField
                      value={flotaProfileForm.empresa_proveedora}
                      onChange={(nextVal) => setFlotaProfileForm({ ...flotaProfileForm, empresa_proveedora: nextVal })}
                      placeholderSelect={tr("Seleccionar empresa proveedora...")}
                      placeholderInput={tr("Escribir nombre de empresa...")}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', paddingTop: '6px', borderTop: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    {tr("Empresa naviera vinculada:")}{' '}
                    <strong style={{ color: '#0f172a' }}>
                      {user?.empresa_nombre || acceptedFlotaSol?.empresaNombre || tr('Pendiente de vinculación')}
                    </strong>
                  </span>
                  <button
                    type="submit"
                    className="pm-btn-primary"
                    disabled={savingFlotaProfile}
                  >
                    <IonIcon icon={saveOutline} />
                    <span>{savingFlotaProfile ? tr('Guardando...') : tr('Guardar Datos de Flota')}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* 3. Tarjeta: Sedes Disponibles (Exclusivo para personal interno de la organización) */}
          {!isExternalAccount && (() => {
            const sedesVisibles =
              accesoSedesMode === 'TODAS_SEDES'
                ? sedesList
                : assignedSedesNames.length > 0
                  ? assignedSedesNames
                  : [user?.terminal_nombre || 'Sede Asignada'];

            return (
              <div className="pm-card">
                <div className="pm-card-header">
                  <IonIcon icon={businessOutline} />
                  <span>{t('Sedes Disponibles', 'Available Branches')}</span>
                </div>

                <div className="pm-list">
                  <div className="pm-item">
                    <div className="pm-label">{t('Acceso', 'Access')}</div>
                    <div className="pm-value" style={{ fontWeight: 600 }}>
                      {accesoSedesMode === 'TODAS_SEDES'
                        ? t('Todas las Sedes', 'All Branches')
                        : sedesVisibles.length > 1
                          ? t(`${sedesVisibles.length} Sedes Asignadas`, `${sedesVisibles.length} Assigned Branches`)
                          : t('Sede Asignada', 'Assigned Branch')}
                    </div>
                  </div>
                </div>

                <div className="pm-sedes-grid">
                  {sedesVisibles.map((sede, idx) => (
                    <div key={idx} className="pm-sede-tag">
                      <IonIcon icon={checkmarkOutline} className="pm-sede-check" />
                      <span>{sede}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* 4. Tarjeta: Activar Seguridad */}
          <div className="pm-card">
            <div className="pm-card-header">
              <IonIcon icon={shieldCheckmarkOutline} />
              <span>{t('Activar Seguridad', 'Security Settings')}</span>
            </div>

            <div className="pm-list">
              <div className="pm-item pm-item-switch">
                <div className="pm-security-left">
                  <div className="pm-security-header">
                    <IonIcon icon={fingerPrintOutline} className="pm-security-icon" />
                    <span className="pm-label pm-security-title">{t('Huella Dactilar', 'Fingerprint')}</span>
                  </div>
                  <div className="pm-security-desc">
                    {t(
                      'Inicia sesión rápidamente y de forma segura usando el sensor biométrico de tu teléfono',
                      'Sign in quickly and securely using your phone biometric sensor'
                    )}
                  </div>
                </div>

                <label className="pm-switch">
                  <input
                    type="checkbox"
                    checked={biometricActive}
                    onChange={handleToggleBiometric}
                  />
                  <span className="pm-switch-slider"></span>
                </label>
              </div>
            </div>
          </div>

        </div>

        {/* MODAL: CAMBIAR FOTO DE PERFIL */}
        <IonModal
          isOpen={showAvatarModal}
          onDidDismiss={() => setShowAvatarModal(false)}
          className="pm-modal-wrapper"
        >
          <div className="pm-modal-box">
            
            {/* Header Postman Minimalista */}
            <div className="pm-modal-header">
              <h2 className="pm-modal-title">{t('Actualizar Foto de Perfil', 'Update Profile Photo')}</h2>
              <button
                type="button"
                className="pm-modal-close-btn"
                onClick={() => setShowAvatarModal(false)}
                title={t('Cerrar ventana', 'Close window')}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            <div className="pm-modal-body">
              
              {/* Sección 1: Cargar Archivo */}
              <div className="pm-form-field">
                <label className="pm-field-label">{tr("Cargar imagen desde tu dispositivo")}</label>
                <div className="pm-file-upload-zone">
                  <input
                    type="file"
                    id="pm-avatar-file-input"
                    accept="image/*"
                    onChange={handleFileUpload}
                    disabled={subiendoFoto}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="pm-avatar-file-input" className="pm-upload-btn-label">
                    <IonIcon icon={cameraOutline} style={{ fontSize: '18px' }} />
                    <span>{tr("Seleccionar archivo (JPG, PNG)")}</span>
                  </label>
                  <span className="pm-file-hint">Máximo 5MB &bull; Resolución recomendada 400x400 px</span>
                </div>
                {subiendoFoto && (
                  <div className="pm-upload-loading">
                    <IonSpinner name="crescent" style={{ width: '16px', height: '16px' }} />
                    <span>{tr("Guardando en Neon S3...")}</span>
                  </div>
                )}
              </div>

              {/* Sección 2: Avatares Predeterminados */}
              <div className="pm-form-field" style={{ marginTop: '4px' }}>
                <label className="pm-field-label">{tr("O selecciona un avatar sugerido")}</label>
                <div className="pm-preset-avatars-grid">
                  {PRESET_AVATARS.map((url, i) => (
                    <button
                      key={i}
                      type="button"
                      className={`pm-preset-avatar-btn ${avatarUrl === url ? 'active' : ''}`}
                      onClick={() => handleSelectAvatar(url)}
                      title={`Seleccionar avatar ${i + 1}`}
                    >
                      <img src={url} alt={`Avatar ${i + 1}`} className="pm-preset-avatar-img" />
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Footer Estilo Postman */}
            <div className="pm-modal-footer">
              <button
                type="button"
                className="pm-btn-secondary"
                onClick={() => setShowAvatarModal(false)}
              >
                {t('Cancelar', 'Cancel')}
              </button>
            </div>

          </div>
        </IonModal>

        {/* MODAL: CAMBIAR CONTRASEÑA */}
        <IonModal 
          isOpen={showPasswordModal} 
          onDidDismiss={() => {
            setShowPasswordModal(false);
            setCurrentPass('');
            setNewPass('');
            setConfirmPass('');
            setShowCurrentPass(false);
            setShowNewPass(false);
            setShowConfirmPass(false);
          }}
          className="pm-modal-wrapper"
        >
          <div className="pm-modal-box">
            
            {/* Header Postman Minimalista */}
            <div className="pm-modal-header">
              <h2 className="pm-modal-title">{t('Cambiar Contraseña', 'Change Password')}</h2>
              <button
                type="button"
                className="pm-modal-close-btn"
                onClick={() => setShowPasswordModal(false)}
                title={t('Cerrar ventana', 'Close window')}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleCambiarPassword} className="pm-modal-form">
              <div className="pm-modal-body">
                
                {/* Campo 1: Contraseña Actual */}
                <div className="pm-form-field">
                  <label className="pm-field-label">{t('Contraseña actual', 'Current password')}</label>
                  <div className="pm-field-input-wrap">
                    <input
                      type={showCurrentPass ? 'text' : 'password'}
                      value={currentPass}
                      onChange={(e) => setCurrentPass(e.target.value)}
                      placeholder="••••••••"
                      className="pm-modal-input"
                      required
                    />
                    <button
                      type="button"
                      className="pm-input-trailing-btn"
                      onClick={() => setShowCurrentPass(!showCurrentPass)}
                      tabIndex={-1}
                      title={showCurrentPass ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      <IonIcon icon={showCurrentPass ? eyeOffOutline : eyeOutline} />
                    </button>
                  </div>
                </div>

                {/* Campo 2: Nueva Contraseña */}
                <div className="pm-form-field">
                  <label className="pm-field-label">{t('Nueva contraseña', 'New password')}</label>
                  <div className="pm-field-input-wrap">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder={t('Mínimo 6 caracteres', 'At least 6 characters')}
                      className="pm-modal-input"
                      required
                    />
                    <button
                      type="button"
                      className="pm-input-trailing-btn"
                      onClick={() => setShowNewPass(!showNewPass)}
                      tabIndex={-1}
                      title={showNewPass ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      <IonIcon icon={showNewPass ? eyeOffOutline : eyeOutline} />
                    </button>
                  </div>
                </div>

                {/* Campo 3: Confirmar Contraseña */}
                <div className="pm-form-field">
                  <label className="pm-field-label">{t('Confirmar nueva contraseña', 'Confirm new password')}</label>
                  <div className="pm-field-input-wrap">
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder={t('Repite la nueva contraseña', 'Repeat new password')}
                      className="pm-modal-input"
                      required
                    />
                    <button
                      type="button"
                      className="pm-input-trailing-btn"
                      onClick={() => setShowConfirmPass(!showConfirmPass)}
                      tabIndex={-1}
                      title={showConfirmPass ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      <IonIcon icon={showConfirmPass ? eyeOffOutline : eyeOutline} />
                    </button>
                  </div>
                </div>

              </div>

              {/* Botones de Acción Estilo Postman */}
              <div className="pm-modal-footer">
                <button
                  type="button"
                  className="pm-btn-secondary"
                  onClick={() => setShowPasswordModal(false)}
                >
                  {t('Cancelar', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="pm-btn-primary"
                  disabled={cambiandoClave}
                >
                  {cambiandoClave ? t('Guardando...', 'Saving...') : t('Actualizar contraseña', 'Update password')}
                </button>
              </div>
            </form>
          </div>
        </IonModal>

        {/* Toast Notificador */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={3000}
          position="bottom"
          color="dark"
        />

      </IonContent>
    </IonPage>
  );
};

export default Perfil;
