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
  pricetagsOutline,
  shieldCheckmarkOutline,
  personOutline,
  cashOutline,
  chevronForwardOutline,
  optionsOutline,
} from 'ionicons/icons';

const Servicios: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const serviciosDemo = [
    { id: 1, codigo: 'SERV-01', nombre: 'Uso de Muelle por Eslora', tarifa: 'USD 0.85 / metro / hora', aplicacion: 'Por Nave', estado: 'Vigente' },
    { id: 2, codigo: 'SERV-02', nombre: 'Servicio de Remolcaje Portuario', tarifa: 'USD 450.00 / maniobra', aplicacion: 'Por Maniobra', estado: 'Vigente' },
    { id: 3, codigo: 'SERV-03', nombre: 'Servicio de Prácticos de Puerto', tarifa: 'USD 280.00 / maniobra', aplicacion: 'Por Maniobra', estado: 'Vigente' },
    { id: 4, codigo: 'SERV-04', nombre: 'Estiba y Desestiba de Granel', tarifa: 'USD 4.20 / TM', aplicacion: 'Por Carga', estado: 'Vigente' },
    { id: 5, codigo: 'SERV-05', nombre: 'Almacenamiento Temporal de TEUs', tarifa: 'USD 12.00 / día', aplicacion: 'Por Contenedor', estado: 'Vigente' },
  ];

  const filteredServicios = serviciosDemo.filter((s) =>
    s.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Servicios y Tarifas</IonTitle>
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
              <IonIcon icon={pricetagsOutline} style={{ marginRight: '4px' }} />
              Finanzas SIA - Tarifario
            </div>
            <h1 className="min-hero-title">Servicios y Tarifas</h1>
            <p className="min-hero-subtitle">
              Catálogo oficial de tarifas portuarias aprobadas por OSITRAN y APN para ENAPU S.A.
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nuevo Servicio')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo Servicio
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={pricetagsOutline} /> Tarifas Aprobadas
            </div>
            <div className="min-kpi-value">{serviciosDemo.length} Servicios</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Tarifario Vigente 2026
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Regulación
            </div>
            <div className="min-kpi-value">OSITRAN / APN</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Normativa Oficial
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personOutline} /> Encargada de Módulo
            </div>
            <div className="min-kpi-value">Khareliz Flores</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Asignación Oficial
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar por código o nombre de servicio portuario..."
          debounce={150}
        />

        {/* 5. VISTA EN CARDS (Mobile-First UI/UX - Sin Tablas) */}
        <IonGrid style={{ padding: 0 }}>
          <IonRow>
            {filteredServicios.map((s) => (
              <IonCol size="12" sizeMd="6" sizeLg="4" key={s.id} style={{ padding: '8px' }}>
                <IonCard className="min-terminal-card">
                  <IonCardHeader style={{ padding: '18px 18px 10px 18px' }}>
                    <div className="min-card-header-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="min-card-avatar">
                          <IonIcon icon={pricetagsOutline} />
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
                            {s.nombre}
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
                            <IonIcon icon={optionsOutline} style={{ fontSize: '13px' }} />
                            Modalidad: {s.aplicacion}
                          </IonCardSubtitle>
                        </div>
                      </div>

                      {/* Estado */}
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '3px' }} />
                        {s.estado}
                      </span>
                    </div>
                  </IonCardHeader>

                  <IonCardContent style={{ padding: '0 18px 16px 18px' }}>
                    {/* Tarifa Oficial */}
                    <div style={{ fontSize: '0.82rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                      <IonIcon icon={cashOutline} style={{ color: '#0c66e4' }} />
                      Tarifa: <strong style={{ color: '#0c66e4', fontSize: '0.9rem' }}>{s.tarifa}</strong>
                    </div>

                    <div className="min-card-meta-chips">
                      <span className="min-chip min-chip-blue">
                        Código: {s.codigo}
                      </span>
                      <span className="min-chip" style={{ marginLeft: 'auto' }}>
                        Servicio #{s.id}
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
                      onClick={() => alert(`Detalle tarifario de ${s.nombre}`)}
                    >
                      Calcular Tarifa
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

export default Servicios;
