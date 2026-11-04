import React, { useState } from 'react';
import { IonButtons, IonMenuButton } from '@ionic/react';
import {
  schoolOutline,
  chatbubbleOutline,
  notificationsOutline,
  briefcaseOutline,
  settingsOutline,
  closeOutline,
  informationCircle,
} from 'ionicons/icons';
import { IonIcon } from '@ionic/react';

interface UnityHeaderProps {
  onDismissBanner?: () => void;
}

export const UnityHeader: React.FC<UnityHeaderProps> = () => {
  const [showBanner, setShowBanner] = useState<boolean>(true);

  return (
    <div>
      {/* 1. Barra de Ventana Superior (Exacta a Unity Hub) */}
      <div className="unity-top-window-bar">
        <div className="unity-window-left">
          <IonButtons slot="start" style={{ display: 'inline-flex' }}>
            <IonMenuButton style={{ color: '#ffffff', minHeight: 'auto', padding: 0 }} />
          </IonButtons>
          <div className="unity-window-logo">
            <span style={{ fontSize: '1.2rem', color: '#ffffff' }}>⬡</span>
            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Hub</span>
            <span style={{ fontSize: '0.75rem', color: '#666' }}>⧉</span>
          </div>
        </div>

        <div className="unity-window-right">
          <IonIcon icon={schoolOutline} className="unity-window-icon" title="Aprender" />
          <IonIcon icon={chatbubbleOutline} className="unity-window-icon" title="Feedback" />
          <IonIcon icon={notificationsOutline} className="unity-window-icon" title="Notificaciones" />
          <IonIcon icon={briefcaseOutline} className="unity-window-icon" title="Asset Store" />
          <IonIcon icon={settingsOutline} className="unity-window-icon" title="Configuración" />
          <div className="unity-avatar-badge" title="MATEQUILLA811 (Yasmin)">
            M
          </div>
          <span style={{ color: '#555', margin: '0 4px' }}>|</span>
          <span className="unity-window-icon" style={{ fontSize: '13px' }}>—</span>
          <span className="unity-window-icon" style={{ fontSize: '13px' }}>□</span>
          <span className="unity-window-icon" style={{ fontSize: '13px' }}>✕</span>
        </div>
      </div>

      {/* 2. Banner de Información Azul (Exacto a Unity Hub) */}
      {showBanner && (
        <div className="unity-info-banner">
          <div className="unity-banner-content">
            <IonIcon icon={informationCircle} style={{ fontSize: '18px', color: '#38a1ff' }} />
            <span>
              <strong>Developer Data Framework:</strong> Recolección activa con la API en Deno Deploy (Neon PostgreSQL) para optimización avanzada y métricas portuarias de ENAPU.
            </span>
          </div>
          <div style={{ display: 'flex', alignContent: 'center', alignItems: 'center' }}>
            <button className="unity-banner-btn" onClick={() => window.open('https://enapu-deno-2gfy4696me2e.llacuagrayce.deno.net/api', '_blank')}>
              Ver API Deno
            </button>
            <IonIcon
              icon={closeOutline}
              className="unity-banner-close"
              onClick={() => setShowBanner(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default UnityHeader;
