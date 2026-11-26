import React, { useState, useEffect } from 'react';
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
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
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

const Perfil: React.FC = () => {
  const { user, updateUserPhoto } = useAuth();

  const isAdmin =
    user?.rol === 'ADMIN' ||
    user?.rol === 'Administrador' ||
    user?.rol === 'SuperAdmin';

  // Avatar State
  const avatarKey = user ? `sigep_avatar_${user.id_usuario}` : 'sigep_avatar_default';
  const [avatarUrl, setAvatarUrl] = useState<string>(() => {
    return user?.foto_url || localStorage.getItem(avatarKey) || '';
  });

  // Modales
  const [showAvatarModal, setShowAvatarModal] = useState<boolean>(false);
  const [showPasswordModal, setShowPasswordModal] = useState<boolean>(false);

  // Lista de sedes desde el backend
  const [sedesList, setSedesList] = useState<string[]>(SEDES_ENAPU);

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
  const biometricKey = user ? `sigep_biometric_${user.id_usuario}` : 'sigep_biometric_default';
  const [biometricActive, setBiometricActive] = useState<boolean>(() => {
    const saved = localStorage.getItem(biometricKey);
    return saved !== null ? saved === 'true' : true;
  });

  const handleToggleBiometric = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.checked;

    if (val) {
      // Si está en navegador web, alertar que solo funciona en la app nativa de Android
      if (!Capacitor.isNativePlatform()) {
        notificar('El sensor biométrico no es compatible con el navegador web (solo en app nativa Android)');
        setBiometricActive(false);
        return;
      }

      try {
        const check = await NativeBiometric.isAvailable().catch(() => ({ isAvailable: false }));
        if (!check || !check.isAvailable) {
          notificar('Este teléfono no cuenta con sensor de huella disponible');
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
        notificar('Verificación de huella cancelada');
        setBiometricActive(false);
        return;
      }
    }

    setBiometricActive(val);
    localStorage.setItem(biometricKey, val ? 'true' : 'false');

    try {
      const savedAcc = localStorage.getItem('enapu_saved_account');
      if (savedAcc) {
        const parsed = JSON.parse(savedAcc);
        parsed.biometricActive = val;
        localStorage.setItem('enapu_saved_account', JSON.stringify(parsed));
      }
    } catch {}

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
    // Sincronizar foto desde el backend
    if (user?.id_usuario) {
      fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}`)
        .then((res) => res.json())
        .then((json) => {
          if (json.success && json.data?.foto_url) {
            setAvatarUrl(json.data.foto_url);
            localStorage.setItem(avatarKey, json.data.foto_url);
            updateUserPhoto(json.data.foto_url);
          }
        })
        .catch(() => {});
    }

    // Cargar nombres de terminales desde la base de datos
    fetch(ENDPOINTS.TERMINAL)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          const names = json.data.map((t: any) => t.nombre);
          setSedesList(names);
        }
      })
      .catch(() => {});
  }, [user?.id_usuario]);

  // Guardar avatar seleccionado
  const handleSelectAvatar = async (url: string) => {
    setAvatarUrl(url);
    localStorage.setItem(avatarKey, url);
    updateUserPhoto(url);
    setShowAvatarModal(false);
    notificar('Foto de perfil actualizada');

    if (user?.id_usuario) {
      try {
        await fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ foto_url: url }),
        });
      } catch {
        // Guardado local
      }
    }
  };

  // Subir foto a Neon S3
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      notificar('La imagen debe ser menor a 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setAvatarUrl(base64);
      setSubiendoFoto(true);

      try {
        if (user?.id_usuario) {
          const res = await fetch(`${ENDPOINTS.UPLOAD}/avatar/${user.id_usuario}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ base64, filename: file.name }),
          });
          const json = await res.json();
          if (json.success && json.url) {
            setAvatarUrl(json.url);
            localStorage.setItem(avatarKey, json.url);
            updateUserPhoto(json.url);
            notificar('Foto subida a Neon S3');
            setShowAvatarModal(false);
            return;
          }
        }
        localStorage.setItem(avatarKey, base64);
        updateUserPhoto(base64);
        notificar('Foto guardada localmente');
        setShowAvatarModal(false);
      } catch {
        localStorage.setItem(avatarKey, base64);
        updateUserPhoto(base64);
        notificar('Foto guardada localmente');
        setShowAvatarModal(false);
      } finally {
        setSubiendoFoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Cambiar contraseña
  const handleCambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPass || !newPass || !confirmPass) {
      notificar('Complete todos los campos');
      return;
    }
    if (newPass !== confirmPass) {
      notificar('Las contraseñas no coinciden');
      return;
    }
    if (newPass.length < 6) {
      notificar('Mínimo 6 caracteres');
      return;
    }

    setCambiandoClave(true);
    try {
      if (user?.id_usuario) {
        await fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clave_hash: newPass }),
        });
      }
      setCurrentPass('');
      setNewPass('');
      setConfirmPass('');
      setShowPasswordModal(false);
      notificar('Contraseña actualizada correctamente');
    } catch {
      notificar('Error al conectar con el servidor');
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
          <IonTitle>Mi Perfil</IonTitle>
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
                  title="Cambiar foto en Neon S3"
                  onClick={() => setShowAvatarModal(true)}
                >
                  <IonIcon icon={cameraOutline} />
                </button>
              </div>

              <div className="pm-hero-meta">
                <h1 className="pm-hero-name">
                  {user?.nombres_apellidos || 'Usuario'}
                </h1>
                <div className="pm-hero-sub">
                  {user?.rol || 'Operador'}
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
                <span>Cambiar Contraseña</span>
              </button>
            </div>
          </div>

          {/* 2. Tarjeta: Datos del Usuario */}
          <div className="pm-card">
            <div className="pm-card-header">
              <IonIcon icon={personOutline} />
              <span>Datos del Usuario</span>
            </div>

            <div className="pm-list">
              <div className="pm-item">
                <div className="pm-label">Nombre</div>
                <div className="pm-value">{user?.nombres_apellidos || '-'}</div>
              </div>

              <div className="pm-item">
                <div className="pm-label">Nombre de usuario</div>
                <div className="pm-value">{user?.nombre_usuario || '-'}</div>
              </div>

              <div className="pm-item">
                <div className="pm-label">Correo</div>
                <div className="pm-value">{user?.correo || '-'}</div>
              </div>

              <div className="pm-item">
                <div className="pm-label">Rol</div>
                <div className="pm-value" style={{ fontWeight: 600, color: '#0c66e4' }}>
                  {user?.rol || 'Operador'}
                </div>
              </div>

              <div className="pm-item">
                <div className="pm-label">Estado</div>
                <div className="pm-value">
                  <span className="pm-status-text">Activado</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Tarjeta: Sedes Disponibles */}
          <div className="pm-card">
            <div className="pm-card-header">
              <IonIcon icon={businessOutline} />
              <span>Sedes Disponibles</span>
            </div>

            <div className="pm-list">
              <div className="pm-item">
                <div className="pm-label">Acceso</div>
                <div className="pm-value" style={{ fontWeight: 600 }}>
                  {isAdmin ? 'Todas las Sedes' : 'Sede Asignada'}
                </div>
              </div>
            </div>

            {/* Listado de sedes con sus nombres */}
            {isAdmin ? (
              <div className="pm-sedes-grid">
                {sedesList.map((sede, idx) => (
                  <div key={idx} className="pm-sede-tag">
                    <IonIcon icon={checkmarkOutline} className="pm-sede-check" />
                    <span>{sede}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="pm-list">
                <div className="pm-item">
                  <div className="pm-label">Terminal Asignado</div>
                  <div className="pm-value">
                    <span style={{ fontWeight: 600, color: '#0c66e4' }}>
                      {user?.terminal_nombre || 'Sede Asignada'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4. Tarjeta: Activar Seguridad */}
          <div className="pm-card">
            <div className="pm-card-header">
              <IonIcon icon={shieldCheckmarkOutline} />
              <span>Activar Seguridad</span>
            </div>

            <div className="pm-list">
              <div className="pm-item pm-item-switch">
                <div className="pm-security-left">
                  <div className="pm-security-header">
                    <IonIcon icon={fingerPrintOutline} className="pm-security-icon" />
                    <span className="pm-label pm-security-title">Huella Dactilar</span>
                  </div>
                  <div className="pm-security-desc">
                    Inicia sesión rápidamente y de forma segura usando el sensor biométrico de tu teléfono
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
              <h2 className="pm-modal-title">Actualizar Foto de Perfil</h2>
              <button
                type="button"
                className="pm-modal-close-btn"
                onClick={() => setShowAvatarModal(false)}
                title="Cerrar ventana"
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            <div className="pm-modal-body">
              
              {/* Sección 1: Cargar Archivo */}
              <div className="pm-form-field">
                <label className="pm-field-label">Cargar imagen desde tu dispositivo</label>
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
                    <span>Seleccionar archivo (JPG, PNG)</span>
                  </label>
                  <span className="pm-file-hint">Máximo 5MB &bull; Resolución recomendada 400x400 px</span>
                </div>
                {subiendoFoto && (
                  <div className="pm-upload-loading">
                    <IonSpinner name="crescent" style={{ width: '16px', height: '16px' }} />
                    <span>Guardando en Neon S3...</span>
                  </div>
                )}
              </div>

              {/* Sección 2: Avatares Predeterminados */}
              <div className="pm-form-field" style={{ marginTop: '4px' }}>
                <label className="pm-field-label">O selecciona un avatar sugerido</label>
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
                Cancelar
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
              <h2 className="pm-modal-title">Cambiar Contraseña</h2>
              <button
                type="button"
                className="pm-modal-close-btn"
                onClick={() => setShowPasswordModal(false)}
                title="Cerrar ventana"
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleCambiarPassword} className="pm-modal-form">
              <div className="pm-modal-body">
                
                {/* Campo 1: Contraseña Actual */}
                <div className="pm-form-field">
                  <label className="pm-field-label">Contraseña actual</label>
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
                  <label className="pm-field-label">Nueva contraseña</label>
                  <div className="pm-field-input-wrap">
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="Mínimo 6 caracteres"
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
                  <label className="pm-field-label">Confirmar nueva contraseña</label>
                  <div className="pm-field-input-wrap">
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      value={confirmPass}
                      onChange={(e) => setConfirmPass(e.target.value)}
                      placeholder="Repite la nueva contraseña"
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
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="pm-btn-primary"
                  disabled={cambiandoClave}
                >
                  {cambiandoClave ? 'Guardando...' : 'Actualizar contraseña'}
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
