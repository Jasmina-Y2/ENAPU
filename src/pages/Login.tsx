import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import { useAuth } from '../context/AuthContext';
import { LanguageTogglePill, useLanguage } from '../context/LanguageContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';
import {
  TERMINOS_ACCEPTED_KEY,
  TerminosCheckbox,
  TerminosModal,
} from '../components/TerminosModal';
import './Login.css';

interface SavedAccount {
  username: string;
  password?: string;
  nombres_apellidos: string;
  nombre: string;
  foto_url?: string;
  rol?: string;
  terminal_nombre?: string;
  terminales_nombres?: string[];
  biometricActive?: boolean;
}

const SAVED_ACCOUNT_KEY = 'enapu_saved_account';

const Login: React.FC = () => {
  const { login, loginWithBiometricOffline, isAuthenticated, homeRoute, getHomeRouteForUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Si ya está autenticado, redirigir inmediatamente a su ruta inicial según rol
  if (isAuthenticated) {
    return <Navigate to={homeRoute} replace />;
  }

  // Cuenta guardada de sesiones previas
  const [savedAccount, setSavedAccount] = useState<SavedAccount | null>(() => {
    try {
      const data = localStorage.getItem(SAVED_ACCOUNT_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  });

  // Estado de soporte biométrico del dispositivo
  const [isBiometricSupported, setIsBiometricSupported] = useState<boolean>(false);
  const [mode, setMode] = useState<'biometric' | 'form'>('form');

  // Estado del formulario (inicialmente vacío)
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [acceptTerms, setAcceptTerms] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TERMINOS_ACCEPTED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [showTermsModal, setShowTermsModal] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [biometricScanning, setBiometricScanning] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  // 1. Redirección si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      navigate(homeRoute, { replace: true });
    }
  }, [isAuthenticated, homeRoute, navigate]);

  // 2. Verificar primero si el dispositivo es nativo y apto para biometría
  useEffect(() => {
    const checkDeviceBiometric = async () => {
      // Si estamos en navegador Web (no es app nativa de Android/iOS):
      if (!Capacitor.isNativePlatform()) {
        setIsBiometricSupported(false);
        setMode('form');
        if (savedAccount?.username) {
          setUsername(savedAccount.username);
        }
        setPassword('');
        return;
      }

      // Si es dispositivo móvil nativo:
      try {
        const check = await NativeBiometric.isAvailable();
        const available = !!(check && check.isAvailable);
        setIsBiometricSupported(available);

        // Si el dispositivo es apto, hay cuenta recordada y no está desactivada en ajustes
        if (available && savedAccount && savedAccount.biometricActive !== false) {
          setMode('biometric');
        } else {
          // No es apto para biometría: devuelve el formulario con su email ya escrito pero contraseña vacía
          setMode('form');
          if (savedAccount?.username) {
            setUsername(savedAccount.username);
          }
          setPassword('');
        }
      } catch {
        setIsBiometricSupported(false);
        setMode('form');
        if (savedAccount?.username) {
          setUsername(savedAccount.username);
        }
        setPassword('');
      }
    };

    checkDeviceBiometric();
  }, [savedAccount]);

  // Autenticación estándar con usuario y contraseña
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanUser = username.trim();
    const cleanPass = password.trim();

    if (!acceptTerms) {
      setToastMessage(
        t(
          'Debes aceptar los Términos del Servicio y Política de Privacidad para continuar',
          'You must accept the Terms of Service and Privacy Policy to continue'
        )
      );
      setShowToast(true);
      return;
    }

    if (!cleanUser || !cleanPass) {
      setToastMessage(
        t('Por favor ingresa tu usuario y contraseña', 'Please enter your username and password')
      );
      setShowToast(true);
      return;
    }

    setLoading(true);
    const result = await login(cleanUser, cleanPass);
    setLoading(false);

    setToastMessage(result.message);
    setShowToast(true);

    if (result.success) {
      try {
        localStorage.setItem(TERMINOS_ACCEPTED_KEY, 'true');
      } catch {}
      // Guardar cuenta recordada
      if (rememberMe) {
        const userObj = result.user;
        const fullName = userObj?.nombres_apellidos || cleanUser;
        const firstName = fullName.split(' ')[0] || cleanUser;
        const formattedTerminal =
          userObj?.terminales_nombres && userObj.terminales_nombres.length > 0
            ? userObj.terminales_nombres
                .map((n) => n.replace(/^Terminal Portuario (de |del )?/i, '').trim())
                .join(', ')
            : userObj?.terminal_nombre;
        const accountToSave: SavedAccount = {
          username: cleanUser,
          password: cleanPass,
          nombres_apellidos: fullName,
          nombre: firstName,
          foto_url: userObj?.foto_url,
          rol: userObj?.rol,
          terminal_nombre: formattedTerminal,
          terminales_nombres: userObj?.terminales_nombres,
          biometricActive: savedAccount?.biometricActive !== false,
        };
        localStorage.setItem(SAVED_ACCOUNT_KEY, JSON.stringify(accountToSave));
      }
      navigate(getHomeRouteForUser(result.user), { replace: true });
    }
  };

  // Autenticación Biométrica Nativa en Android
  const handleBiometricLogin = async () => {
    if (!savedAccount) return;
    if (!acceptTerms) {
      setToastMessage(
        t(
          'Debes aceptar los Términos del Servicio y Política de Privacidad para continuar',
          'You must accept the Terms of Service and Privacy Policy to continue'
        )
      );
      setShowToast(true);
      return;
    }
    setBiometricScanning(true);
    setLoading(true);

    // Validación: en navegador Web no existe el sensor de huella nativo de Android
    if (!Capacitor.isNativePlatform()) {
      setLoading(false);
      setBiometricScanning(false);
      setToastMessage(
        t(
          'El sensor biométrico no es compatible con el navegador web. Ingrese con su contraseña.',
          'Biometric sensor is not supported in web browser. Sign in with your password.'
        )
      );
      setShowToast(true);
      setMode('form');
      if (savedAccount.username) {
        setUsername(savedAccount.username);
      }
      setPassword('');
      return;
    }

    try {
      const check = await NativeBiometric.isAvailable().catch(() => ({ isAvailable: false }));
      if (!check || !check.isAvailable) {
        setLoading(false);
        setBiometricScanning(false);
        setToastMessage(
          t(
            'Este dispositivo no cuenta con sensor de huella digital disponible. Ingrese con su contraseña.',
            'This device has no fingerprint sensor available. Sign in with your password.'
          )
        );
        setShowToast(true);
        setMode('form');
        setUsername(savedAccount.username);
        setPassword('');
        return;
      }

      await NativeBiometric.verifyIdentity({
        reason: t('Acceso a SIGEP ENAPU', 'Access SIGEP ENAPU'),
        title: t('Iniciar sesión con huella', 'Sign in with fingerprint'),
        subtitle: t(`Hola, ${savedAccount.nombre}`, `Hello, ${savedAccount.nombre}`),
        description: t('Toca el sensor biométrico de tu teléfono', 'Touch your phone biometric sensor'),
        negativeButtonText: t('Usar contraseña', 'Use password'),
      });
    } catch {
      // Si el usuario cancela o no coincide la huella
      setLoading(false);
      setBiometricScanning(false);
      setToastMessage(
        t(
          'Huella cancelada o no reconocida. Ingresa tu contraseña.',
          'Fingerprint canceled or not recognized. Enter your password.'
        )
      );
      setShowToast(true);
      setMode('form');
      setUsername(savedAccount.username);
      setPassword('');
      return;
    }

    // Autenticar con las credenciales guardadas (online si hay red, sino directo en caché offline tras huella verificada)
    let result = savedAccount.password
      ? await login(savedAccount.username, savedAccount.password)
      : { success: false, message: '' };

    if (!result.success && (typeof navigator === 'undefined' || !navigator.onLine || !savedAccount.password)) {
      result = await loginWithBiometricOffline(savedAccount.username, {
        nombres_apellidos: savedAccount.nombres_apellidos,
        rol: savedAccount.rol,
        terminal_nombre: savedAccount.terminal_nombre,
        terminales_nombres: savedAccount.terminales_nombres,
        foto_url: savedAccount.foto_url,
      });
    }

    setLoading(false);
    setBiometricScanning(false);

    if (result.success) {
      try {
        localStorage.setItem(TERMINOS_ACCEPTED_KEY, 'true');
      } catch {}
      setToastMessage(result.message || `¡Bienvenido(a), ${savedAccount.nombre}!`);
      setShowToast(true);
      navigate(getHomeRouteForUser(result.user), { replace: true });
    } else {
      setToastMessage(result.message || 'Credenciales inválidas. Ingresa tu contraseña.');
      setShowToast(true);
      setMode('form');
      setUsername(savedAccount.username);
      setPassword('');
    }
  };

  // Cambiar a otra cuenta (limpiar ambos campos)
  const handleSwitchAccount = () => {
    setMode('form');
    setUsername('');
    setPassword('');
  };

  // Pasar al formulario con la cuenta actual (email ya escrito, contraseña vacía)
  const handleUsePassword = () => {
    setMode('form');
    if (savedAccount?.username) {
      setUsername(savedAccount.username);
    }
    setPassword('');
  };

  return (
    <IonPage className="split-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="split-screen-wrapper">
          
          {/* Fondo Dividido */}
          <div className="split-bg-top"></div>
          <div className="split-bg-bottom"></div>

          {/* Contenido Principal Flotante */}
          <div className="split-main-content">
            <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
              <LanguageTogglePill variant="dark" />
            </div>

            {/* 1. Cabecera */}
            <div className="split-header">
              {mode === 'biometric' && savedAccount && isBiometricSupported ? (
                <>
                  <h1 className="split-title">{t(`¡Hola, ${savedAccount.nombre}!`, `Hello, ${savedAccount.nombre}!`)}</h1>
                  <p className="split-subtitle">{t('Ingresa con tu huella dactilar', 'Sign in with your fingerprint')}</p>
                </>
              ) : (
                <>
                  <h1 className="split-title">
                    {t('Inicia sesión en tu', 'Sign in to your')}<br />{t('cuenta', 'account')}
                  </h1>
                  <p className="split-subtitle">
                    {t('Ingresa tu usuario y contraseña para acceder', 'Enter your username and password to continue')}
                  </p>
                </>
              )}
            </div>

            {/* 2. Tarjeta Blanca Flotante */}
            <div className="split-white-card">
              
              {/* Logo Oficial de ENAPU S.A. */}
              <div className="split-card-logo-wrap">
                <img
                  src="/logo-enapu.png"
                  alt="ENAPU S.A."
                  className="split-card-logo"
                />
              </div>

              {!isOnline && (
                <div
                  style={{
                    width: '100%',
                    marginBottom: '12px',
                    padding: '8px 12px',
                    borderRadius: '9px',
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    color: '#334155',
                    textAlign: 'center',
                    lineHeight: 1.35,
                  }}
                >
                  {t(
                    'Sin conexión a internet · Accede con tu misma contraseña guardada y también con tu huella dactilar',
                    'Offline · Sign in with your saved password or your fingerprint'
                  )}
                </div>
              )}

              {/* MODO A: BIOMÉTRICO (ÚNICAMENTE SI EL DISPOSITIVO ES APTO Y TIENE HUELLA ACTIVA) */}
              {mode === 'biometric' && savedAccount && isBiometricSupported ? (
                <div className="biometric-login-box">
                  
                  {/* Tarjeta del Usuario con Foto y Rol */}
                  <div className="biometric-user-card">
                    <div className="biometric-avatar-wrap">
                      {savedAccount.foto_url ? (
                        <img
                          src={savedAccount.foto_url}
                          alt={savedAccount.nombres_apellidos}
                          className="biometric-avatar-img"
                        />
                      ) : (
                        <div className="biometric-avatar-fallback">
                          {savedAccount.nombre.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="biometric-check-badge">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </div>
                    </div>
                    <h3 className="biometric-user-name">{savedAccount.nombres_apellidos}</h3>
                    <p className="biometric-user-role">
                      {savedAccount.rol || 'Administrador'}
                      {savedAccount.terminal_nombre ? ` • ${savedAccount.terminal_nombre}` : ''}
                    </p>
                  </div>

                  {/* Botón Principal: Activar Lector de Huella Nativo de Android */}
                  <div className="biometric-sensor-section">
                    <div style={{ marginBottom: '10px', width: '100%' }}>
                      <TerminosCheckbox
                        checked={acceptTerms}
                        onChange={(next) => {
                          setAcceptTerms(next);
                          try {
                            if (next) localStorage.setItem(TERMINOS_ACCEPTED_KEY, 'true');
                            else localStorage.removeItem(TERMINOS_ACCEPTED_KEY);
                          } catch {}
                        }}
                        onOpenModal={() => setShowTermsModal(true)}
                      />
                    </div>
                    <button
                      type="button"
                      className="split-login-btn"
                      onClick={handleBiometricLogin}
                      disabled={loading || biometricScanning}
                      style={{ gap: '10px' }}
                    >
                      {biometricScanning ? (
                        <IonSpinner name="crescent" color="light" />
                      ) : (
                        <>
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 11c0-1.66-1.34-3-3-3s-3 1.34-3 3c0 2.76 2.24 5 5 5"></path>
                            <path d="M12 7c-2.76 0-5 2.24-5 5 0 1.93 1.1 3.6 2.71 4.42"></path>
                            <path d="M12 3c-4.97 0-9 4.03-9 9 0 3.03 1.52 5.71 3.86 7.33"></path>
                            <path d="M16 11c0-2.21-1.79-4-4-4"></path>
                            <path d="M19 11c0-3.87-3.13-7-7-7"></path>
                            <path d="M22 12c0-5.52-4.48-10-10-10"></path>
                            <path d="M12 15c1.66 0 3-1.34 3-3 0-.7-.24-1.35-.65-1.87"></path>
                            <path d="M15.5 17.5c.95-.73 1.5-1.87 1.5-3.5 0-2.21-1.79-4-4-4"></path>
                            <path d="M18.8 20.2c1.37-1.35 2.2-3.23 2.2-5.2 0-4.42-3.58-8-8-8"></path>
                          </svg>
                          <span>{t('Ingresar con Huella Dactilar', 'Sign in with Fingerprint')}</span>
                        </>
                      )}
                    </button>

                    {/* Botón alternativo: Ingresar con contraseña */}
                    <button
                      type="button"
                      className="biometric-switch-btn"
                      onClick={handleUsePassword}
                      style={{ marginTop: '12px' }}
                    >
                      {t('Ingresar con contraseña', 'Sign in with password')}
                    </button>
                  </div>

                  {/* Cambiar de cuenta */}
                  <div className="biometric-other-account">
                    <button
                      type="button"
                      className="biometric-link-btn"
                      onClick={handleSwitchAccount}
                    >
                      {t('¿No eres tú? Ingresar con otra cuenta', 'Not you? Sign in with another account')}
                    </button>
                  </div>

                </div>
              ) : (
                /* MODO B: FORMULARIO ESTÁNDAR (SI NO ES APTO, CON EMAIL YA ESCRITO PERO CONTRASEÑA VACÍA) */
                <form onSubmit={handleSubmit} className="split-form">
                  
                  {/* Campo Correo / Usuario (pre-llenado si hay cuenta recordada) */}
                  <div className="split-input-box">
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={t('usuario@enapu.gob.pe o usuario', 'user@enapu.gob.pe or username')}
                      className="split-input-field"
                      required
                    />
                  </div>

                  {/* Campo Contraseña (siempre vacío para escribir) */}
                  <div className="split-input-box split-pass-box">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t('Contraseña', 'Password')}
                      className="split-input-field"
                      autoFocus={!!username}
                      required
                    />
                    <button
                      type="button"
                      className="split-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={t('Mostrar u ocultar contraseña', 'Show or hide password')}
                    >
                      {showPassword ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                          <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                          <line x1="1" y1="1" x2="23" y2="23"></line>
                        </svg>
                      )}
                    </button>
                  </div>

                  {/* Fila: Recordar */}
                  <div className="split-options-row">
                    <label className="split-remember">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="split-checkbox"
                      />
                      <span>{t('Recordar', 'Remember me')}</span>
                    </label>
                  </div>

                  {/* Aceptación de Términos y Política de Privacidad */}
                  <TerminosCheckbox
                    checked={acceptTerms}
                    onChange={(next) => {
                      setAcceptTerms(next);
                      try {
                        if (next) localStorage.setItem(TERMINOS_ACCEPTED_KEY, 'true');
                        else localStorage.removeItem(TERMINOS_ACCEPTED_KEY);
                      } catch {}
                    }}
                    onOpenModal={() => setShowTermsModal(true)}
                  />

                  {/* Botón Principal: Iniciar Sesión */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="split-login-btn"
                  >
                    {loading ? (
                      <IonSpinner name="crescent" color="light" />
                    ) : (
                      t('Iniciar Sesión', 'Sign In')
                    )}
                  </button>

                  {/* Si el teléfono sí es apto y tiene cuenta guardada, botón para volver a huella */}
                  {isBiometricSupported && savedAccount && savedAccount.biometricActive !== false && (
                    <div style={{ textAlign: 'center', marginTop: '12px' }}>
                      <button
                        type="button"
                        className="biometric-link-btn"
                        onClick={() => setMode('biometric')}
                      >
                        &larr; {t('Volver al acceso con huella', 'Back to fingerprint sign in')}
                      </button>
                    </div>
                  )}

                  {/* Si hay un usuario prellenado, opción para ingresar con otra cuenta */}
                  {username && (
                    <div style={{ textAlign: 'center', marginTop: '8px' }}>
                      <button
                        type="button"
                        className="biometric-link-btn"
                        onClick={handleSwitchAccount}
                      >
                        {t('Ingresar con otra cuenta', 'Sign in with another account')}
                      </button>
                    </div>
                  )}

                  {/* Pie de Página: Crear cuenta */}
                  <div className="split-footer">
                    <span className="split-footer-muted">{t('¿No tienes una cuenta?', "Don't have an account?")}</span>{' '}
                    <a
                      href="#signup"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/registro');
                      }}
                      className="split-signup-link"
                    >
                      {t('Crear cuenta', 'Create account')}
                    </a>
                  </div>

                </form>
              )}

            </div>

          </div>

        </div>

        {/* Notificación Toast */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          position="bottom"
          color="primary"
        />

        <TerminosModal
          isOpen={showTermsModal}
          onClose={() => setShowTermsModal(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;
