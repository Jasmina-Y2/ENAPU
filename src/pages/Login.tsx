import React, { useState, useEffect } from 'react';
import {
  IonContent,
  IonPage,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState<string>('Loisbecket@gmail.com');
  const [password, setPassword] = useState<string>('admin123');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(false);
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
    // Si dejan el placeholder o escriben admin, resolvemos credenciales reales
    const userToLogin = (!username || username === 'Loisbecket@gmail.com') ? 'admin' : username.trim();
    const pwdToLogin = (!password || password === '•••••••') ? 'admin123' : password.trim();

    setLoading(true);
    const result = await login(userToLogin, pwdToLogin);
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
    <IonPage className="mockup-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="mockup-screen">
          
          {/* 1. Cabecera Azul con Escudo y Título */}
          <div className="mockup-header">
            {/* Escudo Blanco con Estrella Azul de 4 Puntas */}
            <div className="mockup-shield-badge">
              <svg width="26" height="28" viewBox="0 0 24 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M12 1L3 4.8V11.8C3 17.5 6.8 22.8 12 24.5C17.2 22.8 21 17.5 21 11.8V4.8L12 1Z"
                  fill="#ffffff"
                />
                <path
                  d="M12 7.5L13.2 11.3L17 12.5L13.2 13.7L12 17.5L10.8 13.7L7 12.5L10.8 11.3L12 7.5Z"
                  fill="#1e60eb"
                />
              </svg>
            </div>

            <h1 className="mockup-title">Sign in to your<br />Account</h1>
            <p className="mockup-subtitle">Enter your email and password to log in</p>
          </div>

          {/* 2. Tarjeta Blanca Flotante con Esquinas Redondeadas */}
          <div className="mockup-card">
            
            {/* Botón: Continue with Google */}
            <button
              type="button"
              className="mockup-google-btn"
              onClick={() => {
                setUsername('admin');
                setPassword('admin123');
                handleSubmit();
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Separador: Or */}
            <div className="mockup-divider">
              <span className="mockup-line"></span>
              <span className="mockup-or">Or</span>
              <span className="mockup-line"></span>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="mockup-form">
              {/* Campo Email */}
              <div className="mockup-input-box">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Loisbecket@gmail.com"
                  className="mockup-input-field"
                  required
                />
              </div>

              {/* Campo Contraseña */}
              <div className="mockup-input-box mockup-pass-box">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="•••••••"
                  className="mockup-input-field"
                  required
                />
                <button
                  type="button"
                  className="mockup-eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password"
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

              {/* Fila: Remember me & Forgot Password ? */}
              <div className="mockup-options-row">
                <label className="mockup-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="mockup-checkbox"
                  />
                  <span>Remember me</span>
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    setToastMessage('Contact administrator to reset password.');
                    setShowToast(true);
                  }}
                  className="mockup-forgot"
                >
                  Forgot Password ?
                </a>
              </div>

              {/* Botón Principal: Log In */}
              <button
                type="submit"
                disabled={loading}
                className="mockup-login-btn"
              >
                {loading ? (
                  <IonSpinner name="crescent" color="light" />
                ) : (
                  'Log In'
                )}
              </button>
            </form>

            {/* Pie de Página: Don't have an account? Sign Up */}
            <div className="mockup-footer">
              <span className="mockup-footer-text">Don't have an account?</span>{' '}
              <a
                href="#signup"
                onClick={(e) => {
                  e.preventDefault();
                  setToastMessage('Account registration is managed by Administration.');
                  setShowToast(true);
                }}
                className="mockup-signup-link"
              >
                Sign Up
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
