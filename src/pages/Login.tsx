import React, { useState, useEffect } from 'react';
import {
  IonButton,
  IonCheckbox,
  IonContent,
  IonIcon,
  IonInput,
  IonPage,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  eyeOutline,
  eyeOffOutline,
  logoGoogle,
  logoFacebook,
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

  // Redirigir si ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setToastMessage('Por favor ingrese su usuario o correo y contraseña');
      setShowToast(true);
      return;
    }

    setLoading(true);
    const result = await login(username, password);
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
    <IonPage className="figma-login-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="figma-login-wrapper">
          <div className="figma-login-card">
            
            {/* 1. Escudo Azul Superior con Estrella de 4 Puntas Exacto al Mockup Figma */}
            <div className="figma-top-badge-container">
              <div className="figma-shield-badge">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M12 2.5L4.5 5.5V11.2C4.5 16.1 7.7 20.6 12 21.8C16.3 20.6 19.5 16.1 19.5 11.2V5.5L12 2.5Z"
                    fill="#3b82f6"
                  />
                  <path
                    d="M12 7.2L13.1 10.9L16.8 12L13.1 13.1L12 16.8L10.9 13.1L7.2 12L10.9 10.9L12 7.2Z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
            </div>

            {/* 2. Títulos Alineados a la Izquierda */}
            <div className="figma-header-group">
              <h1 className="figma-title">Sign in to your Account</h1>
              <p className="figma-subtitle">Enter your email and password to log in</p>
            </div>

            {/* 3. Formulario */}
            <form onSubmit={handleSubmit} className="figma-form">
              {/* Campo Email / Usuario */}
              <div className="figma-input-wrapper">
                <IonInput
                  type="text"
                  value={username}
                  placeholder="Loisbecket@gmail.com"
                  onIonInput={(e) => setUsername(e.detail.value!)}
                  className="figma-native-input"
                  required
                />
              </div>

              {/* Campo Contraseña */}
              <div className="figma-input-wrapper figma-password-box">
                <IonInput
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                  onIonInput={(e) => setPassword(e.detail.value!)}
                  className="figma-native-input"
                  required
                />
                <button
                  type="button"
                  className="figma-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  <IonIcon
                    icon={showPassword ? eyeOffOutline : eyeOutline}
                    className="figma-eye-icon"
                  />
                </button>
              </div>

              {/* Fila Recordarme & Olvidé Contraseña */}
              <div className="figma-options-row">
                <label className="figma-remember-me">
                  <IonCheckbox
                    checked={rememberMe}
                    onIonChange={(e) => setRememberMe(e.detail.checked)}
                    className="figma-checkbox"
                  />
                  <span>Remember me</span>
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    setToastMessage('Contacte al administrador de ENAPU S.A. para restablecer su clave.');
                    setShowToast(true);
                  }}
                  className="figma-forgot-pass"
                >
                  Forgot Password ?
                </a>
              </div>

              {/* Botón Principal Log in */}
              <IonButton
                type="submit"
                expand="block"
                disabled={loading}
                className="figma-login-btn"
              >
                {loading ? (
                  <IonSpinner name="crescent" color="light" />
                ) : (
                  'Log in'
                )}
              </IonButton>

              {/* Separador "Or" */}
              <div className="figma-divider">
                <span className="figma-divider-line"></span>
                <span className="figma-divider-text">Or</span>
                <span className="figma-divider-line"></span>
              </div>

              {/* Botón Continuar con Google */}
              <button
                type="button"
                className="figma-social-btn"
                onClick={() => {
                  setUsername('admin');
                  setPassword('admin123');
                  setToastMessage('Credenciales de Administrador cargadas (admin)');
                  setShowToast(true);
                }}
              >
                <IonIcon icon={logoGoogle} className="figma-social-icon figma-google-icon" />
                <span>Continue with Google</span>
              </button>

              {/* Botón Continuar con Facebook */}
              <button
                type="button"
                className="figma-social-btn"
                onClick={() => {
                  setUsername('gerente');
                  setPassword('gerente123');
                  setToastMessage('Credenciales de Gerencia cargadas (gerente)');
                  setShowToast(true);
                }}
              >
                <IonIcon icon={logoFacebook} className="figma-social-icon figma-fb-icon" />
                <span>Continue with Facebook</span>
              </button>
            </form>

            {/* 4. Footer */}
            <div className="figma-bottom-signup">
              Don't have an account?{' '}
              <a
                href="#signup"
                onClick={(e) => {
                  e.preventDefault();
                  setToastMessage('Registro de nuevas cuentas restringido a RRHH y Administración de ENAPU S.A.');
                  setShowToast(true);
                }}
                className="figma-signup-link"
              >
                Sign Up
              </a>
            </div>

            {/* Sello de Seguridad ENAPU */}
            <div className="figma-security-badge">
              <IonIcon icon={shieldCheckmarkOutline} className="figma-security-icon" />
              <span>SIGEP ENAPU S.A. &bull; Conexión Segura PostgreSQL</span>
            </div>

          </div>
        </div>

        {/* Notificación Toast */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2600}
          position="bottom"
          color="primary"
        />
      </IonContent>
    </IonPage>
  );
};

export default Login;
