import React, { useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  checkmarkCircleOutline,
  colorPaletteOutline,
  globeOutline,
  moonOutline,
  refreshOutline,
  settingsOutline,
  sunnyOutline,
} from 'ionicons/icons';
import { useLanguage } from '../context/LanguageContext';
import {
  ROLE_COLOR_PRESETS,
  RoleColorGroup,
  RoleColorMap,
  useTheme,
} from '../context/ThemeContext';

const ROLE_ROWS: Array<{
  key: RoleColorGroup;
  titleEs: string;
  titleEn: string;
  descEs: string;
  descEn: string;
}> = [
  {
    key: 'admin',
    titleEs: 'Administrador',
    titleEn: 'Administrator',
    descEs: 'Cuenta principal de administración',
    descEn: 'Main administration account',
  },
  {
    key: 'enapu',
    titleEs: 'Empleados ENAPU',
    titleEn: 'ENAPU Staff',
    descEs: 'Jefes de terminal, operadores, supervisores y analistas',
    descEn: 'Terminal managers, operators, supervisors, and analysts',
  },
  {
    key: 'empresa',
    titleEs: 'Empresas Navieras',
    titleEn: 'Shipping Companies',
    descEs: 'Clientes corporativos afiliados',
    descEn: 'Affiliated corporate clients',
  },
  {
    key: 'flota',
    titleEs: 'Flotas y Armadores',
    titleEn: 'Fleets & Shipowners',
    descEs: 'Embarcaciones y representantes de flota',
    descEn: 'Vessels and fleet representatives',
  },
];

