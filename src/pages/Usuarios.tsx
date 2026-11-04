import React, { useEffect, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonSpinner,
  IonBadge,
  IonSearchbar,
  IonButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  personCircleOutline,
  shieldCheckmarkOutline,
  lockClosedOutline,
  mailOutline,
  chevronForwardOutline,
  atOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

interface Usuario {
  id_usuario: number;
  nombres_apellidos: string;
  nombre_usuario: string;
  correo: string;
  rol: string;
  estado: string;
  terminal_nombre?: string;
}

const Usuarios: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const cargarUsuarios = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(ENDPOINTS.USUARIO);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        setUsuarios(json.data);
      } else {
        setError('No se pudo obtener la lista de usuarios');
      }
    } catch (err: any) {
      setError(`Error de conexión: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const filteredUsuarios = usuarios.filter((u) =>
    u.nombres_apellidos?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.nombre_usuario?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.correo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.rol?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Usuarios y Roles</IonTitle>
          <IonButtons slot="end">
            <IonBadge color="primary" style={{ marginRight: '16px', padding: '6px 12px', borderRadius: '6px' }}>
              SIGEP ENAPU
            </IonBadge>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        {/* 2. Hero de Página Minimalista con IonButton */}
        <div className="min-page-hero">
          <div className="min-hero-title-group">
            <div className="min-hero-badge">
              <IonIcon icon={personCircleOutline} style={{ marginRight: '4px' }} />
              Administración - Seguridad
            </div>
            <h1 className="min-hero-title">Usuarios y Roles</h1>
            <p className="min-hero-subtitle">
              Control de accesos, roles de operadores, administradores y permisos de sede
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={cargarUsuarios}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nuevo Usuario')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo Usuario
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personCircleOutline} /> Usuarios Registrados
            </div>
            <div className="min-kpi-value">{usuarios.length}</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cuentas en Sistema
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Roles Activos
            </div>
            <div className="min-kpi-value">Admin / Operador</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Niveles de Seguridad
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={lockClosedOutline} /> Autenticación Cloud
            </div>
            <div className="min-kpi-value">Deno API</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Neon PostgreSQL Online
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar por nombre, usuario, correo o rol..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            <IonSpinner name="crescent" style={{ color: '#0c66e4', marginBottom: '12px' }} />
            <div>Cargando lista de usuarios desde la nube...</div>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ef4444' }}>
            <div>{error}</div>
            <IonButton fill="outline" color="primary" style={{ marginTop: '14px' }} onClick={cargarUsuarios}>
              <IonIcon slot="start" icon={refreshOutline} />
              Reintentar
            </IonButton>
          </div>
        ) : (
          <IonGrid style={{ padding: 0 }}>
            <IonRow>
              {filteredUsuarios.map((u) => (
                <IonCol size="12" sizeMd="6" sizeLg="4" key={u.id_usuario} style={{ padding: '8px' }}>
                  <IonCard className="min-terminal-card">
                    <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                      <div className="min-card-header-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div className="min-card-avatar">
                            <IonIcon icon={personCircleOutline} />
                          </div>
                          <div>
                            <IonCardTitle
                              style={{
                                fontSize: '1.05rem',
                                fontWeight: 700,
                                color: '#0f172a',
                                letterSpacing: '-0.2px',
                                margin: 0,
                              }}
                            >
                              {u.nombres_apellidos}
                            </IonCardTitle>
                            <IonCardSubtitle
                              style={{
                                fontSize: '0.8rem',
                                color: '#64748b',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                marginTop: '3px',
                              }}
                            >
                              <IonIcon icon={atOutline} style={{ fontSize: '13px' }} />
                              {u.nombre_usuario}
                            </IonCardSubtitle>
                          </div>
                        </div>

                        {/* Estado */}
                        <span className="min-badge min-badge-green">
                          <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                          {u.estado}
                        </span>
                      </div>
                    </IonCardHeader>

                    <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                      {/* Correo y Chips */}
                      <div style={{ fontSize: '0.82rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                        <IonIcon icon={mailOutline} style={{ color: '#0c66e4' }} />
                        {u.correo}
                      </div>

                      <div className="min-card-meta-chips">
                        <span className="min-chip min-chip-blue">
                          <IonIcon icon={shieldCheckmarkOutline} />
                          Rol: {u.rol}
                        </span>
                        <span className="min-chip" style={{ marginLeft: 'auto' }}>
                          ID #{u.id_usuario}
                        </span>
                      </div>

                      {/* Botón Táctil de Gestión */}
                      <IonButton
                        fill="clear"
                        color="primary"
                        expand="block"
                        style={{
                          marginTop: '12px',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          '--padding-start': '0',
                          '--padding-end': '0',
                        }}
                        onClick={() => alert(`Gestionar permisos para ${u.nombres_apellidos}`)}
                      >
                        Gestionar Usuario
                        <IonIcon slot="end" icon={chevronForwardOutline} />
                      </IonButton>
                    </IonCardContent>
                  </IonCard>
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Usuarios;
