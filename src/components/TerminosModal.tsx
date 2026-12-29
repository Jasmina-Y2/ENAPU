import React from 'react';
import { IonIcon, IonModal } from '@ionic/react';
import { closeOutline, documentTextOutline, openOutline } from 'ionicons/icons';
import { useLanguage } from '../context/LanguageContext';

export const TERMINOS_URL = 'https://app.homero.live/terminos.html';
export const TERMINOS_ACCEPTED_KEY = 'enapu_terms_accepted';

interface TerminosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TerminosModal: React.FC<TerminosModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  return (
    <IonModal
      isOpen={isOpen}
      onDidDismiss={onClose}
      style={
        {
          '--width': '100%',
          '--height': '100%',
          '--max-width': '100%',
          '--max-height': '100%',
          '--border-radius': '0px',
        } as React.CSSProperties
      }
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          background: '#0a0a0a',
          paddingTop: 'var(--ion-safe-area-top, 0px)',
          paddingBottom: 'var(--ion-safe-area-bottom, 0px)',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            padding: '12px 16px',
            background: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <IonIcon icon={documentTextOutline} style={{ fontSize: '20px', color: '#1e60eb', flexShrink: 0 }} />
            <span
              style={{
                fontSize: '0.95rem',
                fontWeight: 700,
                color: '#0f172a',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {t('Términos y Política de Privacidad', 'Terms & Privacy Policy')}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <a
              href={TERMINOS_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px 10px',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#1e60eb',
                fontSize: '0.76rem',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              <span>{t('Abrir web', 'Open web')}</span>
              <IonIcon icon={openOutline} style={{ fontSize: '14px' }} />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label={t('Cerrar', 'Close')}
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#475569',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={closeOutline} style={{ fontSize: '20px' }} />
            </button>
          </div>
        </div>

        <iframe
          src={TERMINOS_URL}
          title="Términos del Servicio y Política de Privacidad"
          style={{
            flex: 1,
            width: '100%',
            border: 'none',
            background: '#0a0a0a',
          }}
        />
      </div>
    </IonModal>
  );
};

interface TerminosCheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  onOpenModal: () => void;
}

export const TerminosCheckbox: React.FC<TerminosCheckboxProps> = ({
  checked,
  onChange,
  onOpenModal,
}) => {
  const { t } = useLanguage();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '8px',
        margin: '4px 0 2px',
        textAlign: 'left',
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="split-checkbox"
        style={{ marginTop: '2px', flexShrink: 0 }}
        aria-label={t('Aceptar términos y política de privacidad', 'Accept terms and privacy policy')}
      />
      <span style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.4 }}>
        {t('Acepto los', 'I accept the')}{' '}
        <button
          type="button"
          onClick={onOpenModal}
          style={{
            background: 'transparent',
            border: 'none',
            padding: 0,
            color: '#1e60eb',
            fontWeight: 700,
            fontSize: '0.78rem',
            textDecoration: 'underline',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          {t('Términos del Servicio y Política de Privacidad', 'Terms of Service and Privacy Policy')}
        </button>
      </span>
    </div>
  );
};
