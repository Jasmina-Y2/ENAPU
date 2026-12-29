import React, { useState } from 'react';
import { IonContent, IonIcon, IonPage, IonSpinner, IonToast } from '@ionic/react';
import {
  arrowBackOutline,
  boatOutline,
  businessOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  TERMINOS_ACCEPTED_KEY,
  TerminosCheckbox,
  TerminosModal,
} from '../components/TerminosModal';
import { useAuth } from '../context/AuthContext';
import { LanguageTogglePill, useLanguage } from '../context/LanguageContext';
import './Login.css';

const Registro: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, homeRoute, getHomeRouteForUser, registerEmpresa, registerPersona } = useAuth();
  const { t } = useLanguage();

  if (isAuthenticated) {
    return <Navigate to={homeRoute} replace />;
  }

  const [tipoCuenta, setTipoCuenta] = useState<'empresa' | 'persona'>('empresa');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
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
    if (!acceptTerms) {
      notify(
        t(
          'Debes aceptar los Términos del Servicio y Política de Privacidad para crear tu cuenta',
          'You must accept the Terms of Service and Privacy Policy to create your account'
        )
      );
      return;
    }
    setLoading(true);
    const res = await registerEmpresa(empresaForm);
    setLoading(false);

    notify(res.message);
    if (res.success) {
      try {
        localStorage.setItem(TERMINOS_ACCEPTED_KEY, 'true');
      } catch {}
      setTimeout(() => navigate(getHomeRouteForUser(res.user), { replace: true }), 500);
    }
  };

  const handleRegisterPersona = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptTerms) {
      notify(
        t(
          'Debes aceptar los Términos del Servicio y Política de Privacidad para crear tu cuenta',
          'You must accept the Terms of Service and Privacy Policy to create your account'
        )
      );
      return;
    }
    setLoading(true);
    const res = await registerPersona(personaForm);
    setLoading(false);

    notify(res.message);
    if (res.success) {
      try {
        localStorage.setItem(TERMINOS_ACCEPTED_KEY, 'true');
      } catch {}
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
            <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
              <LanguageTogglePill variant="dark" />
            </div>
            <div className="split-header">
              <h1 className="split-title" style={{ fontSize: '1.55rem' }}>
                {t('Crear Cuenta en SIGEP-ENAPU', 'Create SIGEP-ENAPU Account')}
              </h1>
              <p className="split-subtitle">
                {t('Regístrate como Empresa Naviera o como Flota', 'Register as a Shipping Company or Fleet')}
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
                  <span>{t('Volver al Login', 'Back to Login')}</span>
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
                  <span>{t('Soy Empresa', 'Company')}</span>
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
                  <span>{t('Flota', 'Fleet')}</span>
                </button>
              </div>

              {tipoCuenta === 'empresa' ? (
                <form onSubmit={handleRegisterEmpresa} className="split-form" style={{ gap: '10px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                    {t('Datos Obligatorios de la Empresa', 'Required Company Information')}
                  </div>

                  <div className="split-input-box">
                    <input
                      type="text"
                      className="split-input-field"
                      placeholder={t('Razón Social * (Ej: Naviera del Sur S.A.C.)', 'Legal Name * (e.g. Naviera del Sur S.A.C.)')}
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
                        placeholder={t('RUC * (11 dígitos)', 'Tax ID / RUC * (11 digits)')}
                        value={empresaForm.ruc}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, ruc: e.target.value.replace(/\D/g, '') })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="text"
                        className="split-input-field"
                        placeholder={t('Nombre Comercial', 'Trade Name')}
                        value={empresaForm.nombre_comercial}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, nombre_comercial: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="split-input-box">
                    <input
                      type="text"
                      className="split-input-field"
                      placeholder={t('Representante Legal *', 'Legal Representative *')}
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
                        placeholder={t('Teléfono Corporativo *', 'Corporate Phone *')}
                        value={empresaForm.telefono}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, telefono: e.target.value })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="email"
                        className="split-input-field"
                        placeholder={t('Correo Corporativo *', 'Corporate Email *')}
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
                      placeholder={t('Dirección Fiscal *', 'Fiscal Address *')}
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
                        placeholder={t('Usuario de acceso *', 'Username *')}
                        value={empresaForm.nombre_usuario}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, nombre_usuario: e.target.value })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="password"
                        className="split-input-field"
                        placeholder={t('Contraseña *', 'Password *')}
                        value={empresaForm.password}
                        onChange={(e) => setEmpresaForm({ ...empresaForm, password: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <TerminosCheckbox
                    checked={acceptTerms}
                    onChange={setAcceptTerms}
                    onOpenModal={() => setShowTermsModal(true)}
                  />

                  <button type="submit" disabled={loading} className="split-login-btn" style={{ marginTop: '6px' }}>
                    {loading ? <IonSpinner name="crescent" color="light" /> : t('Crear Cuenta de Empresa', 'Create Company Account')}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegisterPersona} className="split-form" style={{ gap: '10px' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                    {t('Datos de Flota', 'Fleet Information')}
                  </div>

                  <div className="split-input-box">
                    <input
                      type="text"
                      className="split-input-field"
                      placeholder={t('Nombres y Apellidos *', 'Full Name *')}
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
                        placeholder={t('DNI / Documento *', 'National ID / Document *')}
                        value={personaForm.dni}
                        onChange={(e) => setPersonaForm({ ...personaForm, dni: e.target.value })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="tel"
                        className="split-input-field"
                        placeholder={t('Teléfono *', 'Phone *')}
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
                      placeholder={t('Correo electrónico *', 'Email *')}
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
                        placeholder={t('Usuario *', 'Username *')}
                        value={personaForm.nombre_usuario}
                        onChange={(e) => setPersonaForm({ ...personaForm, nombre_usuario: e.target.value })}
                        required
                      />
                    </div>
                    <div className="split-input-box">
                      <input
                        type="password"
                        className="split-input-field"
                        placeholder={t('Contraseña *', 'Password *')}
                        value={personaForm.password}
                        onChange={(e) => setPersonaForm({ ...personaForm, password: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <TerminosCheckbox
                    checked={acceptTerms}
                    onChange={setAcceptTerms}
                    onOpenModal={() => setShowTermsModal(true)}
                  />

                  <button type="submit" disabled={loading} className="split-login-btn" style={{ marginTop: '6px' }}>
                    {loading ? (
                      <IonSpinner name="crescent" color="light" />
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <IonIcon icon={checkmarkCircleOutline} />
                        <span>{t('Crear Cuenta', 'Create Account')}</span>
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

        <TerminosModal
          isOpen={showTermsModal}
          onClose={() => setShowTermsModal(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Registro;
