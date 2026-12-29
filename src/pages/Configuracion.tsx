import React from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import {
  checkmarkCircleOutline,
  globeOutline,
  moonOutline,
  settingsOutline,
  sunnyOutline,
} from 'ionicons/icons';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const Configuracion: React.FC = () => {
  const { theme, isDark, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  const cardSurface = isDark ? '#111827' : '#ffffff';
  const cardBorder = isDark ? '#1e293b' : '#e2e8f0';
  const subtleBg = isDark ? '#1e293b' : '#f8fafc';
  const titleColor = isDark ? '#f1f5f9' : '#0f172a';
  const subColor = isDark ? '#94a3b8' : '#64748b';

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Tema e Idioma', 'Theme & Language')}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div
          style={{
            maxWidth: '760px',
            margin: '0 auto',
            padding: '8px 4px 40px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Cabecera */}
          <div
            style={{
              background: cardSurface,
              border: `1px solid ${cardBorder}`,
              borderRadius: '14px',
              padding: '18px 20px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: isDark ? 'rgba(37, 99, 235, 0.2)' : '#eff6ff',
                border: `1px solid ${isDark ? '#1d4ed8' : '#bfdbfe'}`,
                color: isDark ? '#60a5fa' : '#0c66e4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                flexShrink: 0,
              }}
            >
              <IonIcon icon={settingsOutline} />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: titleColor }}>
                {t('Configuración de Preferencias', 'Preferences Settings')}
              </h1>
              <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: subColor }}>
                {t(
                  'Elige el tema visual e idioma para toda la plataforma ENAPU.',
                  'Choose the visual theme and language for the entire ENAPU platform.'
                )}
              </p>
            </div>
          </div>

          {/* 1. Apariencia: Tema Claro y Tema Oscuro */}
          <div
            style={{
              background: cardSurface,
              border: `1px solid ${cardBorder}`,
              borderRadius: '14px',
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IonIcon
                  icon={isDark ? moonOutline : sunnyOutline}
                  style={{ fontSize: '20px', color: isDark ? '#60a5fa' : '#0c66e4' }}
                />
                <div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, color: titleColor }}>
                    {t('Apariencia de la Interfaz', 'Interface Appearance')}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: subColor }}>
                    {t(
                      'Cambia al instante entre tema claro y tema oscuro.',
                      'Switch instantly between light theme and dark theme.'
                    )}
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: isDark ? '#1e293b' : '#eff6ff',
                  color: isDark ? '#93c5fd' : '#0c66e4',
                  border: `1px solid ${isDark ? '#334155' : '#bfdbfe'}`,
                }}
              >
                {theme === 'dark' ? t('Oscuro', 'Dark') : t('Claro', 'Light')}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              {/* Opción Tema Claro */}
              <button
                type="button"
                onClick={() => setTheme('light')}
                style={{
                  textAlign: 'left',
                  padding: '14px',
                  borderRadius: '12px',
                  border: theme === 'light' ? '2px solid #0c66e4' : `1px solid ${cardBorder}`,
                  background: theme === 'light' ? (isDark ? '#1e293b' : '#eff6ff') : subtleBg,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  transition: 'all 0.15s ease',
                }}
              >
                {/* Mini vista previa Claro */}
                <div
                  style={{
                    height: '58px',
                    borderRadius: '8px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ width: '48%', height: '8px', borderRadius: '4px', background: '#0c66e4' }} />
                    <span style={{ width: '16px', height: '8px', borderRadius: '4px', background: '#cbd5e1' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span style={{ flex: 1, height: '18px', borderRadius: '4px', background: '#ffffff', border: '1px solid #e2e8f0' }} />
                    <span style={{ flex: 1, height: '18px', borderRadius: '4px', background: '#ffffff', border: '1px solid #e2e8f0' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <IonIcon icon={sunnyOutline} style={{ fontSize: '18px', color: '#f59e0b' }} />
                    <span style={{ fontSize: '0.9rem', fontWeight: 700, color: titleColor }}>
                      {t('Tema Claro', 'Light Theme')}
                    </span>
                  </div>
                  {theme === 'light' && (
                    <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '20px', color: '#0c66e4' }} />
                  )}
                </div>
              </button>

              {/* Opción Tema Oscuro */}
              <button
                type="button"
                onClick={() => setTheme('dark')}
                style={{
                  textAlign: 'left',
                  padding: '14px',
                  borderRadius: '12px',
                  border: theme === 'dark' ? '2px solid #3b82f6' : `1px solid ${cardBorder}`,
                  background: theme === 'dark' ? '#1e293b' : subtleBg,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  transition: 'all 0.15s ease',
                }}
              >
                {/* Mini vista previa Oscuro */}
                <div
                  style={{
                    height: '58px',
                    borderRadius: '8px',
                    background: '#0b1120',
                    border: '1px solid #334155',
                    padding: '8px 10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ width: '48%', height: '8px', borderRadius: '4px', background: '#3b82f6' }} />
                    <span style={{ width: '16px', height: '8px', borderRadius: '4px', background: '#475569' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span style={{ flex: 1, height: '18px', borderRadius: '4px', background: '#111827', border: '1px solid #334155' }} />
                    <span style={{ flex: 1, height: '18px', borderRadius: '4px', background: '#111827', border: '1px solid #334155' }} />
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <IonIcon icon={moonOutline} style={{ fontSize: '18px', color: '#60a5fa' }} />
                    <span style={{ fontSize: '0.9rem', fontWeight: 700, color: titleColor }}>
                      {t('Tema Oscuro', 'Dark Theme')}
                    </span>
                  </div>
                  {theme === 'dark' && (
                    <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '20px', color: '#60a5fa' }} />
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* 2. Idioma de la Aplicación */}
          <div
            style={{
              background: cardSurface,
              border: `1px solid ${cardBorder}`,
              borderRadius: '14px',
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IonIcon
                  icon={globeOutline}
                  style={{ fontSize: '20px', color: isDark ? '#60a5fa' : '#0c66e4' }}
                />
                <div>
                  <div style={{ fontSize: '0.96rem', fontWeight: 700, color: titleColor }}>
                    {t('Idioma de la Aplicación', 'Application Language')}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: subColor }}>
                    {t(
                      'Selecciona el idioma principal para menús, formularios y reportes.',
                      'Select the main language for menus, forms, and reports.'
                    )}
                  </div>
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: isDark ? '#1e293b' : '#eff6ff',
                  color: isDark ? '#93c5fd' : '#0c66e4',
                  border: `1px solid ${isDark ? '#334155' : '#bfdbfe'}`,
                }}
              >
                {language === 'en' ? 'EN' : 'ES'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              {/* Español */}
              <button
                type="button"
                onClick={() => setLanguage('es')}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: language === 'es' ? '2px solid #0c66e4' : `1px solid ${cardBorder}`,
                  background: language === 'es' ? (isDark ? '#1e293b' : '#eff6ff') : subtleBg,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: isDark ? '#0f172a' : '#ffffff',
                      border: `1px solid ${cardBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      color: isDark ? '#93c5fd' : '#0c66e4',
                    }}
                  >
                    ES
                  </span>
                  <div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: titleColor }}>
                      Español
                    </div>
                    <div style={{ fontSize: '0.76rem', color: subColor }}>
                      {t('Perú • Idioma predeterminado', 'Peru • Default language')}
                    </div>
                  </div>
                </div>
                {language === 'es' && (
                  <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '20px', color: isDark ? '#60a5fa' : '#0c66e4' }} />
                )}
              </button>

              {/* English */}
              <button
                type="button"
                onClick={() => setLanguage('en')}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: language === 'en' ? '2px solid #0c66e4' : `1px solid ${cardBorder}`,
                  background: language === 'en' ? (isDark ? '#1e293b' : '#eff6ff') : subtleBg,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: isDark ? '#0f172a' : '#ffffff',
                      border: `1px solid ${cardBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      color: isDark ? '#93c5fd' : '#0c66e4',
                    }}
                  >
                    EN
                  </span>
                  <div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: titleColor }}>
                      English
                    </div>
                    <div style={{ fontSize: '0.76rem', color: subColor }}>
                      {t('Interfaz completa en inglés', 'Full English interface')}
                    </div>
                  </div>
                </div>
                {language === 'en' && (
                  <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '20px', color: isDark ? '#60a5fa' : '#0c66e4' }} />
                )}
              </button>
            </div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Configuracion;
