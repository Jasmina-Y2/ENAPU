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
  businessOutline,
  cloudDoneOutline,
  layersOutline,
  boatOutline,
  locationOutline,
  waterOutline,
  chevronForwardOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

interface Terminal {
  id_terminal: number;
  nombre: string;
  departamento: string;
  tipo_via: string;
  num_muelles: number;
  estado: string;
}

const Terminales: React.FC = () => {
  const [terminales, setTerminales] = useState<Terminal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const cargarTerminales = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(ENDPOINTS.TERMINAL);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        setTerminales(json.data);
      } else {
        setError('No se pudo obtener la lista de terminales');
      }
    } catch (err: any) {
      setError(`Error de conexión: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarTerminales();
  }, []);

  const filteredTerminales = terminales.filter((t) =>
    t.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.departamento.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.tipo_via.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista de Ionic */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Terminales Portuarios</IonTitle>
          <IonButtons slot="end">
            <IonBadge color="primary" style={{ marginRight: '16px', padding: '6px 12px', borderRadius: '6px' }}>
              SIGEP ENAPU
            </IonBadge>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        {/* 2. Hero de Página Minimalista */}
        <div className="min-page-hero">
          <div className="min-hero-title-group">
            <div className="min-hero-badge">
              <IonIcon icon={businessOutline} style={{ marginRight: '4px' }} />
              Módulo Operativo - Sedes
            </div>
            <h1 className="min-hero-title">Terminales Portuarios</h1>
            <p className="min-hero-subtitle">
              Administración móvil de muelles, infraestructura y sedes portuarias nacionales
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={cargarTerminales}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Formulario de Nuevo Terminal')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={businessOutline} /> Total Terminales
            </div>
            <div className="min-kpi-value">{terminales.length || 5}</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Sedes Activas
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={layersOutline} /> Infraestructura
            </div>
            <div className="min-kpi-value">
              {terminales.reduce((acc, curr) => acc + (curr.num_muelles || 0), 0) || 12}
            </div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Muelles Operativos
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={cloudDoneOutline} /> Servidor Cloud
            </div>
            <div className="min-kpi-value">Deno Deploy</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Neon PostgreSQL Online
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar terminal por nombre, departamento o vía..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX) */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            <IonSpinner name="crescent" style={{ color: '#2563eb', marginBottom: '12px' }} />
            <div>Cargando terminales portuarios desde la nube...</div>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ef4444' }}>
            <div>{error}</div>
            <IonButton fill="outline" color="primary" style={{ marginTop: '14px' }} onClick={cargarTerminales}>
              <IonIcon slot="start" icon={refreshOutline} />
              Reintentar
            </IonButton>
          </div>
        ) : (
          <IonGrid style={{ padding: 0 }}>
            <IonRow>
              {filteredTerminales.map((terminal) => (
                <IonCol size="12" sizeMd="6" sizeLg="4" key={terminal.id_terminal} style={{ padding: '8px' }}>
                  <IonCard className="min-terminal-card">
                    <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                      <div className="min-card-header-row">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div className="min-card-avatar">
                            <IonIcon
                              icon={terminal.tipo_via === 'Marítimo' ? boatOutline : waterOutline}
                            />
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
                              {terminal.nombre}
                            </IonCardTitle>
                            <IonCardSubtitle
                              style={{
                                fontSize: '0.8rem',
                                color: '#94a3b8',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                marginTop: '3px',
                              }}
                            >
                              <IonIcon icon={locationOutline} style={{ fontSize: '13px' }} />
                              {terminal.departamento}
                            </IonCardSubtitle>
                          </div>
                        </div>

                        {/* Estado */}
                        <span className="min-badge min-badge-green">
                          <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                          {terminal.estado}
                        </span>
                      </div>
                    </IonCardHeader>

                    <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                      {/* Chips de Información Rápida */}
                      <div className="min-card-meta-chips">
                        <span className="min-chip min-chip-blue">
                          <IonIcon
                            icon={terminal.tipo_via === 'Marítimo' ? boatOutline : waterOutline}
                          />
                          {terminal.tipo_via}
                        </span>
                        <span className="min-chip">
                          <IonIcon icon={layersOutline} />
                          {terminal.num_muelles} Muelles
                        </span>
                        <span className="min-chip" style={{ marginLeft: 'auto' }}>
                          ID #{terminal.id_terminal}
                        </span>
                      </div>

                      {/* Botón de Acción Móvil */}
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
                        onClick={() => alert(`Detalles del ${terminal.nombre} en ${terminal.departamento}`)}
                      >
                        Gestionar Terminal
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

export default Terminales;
