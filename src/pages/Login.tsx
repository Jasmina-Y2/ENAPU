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
    <IonPage className="app-login-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="app-login-wrapper">
          <div className="app-login-card">
            
            {/* 1. Cabecera Azul Superior Idéntica a la Maqueta */}
            <div className="app-blue-header">
              {/* Badge Blanco con Logo Oficial de ENAPU S.A. */}
              <div className="app-logo-badge">
                <img
                  src="/logo-enapu.png"
                  alt="ENAPU S.A."
                  className="app-enapu-logo"
                />
              </div>

              {/* Título y Subtítulo en Blanco Centrados */}
              <h1 className="app-header-title">Inicia sesión en tu cuenta</h1>
              <p className="app-header-subtitle">
                Ingresa tu correo y contraseña para acceder
              </p>
            </div>

            {/* 2. Hoja Blanca Inferior con Curvatura Superior (Estilo App Móvil Nativa) */}
            <div className="app-white-sheet">
              <form onSubmit={handleSubmit} className="app-login-form">
                
                {/* Campo Correo / Usuario */}
                <div className="app-input-wrapper">
                  <IonIcon icon={mailOutline} className="app-input-icon" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Loisbecket@gmail.com"
                    className="app-native-input"
                    required
                  />
                </div>

                {/* Campo Contraseña */}
                <div className="app-input-wrapper app-password-box">
                  <IonIcon icon={lockClosedOutline} className="app-input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="app-native-input"
                    required
                  />
                  <button
                    type="button"
                    className="app-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Ver u ocultar contraseña"
                  >
                    <IonIcon
                      icon={showPassword ? eyeOffOutline : eyeOutline}
                      className="app-eye-icon"
                    />
                  </button>
                </div>

                {/* Fila Recordarme y Olvidé Contraseña */}
                <div className="app-options-row">
                  <label className="app-remember-label">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="app-native-checkbox"
                    />
                    <span>Recordarme</span>
                  </label>
                  <a
                    href="#recuperar"
                    onClick={(e) => {
                      e.preventDefault();
                      setToastMessage('Para recuperar su acceso contacte al Administrador de ENAPU S.A.');
                      setShowToast(true);
                    }}
                    className="app-forgot-link"
                  >
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>

                {/* Botón Principal Iniciar Sesión */}
                <button
                  type="submit"
                  disabled={loading}
                  className="app-submit-btn"
                >
                  {loading ? (
                    <IonSpinner name="crescent" color="light" />
                  ) : (
                    'Iniciar Sesión'
                  )}
                </button>
              </form>

              {/* Pie de Página */}
              <div className="app-footer-row">
                <span className="app-footer-muted">¿No tienes una cuenta?</span>{' '}
                <a
                  href="#solicitar"
                  onClick={(e) => {
                    e.preventDefault();
                    setToastMessage('Solicite su registro con la oficina de Administración de ENAPU S.A.');
                    setShowToast(true);
                  }}
                  className="app-footer-link"
                >
                  Solicitar acceso
                </a>
              </div>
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
