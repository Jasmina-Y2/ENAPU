import React from 'react';
import { IonButtons, IonMenuButton } from '@ionic/react';
import {
  settingsOutline,
  notificationsOutline,
  cloudDoneOutline,
  personAddOutline,
} from 'ionicons/icons';
import { IonIcon } from '@ionic/react';

export const PostmanHeader: React.FC = () => {
  return (
    <header className="postman-top-nav">
      {/* Lado Izquierdo: Menú Móvil + Logo + Selector de Navegación Postman */}
      <div className="postman-nav-left">
        <IonButtons slot="start" style={{ display: 'inline-flex' }}>
          <IonMenuButton style={{ color: '#ffffff', minHeight: 'auto', padding: 0 }} />
        </IonButtons>

        {/* Logo Postman en Azul Hermoso en lugar de Naranja */}
        <div className="postman-logo-brand">
          <div className="postman-logo-icon">
            <span>⚡</span>
          </div>
          <span className="postman-logo-text">Postman</span>
        </div>

        {/* Pestañas de Navegación Global Postman */}
        <nav className="postman-nav-links">
          <span className="postman-nav-tab">Home</span>
          <span className="postman-nav-tab active">
            Workspaces <span style={{ fontSize: '10px' }}>⌄</span>
          </span>
          <span className="postman-nav-tab">API Network</span>
          <span className="postman-nav-tab">Explore</span>
        </nav>
      </div>

      {/* Centro: Barra de Búsqueda Universal Postman (Ctrl + K) */}
      <div className="postman-nav-center">
        <div className="postman-universal-search">
          <span className="postman-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search Postman (SIGEP ENAPU APIs, endpoints, collections...)"
            className="postman-search-input"
          />
          <kbd className="postman-search-kbd">Ctrl K</kbd>
        </div>
      </div>

      {/* Lado Derecho: Cloud Sync + Invite + Settings + Notificaciones + Perfil */}
      <div className="postman-nav-right">
        <button className="postman-btn-invite" title="Invitar al equipo">
          <IonIcon icon={personAddOutline} style={{ marginRight: '5px' }} />
          Invite
        </button>

        <div className="postman-cloud-sync" title="Conectado a Deno Deploy en la Nube">
          <IonIcon icon={cloudDoneOutline} style={{ color: '#10b981', fontSize: '18px' }} />
        </div>

        <IonIcon icon={settingsOutline} className="postman-header-icon" title="Configuración" />
        <IonIcon icon={notificationsOutline} className="postman-header-icon" title="Notificaciones" />

        {/* Avatar de Usuario en Azul Hermoso */}
        <div className="postman-user-avatar" title="Yasmin Llacua (MATEQUILLA811)">
          Y
        </div>
      </div>
    </header>
  );
};

export default PostmanHeader;
