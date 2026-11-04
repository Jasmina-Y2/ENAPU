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
} from '@ionic/react';
import {
  refreshOutline,
  arrowForwardOutline,
  checkmarkCircleOutline,
  gridOutline,
  serverOutline,
  globeOutline,
} from 'ionicons/icons';

const Dashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const resumenModulos = [
    { id: 1, modulo: 'Terminales Portuarios', encargado: 'Steven Cañete', ruta: '/terminales', registros: '5 Sedes', estado: 'Activo' },
    { id: 2, modulo: 'Operaciones Portuarias', encargado: 'Steven Cañete', ruta: '/operaciones', registros: 'SIO Tráfico', estado: 'Activo' },
    { id: 3, modulo: 'Control de Naves', encargado: 'Steven Cañete', ruta: '/naves', registros: 'Padrón Buques', estado: 'Activo' },
    { id: 4, modulo: 'Clientes y Navieras', encargado: 'Yazmin Llacua', ruta: '/clientes', registros: 'Cartera Comercial', estado: 'Activo' },
    { id: 5, modulo: 'Tipos de Carga', encargado: 'Yazmin Llacua', ruta: '/tipo_carga', registros: 'Clasificación', estado: 'Activo' },
    { id: 6, modulo: 'Estados de Operación', encargado: 'Yazmin Llacua', ruta: '/estado_operacion', registros: 'Etapas APN', estado: 'Activo' },
    { id: 7, modulo: 'Servicios y Tarifas', encargado: 'Khareliz Flores', ruta: '/servicios', registros: 'Catálogo SIA', estado: 'Activo' },
    { id: 8, modulo: 'Facturación Electrónica', encargado: 'Khareliz Flores', ruta: '/facturas', registros: 'Cobranzas', estado: 'Activo' },
    { id: 9, modulo: 'Detalle de Facturas', encargado: 'Khareliz Flores', ruta: '/detalle_factura', registros: 'Liquidación', estado: 'Activo' },
    { id: 10, modulo: 'Usuarios y Roles', encargado: 'Yazmin Llacua', ruta: '/usuarios', registros: 'Seguridad', estado: 'Activo' },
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
              <IonIcon icon={serverOutline} /> Base de Datos
            </div>
            <div className="min-kpi-value">Neon DB</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> PostgreSQL Cloud
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={globeOutline} /> Servidor Backend
            </div>
            <div className="min-kpi-value">Deno Deploy</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Oak Framework Activo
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

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          <table className="min-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>#</th>
                <th style={{ width: '32%' }}>Módulo del Sistema</th>
                <th style={{ width: '24%' }}>Persona Encargada</th>
                <th style={{ width: '18%' }}>Registros / Enfoque</th>
                <th style={{ width: '10%' }}>Estado</th>
                <th style={{ width: '8%', textAlign: 'right' }}>Acceso</th>
              </tr>
            </thead>
            <tbody>
              {filteredModulos.map((m) => (
                <tr key={m.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{m.id}</span>
                  </td>
                  <td>
                    <strong style={{ color: '#0f172a' }}>{m.modulo}</strong>
                  </td>
                  <td>{m.encargado}</td>
                  <td>
                    <span className="min-badge min-badge-blue">{m.registros}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '4px' }} />
                      {m.estado}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <IonButton
                      fill="outline"
                      color="primary"
                      size="small"
                      onClick={() => (window.location.href = m.ruta)}
                    >
                      Abrir
                      <IonIcon slot="end" icon={arrowForwardOutline} />
                    </IonButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
