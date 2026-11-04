import React, { useState } from 'react';
import {
  IonContent,
  IonPage,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/react';
import PostmanHeader from '../components/PostmanHeader';
import { API_BASE_URL } from '../config/api';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'collections' | 'activity'>('overview');

  const apisSummary = [
    { name: 'Terminales Portuarios', method: 'GET', endpoint: '/api/terminal', status: '200 OK', count: '5 Sedes' },
    { name: 'Operaciones Portuarias', method: 'POST', endpoint: '/api/operacion_portuaria', status: '200 OK', count: 'SIO Activo' },
    { name: 'Control de Naves', method: 'GET', endpoint: '/api/nave', status: '200 OK', count: 'Padrón IMO' },
    { name: 'Clientes y Navieras', method: 'GET', endpoint: '/api/cliente', status: '200 OK', count: 'Empresas' },
    { name: 'Servicios y Tarifas', method: 'GET', endpoint: '/api/servicio', status: '200 OK', count: 'Tarifario SIA' },
    { name: 'Facturación Electrónica', method: 'POST', endpoint: '/api/factura', status: '200 OK', count: 'Cobranzas' },
  ];

  return (
    <IonPage>
      <IonContent fullscreen>
        {/* 1. Barra de Navegación Global Postman */}
        <PostmanHeader />

        {/* 2. Cabecera del Workspace Postman */}
        <div className="postman-request-container">
          <div className="postman-request-title-bar">
            <div>
              <h1 className="postman-endpoint-title">SIGEP - ENAPU S.A. Workspace</h1>
              <span style={{ fontSize: '0.78rem', color: '#888' }}>
                Sistema Integrado de Información Portuaria • API Server: {API_BASE_URL}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="postman-btn-send"
                style={{ padding: '6px 16px', borderRadius: '4px' }}
                onClick={() => window.open(API_BASE_URL, '_blank')}
              >
                + New Request
              </button>
            </div>
          </div>

          {/* Subpestañas estilo Postman Workspace */}
          <div className="postman-subtabs-strip" style={{ padding: 0, marginTop: '16px' }}>
            <span
              className={`postman-subtab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview & APIs
            </span>
            <span
              className={`postman-subtab ${activeTab === 'collections' ? 'active' : ''}`}
              onClick={() => setActiveTab('collections')}
            >
              Collections (11 Endpoints)
            </span>
            <span
              className={`postman-subtab ${activeTab === 'activity' ? 'active' : ''}`}
              onClick={() => setActiveTab('activity')}
            >
              Activity & Logs
            </span>
          </div>
        </div>

        {/* 3. Métricas y KPIs de la Colección */}
        <div className="postman-response-panel">
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#ffffff', marginBottom: '8px' }}>
              Resumen de Colección de Endpoints ENAPU
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#999', margin: 0 }}>
              Todos los 11 módulos están sincronizados con la base de datos PostgreSQL de Neon a través del backend Deno Deploy.
            </p>
          </div>

          {/* Tarjetas de Indicadores */}
          <IonGrid style={{ padding: 0, marginBottom: '24px' }}>
            <IonRow>
              <IonCol size="12" sizeMd="4">
                <div
                  style={{
                    background: '#242424',
                    border: '1px solid #333333',
                    borderLeft: '4px solid #0c66e4',
                    borderRadius: '6px',
                    padding: '16px',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>
                    Workspace Status
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#ffffff', margin: '4px 0' }}>
                    11 APIs Activas
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#10b981' }}>
                    ● 100% Endpoints en Producción
                  </div>
                </div>
              </IonCol>

              <IonCol size="12" sizeMd="4">
                <div
                  style={{
                    background: '#242424',
                    border: '1px solid #333333',
                    borderLeft: '4px solid #10b981',
                    borderRadius: '6px',
                    padding: '16px',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>
                    Cloud Database
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#ffffff', margin: '4px 0' }}>
                    Neon PostgreSQL
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#38a1ff' }}>
                    Deno Deploy Oak Framework
                  </div>
                </div>
              </IonCol>

              <IonCol size="12" sizeMd="4">
                <div
                  style={{
                    background: '#242424',
                    border: '1px solid #333333',
                    borderLeft: '4px solid #00b4d8',
                    borderRadius: '6px',
                    padding: '16px',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: '#888', textTransform: 'uppercase' }}>
                    Respuesta Promedio
                  </div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#ffffff', margin: '4px 0' }}>
                    ~120 ms
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#aaa' }}>
                    Latencia baja en AWS US-East
                  </div>
                </div>
              </IonCol>
            </IonRow>
          </IonGrid>

          {/* Tabla de Endpoints Destacados */}
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff' }}>
              Endpoints Principales
            </span>
            <span style={{ fontSize: '0.78rem', color: '#888' }}>
              Mostrando 6 de 11 endpoints del menú
            </span>
          </div>

          <table className="postman-data-table">
            <thead>
              <tr>
                <th style={{ width: '12%' }}>Method</th>
                <th style={{ width: '32%' }}>Módulo / Nombre</th>
                <th style={{ width: '30%' }}>Endpoint Path</th>
                <th style={{ width: '14%' }}>Estado</th>
                <th style={{ width: '12%' }}>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {apisSummary.map((api, idx) => (
                <tr key={idx}>
                  <td>
                    <span
                      style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        color: api.method === 'GET' ? '#10b981' : '#0c66e4',
                      }}
                    >
                      {api.method}
                    </span>
                  </td>
                  <td>
                    <strong style={{ color: '#ffffff' }}>{api.name}</strong>
                  </td>
                  <td>
                    <span className="postman-code-text">{api.endpoint}</span>
                  </td>
                  <td>
                    <span style={{ color: '#10b981', fontWeight: 600, fontSize: '0.78rem' }}>
                      ● {api.status}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: '#aaa', fontSize: '0.78rem' }}>{api.count}</span>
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
