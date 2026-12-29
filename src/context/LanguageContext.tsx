import React, { createContext, useContext, useEffect, useState } from 'react';
import { translateEsToEn } from '../i18n/esToEn';

export type AppLanguage = 'es' | 'en';

export const LANG_STORAGE_KEY = 'sigep_enapu_language_v1';

interface LanguageContextType {
  language: AppLanguage;
  isEn: boolean;
  setLanguage: (lang: AppLanguage) => void;
  toggleLanguage: () => void;
  t: (es: string, en: string) => string;
  tr: (esText: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'es',
  isEn: false,
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (es) => es,
  tr: (esText) => esText,
});

export function readStoredLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'es') {
      return saved;
    }
  } catch {
    // Ignorar error de almacenamiento
  }
  return 'es';
}

export function trMsg(es: string, en?: string): string {
  const lang = readStoredLanguage();
  if (lang !== 'en') return es;
  return en || translateEsToEn(es);
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(readStoredLanguage);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignorar error de almacenamiento
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'es' ? 'en' : 'es');
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = (es: string, en: string) => (language === 'en' ? en : es);
  const tr = (esText: string) => (language === 'en' ? translateEsToEn(esText) : esText);

  return (
    <LanguageContext.Provider
      value={{
        language,
        isEn: language === 'en',
        setLanguage,
        toggleLanguage,
        t,
        tr,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

interface LanguageTogglePillProps {
  variant?: 'light' | 'dark';
  fullWidth?: boolean;
}

export const LanguageTogglePill: React.FC<LanguageTogglePillProps> = ({
  variant = 'light',
  fullWidth = false,
}) => {
  const { language, setLanguage } = useLanguage();
  const isDark = variant === 'dark';

  return (
    <div
      role="group"
      aria-label={language === 'en' ? 'Select language' : 'Seleccionar idioma'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '3px',
        borderRadius: '999px',
        background: isDark ? 'rgba(255, 255, 255, 0.16)' : '#f1f5f9',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.28)' : '1px solid #e2e8f0',
        gap: '2px',
        width: fullWidth ? '100%' : 'auto',
      }}
    >
      {(['es', 'en'] as const).map((code) => {
        const active = language === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLanguage(code)}
            style={{
              flex: fullWidth ? 1 : undefined,
              border: 'none',
              borderRadius: '999px',
              padding: '5px 10px',
              fontSize: '0.73rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              background: active
                ? isDark
                  ? '#ffffff'
                  : '#0c66e4'
                : 'transparent',
              color: active
                ? isDark
                  ? '#0c66e4'
                  : '#ffffff'
                : isDark
                  ? 'rgba(255, 255, 255, 0.9)'
                  : '#475569',
            }}
          >
            {code === 'es' ? 'ES · Español' : 'EN · English'}
          </button>
        );
      })}
    </div>
  );
};
