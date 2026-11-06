import React, { useState } from 'react';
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
  businessOutline,
  analyticsOutline,
  informationCircleOutline,
} from 'ionicons/icons';
import { useAuth, POSTGRES_DEMO_USERS } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState<string>('admin');
  const [password, setPassword] = useState<string>('admin123');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  // Si ya está autenticado, redirigir al dashboard
  React.useEffect(() => {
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
      }, 500);
    }
  };

  const autofillUser = (userKey: string) => {
    const found = POSTGRES_DEMO_USERS.find((u) => u.nombre_usuario === userKey);
    if (found) {
      setUsername(found.nombre_usuario);
      setPassword(found.clave_hash);
      setToastMessage(`Credenciales cargadas para: ${found.nombres_apellidos} (${found.rol})`);
      setShowToast(true);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
        <div
          style={{
            minHeight: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px 16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '440px',
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
              padding: '36px 28px',
              boxSizing: 'border-box',
            }}
          >
            {/* Header del Login */}
            <div style={{ textAlign: 'center', marginBottom: '28px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  color: '#0c66e4',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '28px',
                  marginBottom: '14px',
                }}
              >
                <IonIcon icon={boatOutline} />
              </div>
              <h1
                style={{
                  margin: '0 0 6px 0',
                  fontSize: '1.45rem',
                  fontWeight: 800,
                  color: '#0f172a',
                  letterSpacing: '-0.02em',
                }}
              >
                SIGEP - ENAPU
              </h1>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.86rem',
                  color: '#64748b',
                  fontWeight: 500,
                }}
              >
                Sistema Integrado de Gestión Portuaria
              </p>
              <div style={{ marginTop: '10px' }}>
                <IonBadge color="primary" style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.74rem' }}>
                  Autenticación Oficial PostgreSQL
                </IonBadge>
              </div>
            </div>

            {/* Formulario de Login */}
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Campo Usuario */}
                <div>
                  <label
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: '#334155',
                      display: 'block',
                      marginBottom: '6px',
                    }}
                  >
                    Usuario o Correo Institucional
                  </label>
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '0 12px',
                    }}
                  >
                    <IonIcon icon={personOutline} style={{ color: '#64748b', fontSize: '18px', marginRight: '8px' }} />
                    <IonInput
                      value={username}
                      placeholder="Ej. admin, jefe_ilo, analista"
                      onIonInput={(e) => setUsername(e.detail.value!)}
                      style={{ fontSize: '0.92rem', color: '#0f172a' }}
                      required
                    />
                  </div>
                </div>

                {/* Campo Contraseña */}
                <div>
                  <label
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: '#334155',
                      display: 'block',
                      marginBottom: '6px',
                    }}
                  >
                    Contraseña
                  </label>
                  <div
                    style={{
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '0 12px',
                    }}
                  >
                    <IonIcon icon={lockClosedOutline} style={{ color: '#64748b', fontSize: '18px', marginRight: '8px' }} />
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
                  style={{
                    '--background': '#0c66e4',
                    '--border-radius': '8px',
                    margin: '8px 0 0 0',
                    fontWeight: 700,
                    height: '44px',
                    fontSize: '0.95rem',
                  } as React.CSSProperties}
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

            {/* Accesos Rápidos de Demostración por Rol */}
            <div
              style={{
                marginTop: '28px',
                paddingTop: '20px',
                borderTop: '1px solid #f1f5f9',
              }}
            >
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  color: '#64748b',
                  textTransform: 'uppercase',
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <IonIcon icon={informationCircleOutline} />
                Acceso Rápido por Rol (Postgres):
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => autofillUser('admin')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <IonIcon icon={shieldCheckmarkOutline} style={{ color: '#0c66e4', fontSize: '18px' }} />
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>Administrador</div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Steven Cañete (Acceso Total a 11 Módulos)</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 600 }}>Cargar</span>
                </button>

                <button
                  type="button"
                  onClick={() => autofillUser('jefe_ilo')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <IonIcon icon={businessOutline} style={{ color: '#059669', fontSize: '18px' }} />
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>Jefe de Terminal</div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Carlos Mendoza (Terminal Ilo / Operativo)</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 600 }}>Cargar</span>
                </button>

                <button
                  type="button"
                  onClick={() => autofillUser('analista')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <IonIcon icon={analyticsOutline} style={{ color: '#d97706', fontSize: '18px' }} />
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>Analista de Operaciones y Finanzas</div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Roberto Sánchez (Facturación, SIA, Tarifas)</div>
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#d97706', fontWeight: 600 }}>Cargar</span>
                </button>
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
