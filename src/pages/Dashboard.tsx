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
  refreshOutline,
  arrowForwardOutline,
  checkmarkCircleOutline,
  gridOutline,
  businessOutline,
  layersOutline,
  serverOutline,
  globeOutline,
  personOutline,
  chevronForwardOutline,
  folderOpenOutline,
} from 'ionicons/icons';

const Dashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const resumenModulos = [
    { id: 1, modulo: 'Terminales Portuarios', encargado: 'Steven Cañete', ruta: '/terminales', registros: '5 Sedes Activas', estado: 'Activo' },
    { id: 2, modulo: 'Operaciones Portuarias', encargado: 'Steven Cañete', ruta: '/operaciones', registros: 'SIO Tráfico Marítimo', estado: 'Activo' },
    { id: 3, modulo: 'Control de Naves', encargado: 'Steven Cañete', ruta: '/naves', registros: 'Padrón de Buques IMO', estado: 'Activo' },
    { id: 4, modulo: 'Clientes y Navieras', encargado: 'Yazmin Llacua', ruta: '/clientes', registros: 'Cartera Comercial', estado: 'Activo' },
    { id: 5, modulo: 'Tipos de Carga', encargado: 'Yazmin Llacua', ruta: '/tipo_carga', registros: 'Clasificación de Carga', estado: 'Activo' },
    { id: 6, modulo: 'Estados de Operación', encargado: 'Yazmin Llacua', ruta: '/estado_operacion', registros: 'Etapas de Maniobra', estado: 'Activo' },
    { id: 7, modulo: 'Servicios y Tarifas', encargado: 'Khareliz Flores', ruta: '/servicios', registros: 'Catálogo SIA Oficial', estado: 'Activo' },
    { id: 8, modulo: 'Facturación Electrónica', encargado: 'Khareliz Flores', ruta: '/facturas', registros: 'Cobranzas y SUNAT', estado: 'Activo' },
    { id: 9, modulo: 'Detalle de Facturas', encargado: 'Khareliz Flores', ruta: '/detalle_factura', registros: 'Liquidación por Nave', estado: 'Activo' },
    { id: 10, modulo: 'Usuarios y Roles', encargado: 'Yazmin Llacua', ruta: '/usuarios', registros: 'Seguridad y Accesos', estado: 'Activo' },
  ];

  const filteredModulos = resumenModulos.filter((m) =>
    m.modulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.encargado.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Dashboard Gerencial</IonTitle>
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
              <IonIcon icon={gridOutline} style={{ marginRight: '4px' }} />
              Panel General - Gerencia
            </div>
            <h1 className="min-hero-title">Dashboard Gerencial</h1>
            <p className="min-hero-subtitle">
              Monitoreo integral de operaciones portuarias, sedes, finanzas y usuarios
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Indicadores
            </IonButton>
            <IonButton color="primary" onClick={() => (window.location.href = '/operaciones')}>
              <IonIcon slot="end" icon={arrowForwardOutline} />
              Ver Operaciones
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={gridOutline} /> Modulos Conectados
            </div>
            <div className="min-kpi-value">11 Modulos</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> 100% Funcionales
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={businessOutline} /> Sedes Portuarias
            </div>
            <div className="min-kpi-value">5 Terminales</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cobertura Nacional
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={layersOutline} /> Gestión Portuaria
            </div>
            <div className="min-kpi-value">SIO y SIA</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Operaciones y Finanzas
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar modulo o persona encargada..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            {filteredModulos.map((m) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={m.id} style={{ padding: '8px' }}>
                <IonCard className="min-terminal-card">
                  <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                    <div className="min-card-header-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="min-card-avatar">
                          <IonIcon icon={folderOpenOutline} />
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
                            {m.modulo}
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
                            <IonIcon icon={personOutline} style={{ fontSize: '13px' }} />
                            Encargado: {m.encargado}
                          </IonCardSubtitle>
                        </div>
                      </div>

                      {/* Estado */}
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                        {m.estado}
                      </span>
                    </div>
                  </IonCardHeader>

                  <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                    {/* Chips de Metadatos */}
                    <div className="min-card-meta-chips">
                      <span className="min-chip min-chip-blue">
                        <IonIcon icon={gridOutline} />
                        {m.registros}
                      </span>
                      <span className="min-chip" style={{ marginLeft: 'auto' }}>
                        Módulo #{m.id}
                      </span>
                    </div>

                    {/* Botón Táctil de Navegación */}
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
                      onClick={() => (window.location.href = m.ruta)}
                    >
                      Abrir Módulo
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

export default Dashboard;
