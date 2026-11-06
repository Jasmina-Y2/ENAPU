import React, { useState, useEffect } from 'react';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonPage,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  boatOutline,
  personOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  logInOutline,
  shieldCheckmarkOutline,
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  // Si ya está autenticado, redirigir inmediatamente al dashboard
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setToastMessage('Por favor ingrese su usuario y contraseña');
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
      }, 400);
    }
  };

  return (
    <IonPage className="blue-login-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="blue-login-wrapper">
          <div className="blue-login-pc-card">
            {/* 1. Cabecera Azul Superior con Escudo y Título (Idéntico al mockup) */}
            <div className="blue-header-section">
              <div className="blue-logo-badge">
                <IonIcon icon={boatOutline} />
              </div>
              <h1 className="blue-header-title">Sign in to your Account</h1>
              <p className="blue-header-subtitle">
                Sistema Integrado de Gestión Portuaria &bull; SIGEP ENAPU
              </p>
            </div>

            {/* 2. Hoja Blanca con Formulario Curvado */}
            <div className="blue-sheet-container">
              <form onSubmit={handleSubmit}>
                <div className="blue-form-group">
                  {/* Campo Usuario */}
                  <div className="blue-field-block">
                    <label className="blue-field-label">Email or Username</label>
                    <div className="blue-input-box">
                      <IonIcon icon={personOutline} className="blue-input-icon" />
                      <IonInput
                        value={username}
                        placeholder="usuario@enapu.gob.pe"
                        onIonInput={(e) => setUsername(e.detail.value!)}
                        className="blue-native-input"
                        required
                      />
                    </div>
                  </div>

                  {/* Campo Contraseña */}
                  <div className="blue-field-block">
                    <label className="blue-field-label">Password</label>
                    <div className="blue-input-box">
                      <IonIcon icon={lockClosedOutline} className="blue-input-icon" />
                      <IonInput
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                        onIonInput={(e) => setPassword(e.detail.value!)}
                        className="blue-native-input"
                        required
                      />
                      <IonButton
                        fill="clear"
                        slot="end"
                        onClick={() => setShowPassword(!showPassword)}
                        className="blue-toggle-btn"
                      >
                        <IonIcon
                          slot="icon-only"
                          icon={showPassword ? eyeOffOutline : eyeOutline}
                          style={{ color: '#94a3b8', fontSize: '19px' }}
                        />
                      </IonButton>
                    </div>
                  </div>

                  {/* Botón Principal Azul */}
                  <IonButton
                    type="submit"
                    expand="block"
                    disabled={loading}
                    className="blue-submit-btn"
                  >
                    {loading ? (
                      <IonSpinner name="crescent" color="light" />
                    ) : (
                      <>
                        <IonIcon slot="start" icon={logInOutline} />
                        Log In
                      </>
                    )}
                  </IonButton>
                </div>
              </form>

              {/* Pie de Página Institucional */}
              <div className="blue-footer-meta">
                <IonIcon icon={shieldCheckmarkOutline} style={{ color: '#0c66e4', fontSize: '15px' }} />
                Acceso Oficial ENAPU S.A. &bull; Servidor Seguro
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
