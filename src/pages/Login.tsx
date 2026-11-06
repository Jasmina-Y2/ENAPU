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

  return (
    <IonPage className="exact-login-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="exact-login-screen">
          <div className="exact-login-overlay"></div>

          <div className="exact-login-container">
            {/* 1. Logotipo Oficial ENAPU S.A. Arriba */}
            <div className="exact-logo-wrapper">
              <img
                src="/logo-enapu.png"
                alt="ENAPU S.A. - Empresa Nacional de Puertos"
                className="exact-top-logo"
              />
            </div>

            {/* 2. Encabezado */}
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
            </form>

            {/* 4. Pie de página */}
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
