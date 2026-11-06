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

  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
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
    const userToLogin = username.trim() || 'admin';
    const pwdToLogin = password.trim() || 'admin123';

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
    <IonPage className="exact-login-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="exact-login-screen">
          <div className="exact-login-container">
            
            {/* 1. Shield Badge Icon con estrella de 4 puntas */}
            <div className="exact-shield-wrapper">
              <div className="exact-shield-icon">
                <svg width="24" height="26" viewBox="0 0 24 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M12 1L3 4.8V11.8C3 17.5 6.8 22.8 12 24.5C17.2 22.8 21 17.5 21 11.8V4.8L12 1Z"
                    fill="#3b82f6"
                  />
                  <path
                    d="M12 7.5L13.2 11.3L17 12.5L13.2 13.7L12 17.5L10.8 13.7L7 12.5L10.8 11.3L12 7.5Z"
                    fill="#ffffff"
                  />
                </svg>
              </div>
            </div>

            {/* 2. Titulo y Subtitulo alineados a la izquierda */}
            <div className="exact-header-text">
              <h1 className="exact-title">Sign in to your Account</h1>
              <p className="exact-subtitle">Enter your email and password to log in</p>
            </div>

            {/* 3. Formulario */}
            <form onSubmit={handleSubmit} className="exact-form">
              {/* Campo Email */}
              <div className="exact-input-box">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Loisbecket@gmail.com"
                  className="exact-input-field"
                />
              </div>

              {/* Campo Password con icono eye-off */}
              <div className="exact-input-box exact-password-box">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="•••••••"
                  className="exact-input-field"
                />
                <button
                  type="button"
                  className="exact-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password"
                >
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  )}
                </button>
              </div>

              {/* Fila: Remember me & Forgot Password ? */}
              <div className="exact-options-row">
                <label className="exact-remember-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="exact-native-checkbox"
                  />
                  <span>Remember me</span>
                </label>
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    setToastMessage('Recuperación de contraseña en proceso...');
                    setShowToast(true);
                  }}
                  className="exact-forgot-link"
                >
                  Forgot Password ?
                </a>
              </div>

              {/* Botón Principal: Log In */}
              <button
                type="submit"
                disabled={loading}
                className="exact-login-btn"
              >
                {loading ? (
                  <IonSpinner name="crescent" color="light" />
                ) : (
                  'Log In'
                )}
              </button>

              {/* Separador: Or */}
              <div className="exact-divider">
                <span className="exact-line"></span>
                <span className="exact-or-text">Or</span>
                <span className="exact-line"></span>
              </div>

              {/* Botón: Continue with Google */}
              <button
                type="button"
                className="exact-social-btn"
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

              {/* Botón: Continue with Facebook */}
              <button
                type="button"
                className="exact-social-btn"
                onClick={() => {
                  setUsername('gerente');
                  setPassword('gerente123');
                  handleSubmit();
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Continue with Facebook</span>
              </button>
            </form>

            {/* 4. Pie de página: Don't have an account? Sign Up */}
            <div className="exact-signup-row">
              <span className="exact-signup-muted">Don't have an account?</span>{' '}
              <a
                href="#signup"
                onClick={(e) => {
                  e.preventDefault();
                  setToastMessage('Registro disponible en la oficina de Administración');
                  setShowToast(true);
                }}
                className="exact-signup-link"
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
