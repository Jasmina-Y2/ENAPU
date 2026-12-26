import React, { useState } from 'react';
import { IonContent, IonIcon, IonPage, IonSpinner, IonToast } from '@ionic/react';
import {
  arrowBackOutline,
  boatOutline,
  businessOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Registro: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, homeRoute, getHomeRouteForUser, registerEmpresa, registerPersona } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={homeRoute} replace />;
  }

  const [tipoCuenta, setTipoCuenta] = useState<'empresa' | 'persona'>('empresa');
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Datos de Empresa
  const [empresaForm, setEmpresaForm] = useState({
    razon_social: '',
    nombre_comercial: '',
    ruc: '',
    representante_legal: '',
    telefono: '',
    direccion_fiscal: '',
    correo: '',
    nombre_usuario: '',
    password: '',
  });

  // Datos de Persona
  const [personaForm, setPersonaForm] = useState({
    nombres_apellidos: '',
    dni: '',
    telefono: '',
    correo: '',
    nombre_usuario: '',
    password: '',
  });

  const notify = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const handleRegisterEmpresa = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await registerEmpresa(empresaForm);
    setLoading(false);

    notify(res.message);
    if (res.success) {
      setTimeout(() => navigate(getHomeRouteForUser(res.user), { replace: true }), 500);
    }
  };

  const handleRegisterPersona = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await registerPersona(personaForm);
    setLoading(false);

    notify(res.message);
    if (res.success) {
      setTimeout(() => navigate(getHomeRouteForUser(res.user), { replace: true }), 500);
    }
  };

  return (
    <IonPage className="split-page">
      <IonContent fullscreen className="ion-no-padding">
        <div className="split-screen-wrapper" style={{ padding: '28px 0 40px 0' }}>
          <div className="split-bg-top" style={{ height: '320px' }}></div>
          <div className="split-bg-bottom" style={{ top: '320px' }}></div>

          <div className="split-main-content" style={{ maxWidth: '500px' }}>
            <div className="split-header">
              <h1 className="split-title" style={{ fontSize: '1.55rem' }}>
                Crear Cuenta en SIGEP-ENAPU
              </h1>
              <p className="split-subtitle">
                Regístrate como Empresa Naviera o como Flota
              </p>
            </div>

            <div className="split-white-card" style={{ alignItems: 'stretch' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#0c66e4',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <IonIcon icon={arrowBackOutline} />
                  <span>Volver al Login</span>
                </button>
                <img src="/logo-enapu.png" alt="ENAPU S.A." style={{ height: '30px', objectFit: 'contain' }} />
              </div>

              {/* Selector de Tipo de Cuenta */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  marginBottom: '18px',
                }}
              >
                <button
                  type="button"
                  onClick={() => setTipoCuenta('empresa')}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: tipoCuenta === 'empresa' ? '2px solid #0c66e4' : '1px solid #e2e8f0',
                    background: tipoCuenta === 'empresa' ? '#eff6ff' : '#f8fafc',
                    color: tipoCuenta === 'empresa' ? '#0c66e4' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={businessOutline} style={{ fontSize: '20px' }} />
                  <span>Soy Empresa</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTipoCuenta('persona')}
                  style={{
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: tipoCuenta === 'persona' ? '2px solid #0c66e4' : '1px solid #e2e8f0',
                    background: tipoCuenta === 'persona' ? '#eff6ff' : '#f8fafc',
                    color: tipoCuenta === 'persona' ? '#0c66e4' : '#475569',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={boatOutline} style={{ fontSize: '20px' }} />
                  <span>Flota</span>
                </button>
              </div>

              {tipoCuenta === 'empresa' ? (
                <form onSubmit={handleRegisterEmpresa} className="split-form" style={{ gap: '10px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                    Datos Obligatorios de la Empresa
                  </div>

                  <div className="split-input-box">
                    <input
                      type="text"
                      className="split-input-field"
                      placeholder="Razón Social * (Ej: Naviera del Sur S.A.C.)"
                      value={empresaForm.razon_social}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, razon_social: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="split-input-box">
                      <input
                        type="text"
                        maxLength={11}
                        className="split-input-field"
                        placeholder="RUC * (11 dígitos)"
                        value={empresaForm.ruc}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, ruc: e.target.value.replace(/\D/g, '') })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="text"
                        className="split-input-field"
                        placeholder="Nombre Comercial"
                        value={empresaForm.nombre_comercial}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, nombre_comercial: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="split-input-box">
                    <input
                      type="text"
                      className="split-input-field"
                      placeholder="Representante Legal *"
                      value={empresaForm.representante_legal}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, representante_legal: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="split-input-box">
                      <input
                        type="tel"
                        className="split-input-field"
                        placeholder="Teléfono Corporativo *"
                        value={empresaForm.telefono}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, telefono: e.target.value })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="email"
                        className="split-input-field"
                        placeholder="Correo Corporativo *"
                        value={empresaForm.correo}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, correo: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="split-input-box">
                    <input
                      type="text"
                      className="split-input-field"
                      placeholder="Dirección Fiscal *"
                      value={empresaForm.direccion_fiscal}
                      onChange={(e) => setEmpresaForm({ ...empresaForm, direccion_fiscal: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="split-input-box">
                      <input
                        type="text"
                        className="split-input-field"
                        placeholder="Usuario de acceso *"
                        value={empresaForm.nombre_usuario}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, nombre_usuario: e.target.value })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="password"
                        className="split-input-field"
                        placeholder="Contraseña *"
                        value={empresaForm.password}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, password: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="split-login-btn" style={{ marginTop: '6px' }}>
                    {loading ? <IonSpinner name="crescent" color="light" /> : 'Crear Cuenta de Empresa'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterPersona} className="split-form" style={{ gap: '10px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                    Datos de Flota
                  </div>

                  <div className="split-input-box">
                    <input
                      type="text"
                      className="split-input-field"
                      placeholder="Nombres y Apellidos *"
                      value={personaForm.nombres_apellidos}
                      onChange={(e) => setPersonaForm({ ...personaForm, nombres_apellidos: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="split-input-box">
                      <input
                        type="text"
                        maxLength={12}
                        className="split-input-field"
                        placeholder="DNI / Documento *"
                        value={personaForm.dni}
                        onChange={(e) => setPersonaForm({ ...personaForm, dni: e.target.value })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="tel"
                        className="split-input-field"
                        placeholder="Teléfono *"
                        value={personaForm.telefono}
                        onChange={(e) => setPersonaForm({ ...personaForm, telefono: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="split-input-box">
                    <input
                      type="email"
                      className="split-input-field"
                      placeholder="Correo electrónico *"
                      value={personaForm.correo}
                      onChange={(e) => setPersonaForm({ ...personaForm, correo: e.target.value })}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="split-input-box">
                      <input
                        type="text"
                        className="split-input-field"
                        placeholder="Usuario *"
                        value={personaForm.nombre_usuario}
                        onChange={(e) => setPersonaForm({ ...personaForm, nombre_usuario: e.target.value })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="password"
                        className="split-input-field"
                        placeholder="Contraseña *"
                        value={personaForm.password}
                        onChange={(e) => setPersonaForm({ ...personaForm, password: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="split-login-btn" style={{ marginTop: '6px' }}>
                    {loading ? (
                      <IonSpinner name="crescent" color="light" />
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <IonIcon icon={checkmarkCircleOutline} />
                        <span>Crear Cuenta</span>
                      </span>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2600}
          position="bottom"
          color="primary"
        />
      </IonContent>
    </IonPage>
  );
};

export default Registro;
