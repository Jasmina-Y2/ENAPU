import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonIcon,
  IonPage,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  personCircleOutline,
  boatOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState<string>('admin');
  const [password, setPassword] = useState<string>('admin123');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setToastMessage('Por favor ingresa tu correo y contraseña');
      setShowToast(true);
      return;
    }

    setLoading(true);
    const result = await login(username.trim(), password.trim());
    setLoading(false);

    setToastMessage(result.message);
    setShowToast(true);

    if (result.success) {
      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 350);
    }
  };

  const handleQuickFill = (user: string, pass: string, roleName: string) => {
    setUsername(user);
    setPassword(pass);
    setToastMessage(`Credenciales cargadas: ${roleName}`);
    setShowToast(true);
  };

  return (
    <IonPage className="exact-login-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="exact-login-screen">
          <div className="exact-login-container">
            
            {/* 1. Escudo Azul con Estrella Centrado */}
            <div className="exact-shield-wrapper">
              <div className="exact-shield-icon">
                <svg width="24" height="26" viewBox="0 0 24 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M12 1L3 4.8V11.8C3 17.5 6.8 22.8 12 24.5C17.2 22.8 21 17.5 21 11.8V4.8L12 1Z"
                    fill="#2563eb"
                  />
                  <path
                    d="M12 7.5L13.2 11.3L17 12.5L13.2 13.7L12 17.5L10.8 13.7L7 12.5L10.8 11.3L12 7.5Z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
            </div>

            {/* 2. Títulos en Español */}
            <div className="exact-header-text">
              <h1 className="exact-title">Inicia sesión en tu cuenta</h1>
              <p className="exact-subtitle">Ingresa tu correo y contraseña para acceder al sistema</p>
            </div>

            {/* 3. Formulario de Inicio de Sesión */}
            <form onSubmit={handleSubmit} className="exact-form">
              {/* Campo Correo Electrónico */}
              <div className="exact-field-group">
                <label className="exact-field-label">Correo electrónico o usuario</label>
                <div className="exact-input-box">
                  <IonIcon icon={mailOutline} className="exact-input-icon" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="usuario@enapu.gob.pe"
                    className="exact-input-field"
                    required
                  />
                </div>
              </div>

              {/* Campo Contraseña */}
              <div className="exact-field-group">
                <label className="exact-field-label">Contraseña</label>
                <div className="exact-input-box exact-password-box">
                  <IonIcon icon={lockClosedOutline} className="exact-input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="exact-input-field"
                    required
                  />
                  <button
                    type="button"
                    className="exact-eye-button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    <IonIcon
                      icon={showPassword ? eyeOffOutline : eyeOutline}
                      className="exact-eye-icon"
                    />
                  </button>
                </div>
              </div>

              {/* Fila: Recordarme & ¿Olvidaste tu contraseña? */}
              <div className="exact-options-row">
                <label className="exact-remember-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="exact-native-checkbox"
                  />
                  <span>Recordarme</span>
                </label>
                <a
                  href="#recuperar"
                  onClick={(e) => {
                    e.preventDefault();
                    setToastMessage('Para recuperar su acceso contacte al Administrador del sistema.');
                    setShowToast(true);
                  }}
                  className="exact-forgot-link"
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </div>

              {/* Botón Principal Iniciar Sesión */}
              <button
                type="submit"
                disabled={loading}
                className="exact-login-btn"
              >
                {loading ? (
                  <IonSpinner name="crescent" color="light" />
                ) : (
                  'Iniciar Sesión'
                )}
              </button>

              {/* Separador Institucional */}
              <div className="exact-divider">
                <span className="exact-line"></span>
                <span className="exact-or-text">Acceso Directo Autorizado</span>
                <span className="exact-line"></span>
              </div>

              {/* Tarjetas de Acceso Rápido (reemplazan Google/Facebook con utilidad real sin dejarlo vacío) */}
              <button
                type="button"
                className="exact-social-btn"
                onClick={() => handleQuickFill('admin', 'admin123', 'Administrador')}
              >
                <IonIcon icon={personCircleOutline} className="exact-card-icon exact-admin-icon" />
                <span>Ingreso como Administrador</span>
              </button>

              <button
                type="button"
                className="exact-social-btn"
                onClick={() => handleQuickFill('jefe_ilo', 'ilo123', 'Jefe de Terminal Ilo')}
              >
                <IonIcon icon={boatOutline} className="exact-card-icon exact-terminal-icon" />
                <span>Ingreso como Jefe de Terminal</span>
              </button>
            </form>

            {/* 4. Pie de página en Español */}
            <div className="exact-signup-row">
              <span className="exact-signup-muted">¿No tienes una cuenta?</span>{' '}
              <a
                href="#solicitar"
                onClick={(e) => {
                  e.preventDefault();
                  setToastMessage('Solicite su registro al área de Tecnologías de la Información.');
                  setShowToast(true);
                }}
                className="exact-signup-link"
              >
                Solicitar acceso
              </a>
            </div>

            {/* Sello institucional discreto */}
            <div className="exact-footer-badge">
              <IonIcon icon={shieldCheckmarkOutline} className="exact-badge-icon" />
              <span>SIGEP ENAPU S.A. &bull; Servidor Seguro</span>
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
