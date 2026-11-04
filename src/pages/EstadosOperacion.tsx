import React, { useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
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
  listOutline,
  shieldCheckmarkOutline,
  personOutline,
  chevronForwardOutline,
  flagOutline,
  gitCommitOutline,
} from 'ionicons/icons';

const EstadosOperacion: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const estadosDemo = [
    { id: 1, codigo: 'PROG', nombre: 'Programado', descripcion: 'Nave confirmada con hora estimada de arribo (ETA)', orden: 1, estado: 'Activo' },
    { id: 2, codigo: 'ATR', nombre: 'En Atraque / Amarre', descripcion: 'Maniobra con remolcadores y prácticos en muelle', orden: 2, estado: 'Activo' },
    { id: 3, codigo: 'OPER', nombre: 'En Operación / Estiba', descripcion: 'Carga, descarga o transferencia de contenedores en curso', orden: 3, estado: 'Activo' },
    { id: 4, codigo: 'DES', nombre: 'En Desatraque', descripcion: 'Fin de operaciones y zarpe de muelle asignado', orden: 4, estado: 'Activo' },
    { id: 5, codigo: 'FIN', nombre: 'Completado y Liquidado', descripcion: 'Atención finalizada con registro de tiempos oficiales', orden: 5, estado: 'Activo' },
  ];

  const filteredEstados = estadosDemo.filter((e) =>
    e.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Estados de Operación</IonTitle>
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
              <IonIcon icon={listOutline} style={{ marginRight: '4px' }} />
              Catálogos - Normativa APN
            </div>
            <h1 className="min-hero-title">Estados de Operación</h1>
            <p className="min-hero-subtitle">
              Catálogo estandarizado de etapas del ciclo operativo de maniobras y atención portuaria
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nuevo Estado de Operación')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo Estado
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={listOutline} /> Etapas de Proceso
            </div>
            <div className="min-kpi-value">{estadosDemo.length} Fases</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Flujo Continuo SIO
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Norma Portuaria
            </div>
            <div className="min-kpi-value">APN / RAD</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Estándar Nacional
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personOutline} /> Encargada de Módulo
            </div>
            <div className="min-kpi-value">Yazmin Llacua</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Asignación Oficial
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar por código o nombre de estado..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            {filteredEstados.map((e) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={e.id} style={{ padding: '8px' }}>
                <IonCard className="min-terminal-card">
                  <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                    <div className="min-card-header-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="min-card-avatar">
                          <IonIcon icon={gitCommitOutline} />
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
                            {e.nombre}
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
                            <IonIcon icon={flagOutline} style={{ fontSize: '13px' }} />
                            Orden de Flujo: Etapa {e.orden}
                          </IonCardSubtitle>
                        </div>
                      </div>

                      {/* Estado */}
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                        {e.estado}
                      </span>
                    </div>
                  </IonCardHeader>

                  <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                    {/* Descripción Operativa */}
                    <p style={{ fontSize: '0.83rem', color: '#475569', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                      {e.descripcion}
                    </p>

                    <div className="min-card-meta-chips">
                      <span className="min-chip min-chip-blue">
                        Código: {e.codigo}
                      </span>
                      <span className="min-chip" style={{ marginLeft: 'auto' }}>
                        Etapa #{e.orden}
                      </span>
                    </div>

                    {/* Botón Táctil */}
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
                      onClick={() => alert(`Configuración de la etapa ${e.nombre}`)}
                    >
                      Configurar Etapa
                      <IonIcon slot="end" icon={chevronForwardOutline} />
                    </IonButton>
                  </IonCardContent>
                </IonCard>
              </IonCol>
            ))}
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default EstadosOperacion;
