import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Navigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';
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
  const { login, isAuthenticated, homeRoute, getHomeRouteForUser } = useAuth();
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
  const [loading, setLoading] = useState<boolean>(false);
  const [biometricScanning, setBiometricScanning] = useState<boolean>(false);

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

    if (!cleanUser || !cleanPass) {
      setToastMessage('Por favor ingresa tu usuario y contraseña');
      setShowToast(true);
      return;
    }

    setLoading(true);
    const result = await login(cleanUser, cleanPass);
    setLoading(false);

    setToastMessage(result.message);
    setShowToast(true);

    if (result.success) {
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
    setBiometricScanning(true);
    setLoading(true);

    // Validación: en navegador Web no existe el sensor de huella nativo de Android
    if (!Capacitor.isNativePlatform()) {
      setLoading(false);
      setBiometricScanning(false);
      setToastMessage('El sensor biométrico no es compatible con el navegador web. Ingrese con su contraseña.');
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
        setToastMessage('Este dispositivo no cuenta con sensor de huella digital disponible. Ingrese con su contraseña.');
        setShowToast(true);
        setMode('form');
        setUsername(savedAccount.username);
        setPassword('');
        return;
      }

      await NativeBiometric.verifyIdentity({
        reason: 'Acceso a SIGEP ENAPU',
        title: 'Iniciar sesión con huella',
        subtitle: `Hola, ${savedAccount.nombre}`,
        description: 'Toca el sensor biométrico de tu teléfono',
        negativeButtonText: 'Usar contraseña',
      });
    } catch {
      // Si el usuario cancela o no coincide la huella
      setLoading(false);
      setBiometricScanning(false);
      setToastMessage('Huella cancelada o no reconocida. Ingresa tu contraseña.');
      setShowToast(true);
      setMode('form');
      setUsername(savedAccount.username);
      setPassword('');
      return;
    }

    // Autenticar con las credenciales de la cuenta guardada
    const result = await login(savedAccount.username, savedAccount.password || '');
    setLoading(false);
    setBiometricScanning(false);

    if (result.success) {
      setToastMessage(`¡Bienvenido(a), ${savedAccount.nombre}!`);
      setShowToast(true);
      navigate(getHomeRouteForUser(result.user), { replace: true });
    } else {
      setToastMessage('Credenciales inválidas. Ingresa tu contraseña.');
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
            
            {/* 1. Cabecera */}
            <div className="split-header">
              {mode === 'biometric' && savedAccount && isBiometricSupported ? (
                <>
                  <h1 className="split-title">¡Hola, {savedAccount.nombre}!</h1>
                  <p className="split-subtitle">Ingresa con tu huella dactilar</p>
                </>
              ) : (
                <>
                  <h1 className="split-title">Inicia sesión en tu<br />cuenta</h1>
                  <p className="split-subtitle">Ingresa tu usuario y contraseña para acceder</p>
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
                          <span>Ingresar con Huella Dactilar</span>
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
                      Ingresar con contraseña
                    </button>
                  </div>

                  {/* Cambiar de cuenta */}
                  <div className="biometric-other-account">
                    <button
                      type="button"
                      className="biometric-link-btn"
                      onClick={handleSwitchAccount}
                    >
                      ¿No eres tú? Ingresar con otra cuenta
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
                      placeholder="usuario@enapu.gob.pe o usuario"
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
                      placeholder="Contraseña"
                      className="split-input-field"
                      autoFocus={!!username}
                      required
                    />
                    <button
                      type="button"
                      className="split-eye-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Mostrar u ocultar contraseña"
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
                      <span>Recordar</span>
                    </label>
                  </div>

                  {/* Botón Principal: Iniciar Sesión */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="split-login-btn"
                  >
                    {loading ? (
                      <IonSpinner name="crescent" color="light" />
                    ) : (
                      'Iniciar Sesión'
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
                        &larr; Volver al acceso con huella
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
                        Ingresar con otra cuenta
                      </button>
                    </div>
                  )}

                  {/* Pie de Página: Crear cuenta */}
                  <div className="split-footer">
                    <span className="split-footer-muted">¿No tienes una cuenta?</span>{' '}
                    <a
                      href="#signup"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/registro');
                      }}
                      className="split-signup-link"
                    >
                      Crear cuenta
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
      </IonContent>
    </IonPage>
  );
};

export default Login;