const Configuracion: React.FC = () => {
  const {
    theme,
    isDark,
    setTheme,
    roleColors,
    activeRoleGroup,
    activePrimaryColor,
    canCustomizeRoleColors,
    savingRoleColors,
    updateRoleColors,
    resetRoleColors,
  } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const notificar = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const handleSelectRoleColor = async (group: RoleColorGroup, hex: string) => {
    if (!canCustomizeRoleColors) return;
    const next: RoleColorMap = { ...roleColors, [group]: hex };
    const saved = await updateRoleColors(next);
    notificar(
      saved
        ? t('Color por rol guardado en el sistema.', 'Role color saved.')
        : t('Color aplicado localmente.', 'Color applied locally.')
    );
  };

  const handleResetColors = async () => {
    if (!canCustomizeRoleColors) return;
    await resetRoleColors();
    notificar(t('Colores por rol restablecidos.', 'Role colors reset.'));
  };

  const cardSurface = isDark ? '#111827' : '#ffffff';
  const cardBorder = isDark ? '#1e293b' : '#e2e8f0';
  const subtleBg = isDark ? '#1e293b' : '#f8fafc';
  const titleColor = isDark ? '#f1f5f9' : '#0f172a';
  const subColor = isDark ? '#94a3b8' : '#64748b';

  const activeRoleLabel = ROLE_ROWS.find((r) => r.key === activeRoleGroup);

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
            maxWidth: '780px',
            margin: '0 auto',
            padding: '8px 4px 48px',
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
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  background: 'var(--enapu-primary-soft)',
                  border: '1px solid var(--enapu-primary-border)',
                  color: 'var(--enapu-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '21px',
                  flexShrink: 0,
                }}
              >
                <IonIcon icon={settingsOutline} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: titleColor }}>
                  {t('Personalización y Preferencias', 'Personalization & Preferences')}
                </h1>
                <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: subColor }}>
                  {t(
                    'Ajusta la apariencia visual y el idioma del sistema.',
                    'Configure visual appearance and system language.'
                  )}
                </p>
              </div>
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '999px',
                background: subtleBg,
                border: `1px solid ${cardBorder}`,
                fontSize: '0.76rem',
                fontWeight: 700,
                color: titleColor,
              }}
            >
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  background: activePrimaryColor,
                  display: 'inline-block',
                }}
              />
              <span>
                {activeRoleLabel ? t(activeRoleLabel.titleEs, activeRoleLabel.titleEn) : ''}
              </span>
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
                  style={{ fontSize: '20px', color: 'var(--enapu-primary)' }}
                />
                <div style={{ fontSize: '0.96rem', fontWeight: 700, color: titleColor }}>
                  {t('Tema Claro y Oscuro', 'Light & Dark Theme')}
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'var(--enapu-primary-soft)',
                  color: 'var(--enapu-primary)',
                  border: '1px solid var(--enapu-primary-border)',
                }}
              >
                {theme === 'dark' ? t('Oscuro', 'Dark') : t('Claro', 'Light')}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setTheme('light')}
                style={{
                  textAlign: 'left',
                  padding: '14px',
                  borderRadius: '12px',
                  border: theme === 'light' ? '2px solid var(--enapu-primary)' : `1px solid ${cardBorder}`,
                  background: theme === 'light' ? 'var(--enapu-primary-soft)' : subtleBg,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div
                  style={{
                    height: '52px',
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
                    <span style={{ width: '48%', height: '8px', borderRadius: '4px', background: activePrimaryColor }} />
                    <span style={{ width: '16px', height: '8px', borderRadius: '4px', background: '#cbd5e1' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span style={{ flex: 1, height: '16px', borderRadius: '4px', background: '#ffffff', border: '1px solid #e2e8f0' }} />
                    <span style={{ flex: 1, height: '16px', borderRadius: '4px', background: '#ffffff', border: '1px solid #e2e8f0' }} />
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
                    <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '20px', color: 'var(--enapu-primary)' }} />
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                style={{
                  textAlign: 'left',
                  padding: '14px',
                  borderRadius: '12px',
                  border: theme === 'dark' ? '2px solid var(--enapu-primary)' : `1px solid ${cardBorder}`,
                  background: theme === 'dark' ? 'var(--enapu-primary-soft)' : subtleBg,
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div
                  style={{
                    height: '52px',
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
                    <span style={{ width: '48%', height: '8px', borderRadius: '4px', background: activePrimaryColor }} />
                    <span style={{ width: '16px', height: '8px', borderRadius: '4px', background: '#475569' }} />
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span style={{ flex: 1, height: '16px', borderRadius: '4px', background: '#111827', border: '1px solid #334155' }} />
                    <span style={{ flex: 1, height: '16px', borderRadius: '4px', background: '#111827', border: '1px solid #334155' }} />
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
                    <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '20px', color: 'var(--enapu-primary)' }} />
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
                <IonIcon icon={globeOutline} style={{ fontSize: '20px', color: 'var(--enapu-primary)' }} />
                <div style={{ fontSize: '0.96rem', fontWeight: 700, color: titleColor }}>
                  {t('Idioma de la Aplicación', 'Application Language')}
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: 'var(--enapu-primary-soft)',
                  color: 'var(--enapu-primary)',
                  border: '1px solid var(--enapu-primary-border)',
                }}
              >
                {language === 'en' ? 'EN' : 'ES'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setLanguage('es')}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: language === 'es' ? '2px solid var(--enapu-primary)' : `1px solid ${cardBorder}`,
                  background: language === 'es' ? 'var(--enapu-primary-soft)' : subtleBg,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: cardSurface,
                      border: `1px solid ${cardBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      color: 'var(--enapu-primary)',
                    }}
                  >
                    ES
                  </span>
                  <div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: titleColor }}>Español</div>
                    <div style={{ fontSize: '0.76rem', color: subColor }}>Perú</div>
                  </div>
                </div>
                {language === 'es' && (
                  <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '20px', color: 'var(--enapu-primary)' }} />
                )}
              </button>

              <button
                type="button"
                onClick={() => setLanguage('en')}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  border: language === 'en' ? '2px solid var(--enapu-primary)' : `1px solid ${cardBorder}`,
                  background: language === 'en' ? 'var(--enapu-primary-soft)' : subtleBg,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: cardSurface,
                      border: `1px solid ${cardBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      fontWeight: 800,
                      color: 'var(--enapu-primary)',
                    }}
                  >
                    EN
                  </span>
                  <div>
                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: titleColor }}>English</div>
                    <div style={{ fontSize: '0.76rem', color: subColor }}>United States</div>
                  </div>
                </div>
                {language === 'en' && (
                  <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '20px', color: 'var(--enapu-primary)' }} />
                )}
              </button>
            </div>
          </div>

          {/* 3. Colores Base por Rol (EXCLUSIVO ADMINISTRADOR) */}
          {canCustomizeRoleColors && (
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
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <IonIcon icon={colorPaletteOutline} style={{ fontSize: '20px', color: 'var(--enapu-primary)' }} />
                  <div>
                    <div style={{ fontSize: '0.96rem', fontWeight: 700, color: titleColor }}>
                      {t('Color Base por Rol (Administrador)', 'Primary Color by Role (Admin)')}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: subColor }}>
                      {t(
                        'Asigna el color primario que verá cada rol al ingresar al sistema.',
                        'Assign the primary color each role sees when signing in.'
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={savingRoleColors}
                  onClick={() => void handleResetColors()}
                  style={{
                    padding: '6px 11px',
                    borderRadius: '8px',
                    border: `1px solid ${cardBorder}`,
                    background: subtleBg,
                    color: titleColor,
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={refreshOutline} style={{ fontSize: '14px' }} />
                  <span>{t('Restablecer', 'Reset')}</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {ROLE_ROWS.map((row) => {
                  const currentHex = roleColors[row.key];
                  return (
                    <div
                      key={row.key}
                      style={{
                        background: subtleBg,
                        border: `1px solid ${cardBorder}`,
                        borderRadius: '12px',
                        padding: '12px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '180px' }}>
                        <span
                          data-color-swatch="true"
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '6px',
                            background: currentHex,
                            border: '2px solid rgba(255,255,255,0.6)',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: titleColor }}>
                            {t(row.titleEs, row.titleEn)}
                          </div>
                          <div style={{ fontSize: '0.73rem', color: subColor }}>
                            {t(row.descEs, row.descEn)}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        {ROLE_COLOR_PRESETS.map((preset) => {
                          const selected = currentHex.toLowerCase() === preset.hex.toLowerCase();
                          return (
                              <button
                                key={preset.hex}
                                type="button"
                                data-color-swatch="true"
                                title={t(preset.labelEs, preset.labelEn)}
                              disabled={savingRoleColors}
                              onClick={() => void handleSelectRoleColor(row.key, preset.hex)}
                              style={{
                                width: '26px',
                                height: '26px',
                                borderRadius: '999px',
                                background: preset.hex,
                                border: selected ? `3px solid ${titleColor}` : '2px solid transparent',
                                boxShadow: selected ? '0 0 0 2px rgba(255,255,255,0.7) inset' : '0 1px 3px rgba(0,0,0,0.2)',
                                cursor: 'pointer',
                                padding: 0,
                              }}
                            />
                          );
                        })}

                        <label
                          title={t('Color personalizado', 'Custom color')}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '3px 8px',
                            borderRadius: '8px',
                            border: `1px solid ${cardBorder}`,
                            background: cardSurface,
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: titleColor,
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="color"
                            value={currentHex}
                            disabled={savingRoleColors}
                            onChange={(e) => void handleSelectRoleColor(row.key, e.target.value)}
                            style={{
                              width: '18px',
                              height: '18px',
                              border: 'none',
                              padding: 0,
                              background: 'transparent',
                              cursor: 'pointer',
                            }}
                          />
                          <span>{currentHex.toUpperCase()}</span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2000}
          position="bottom"
        />
      </IonContent>
    </IonPage>
  );
};

export default Configuracion;
