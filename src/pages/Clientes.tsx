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
  peopleOutline,
  globeOutline,
  personOutline,
  businessOutline,
  chevronForwardOutline,
  documentTextOutline,
} from 'ionicons/icons';

const Clientes: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const clientesDemo = [
    { id: 1, ruc: '20100047218', razon_social: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.', pais: 'Perú', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 2, ruc: '20512836201', razon_social: 'MAERSK PERU S.A.', pais: 'Dinamarca', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 3, ruc: '20254053891', razon_social: 'MEDITERRANEAN SHIPPING COMPANY DEL PERU S.A.C.', pais: 'Suiza', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 4, ruc: '20305849204', razon_social: 'MINERA CHINALCO PERU S.A.', pais: 'Perú', tipo: 'Cliente Exportador', estado: 'Activo' },
    { id: 5, ruc: '20504938201', razon_social: 'SOUTHERN PERU COPPER CORPORATION', pais: 'Perú', tipo: 'Cliente Minero', estado: 'Activo' },
  ];

  const filteredClientes = clientesDemo.filter((c) =>
    c.razon_social.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.ruc.includes(searchTerm) ||
    c.tipo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Clientes y Navieras</IonTitle>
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
              <IonIcon icon={peopleOutline} style={{ marginRight: '4px' }} />
              Catálogos - Comercial
            </div>
            <h1 className="min-hero-title">Clientes y Navieras</h1>
            <p className="min-hero-subtitle">
              Padrón oficial de empresas navieras, agencias de aduana y clientes portuarios
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nuevo Cliente')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo Cliente
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={peopleOutline} /> Cartera Registrada
            </div>
            <div className="min-kpi-value">{clientesDemo.length} Empresas</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Clientes Habilitados
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={globeOutline} /> Líneas Navieras
            </div>
            <div className="min-kpi-value">3 Internacionales</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cobertura Global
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
          placeholder="Buscar cliente por RUC, razón social o tipo..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            {filteredClientes.map((c) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={c.id} style={{ padding: '8px' }}>
                <IonCard className="min-terminal-card">
                  <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                    <div className="min-card-header-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="min-card-avatar">
                          <IonIcon icon={businessOutline} />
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
                            {c.razon_social}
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
                            <IonIcon icon={globeOutline} style={{ fontSize: '13px' }} />
                            País: {c.pais}
                          </IonCardSubtitle>
                        </div>
                      </div>

                      {/* Estado */}
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                        {c.estado}
                      </span>
                    </div>
                  </IonCardHeader>

                  <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                    {/* RUC y Tipo */}
                    <div style={{ fontSize: '0.82rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <IonIcon icon={documentTextOutline} style={{ color: '#0c66e4' }} />
                      RUC: <strong style={{ color: '#0f172a' }}>{c.ruc}</strong>
                    </div>

                    <div className="min-card-meta-chips">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={peopleOutline} />
                        {c.tipo}
                      </span>
                      <span className="min-chip" style={{ marginLeft: 'auto' }}>
                        ID #{c.id}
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
                      onClick={() => alert(`Ficha comercial de ${c.razon_social}`)}
                    >
                      Ver Cuenta Comercial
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

export default Clientes;
