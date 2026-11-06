import React, { useState, useEffect } from 'react';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonPage,
  IonSpinner,
  IonToast,
  IonBadge,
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
    <IonPage>
      <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
        <div className="login-viewport">
          <div className="login-card">
            {/* Encabezado Institucional Minimalista */}
            <div className="login-brand-header">
              <div className="login-icon-box">
                <IonIcon icon={boatOutline} />
              </div>
              <h1 className="login-title">SIGEP ENAPU</h1>
              <p className="login-subtitle">Sistema Integrado de Gestión Portuaria</p>
              <IonBadge color="primary" style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.74rem' }}>
                Acceso por Roles PostgreSQL
              </IonBadge>
            </div>

            {/* Formulario de Autenticación */}
            <form onSubmit={handleSubmit}>
              <div className="login-form-group">
                {/* Campo Usuario */}
                <div>
                  <label className="login-input-label">Usuario o Correo</label>
                  <div className="login-input-wrapper">
                    <IonIcon icon={personOutline} className="login-input-icon" />
                    <IonInput
                      value={username}
                      placeholder="Ingrese su usuario o correo"
                      onIonInput={(e) => setUsername(e.detail.value!)}
                      style={{ fontSize: '0.92rem', color: '#0f172a' }}
                      required
                    />
                  </div>
                </div>

                {/* Campo Contraseña */}
                <div>
                  <label className="login-input-label">Contraseña</label>
                  <div className="login-input-wrapper">
                    <IonIcon icon={lockClosedOutline} className="login-input-icon" />
                    <IonInput
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      placeholder="Ingrese su contraseña"
                      onIonInput={(e) => setPassword(e.detail.value!)}
                      style={{ fontSize: '0.92rem', color: '#0f172a' }}
                      required
                    />
                    <IonButton
                      fill="clear"
                      slot="end"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ '--padding-start': '0', '--padding-end': '0', margin: 0, minWidth: '32px' } as React.CSSProperties}
                    >
                      <IonIcon
                        slot="icon-only"
                        icon={showPassword ? eyeOffOutline : eyeOutline}
                        style={{ color: '#64748b', fontSize: '18px' }}
                      />
                    </IonButton>
                  </div>
                </div>

                {/* Botón de Ingreso */}
                <IonButton
                  type="submit"
                  expand="block"
                  disabled={loading}
                  className="login-submit-btn"
                >
                  {loading ? (
                    <IonSpinner name="crescent" color="light" />
                  ) : (
                    <>
                      <IonIcon slot="start" icon={logInOutline} />
                      Iniciar Sesión
                    </>
                  )}
                </IonButton>
              </div>
            </form>

            {/* Pie de Página Minimalista */}
            <div className="login-footer-info">
              <IonIcon icon={shieldCheckmarkOutline} style={{ color: '#0c66e4', fontSize: '15px' }} />
              Conexión oficial cifrada &bull; ENAPU S.A.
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
