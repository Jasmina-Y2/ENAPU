import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonPage,
  IonSpinner,
} from '@ionic/react';
import PostmanHeader from '../components/PostmanHeader';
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
  const [responseTime, setResponseTime] = useState<number>(142);
  const [responseSize, setResponseSize] = useState<string>('1.84 KB');
  const [viewMode, setViewMode] = useState<'table' | 'json'>('table');
  const [activeTab, setActiveTab] = useState<'params' | 'auth' | 'headers' | 'body'>('params');

  const cargarTerminales = async () => {
    setLoading(true);
    setError(null);
    const start = performance.now();
    try {
      const response = await fetch(ENDPOINTS.TERMINAL);
      const json = await response.json();
      const end = performance.now();
      setResponseTime(Math.round(end - start));
      if (json.success && Array.isArray(json.data)) {
        setTerminales(json.data);
        setResponseSize(`${(JSON.stringify(json).length / 1024).toFixed(2)} KB`);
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

  return (
    <IonPage>
      <IonContent fullscreen>
        {/* 1. Barra de Navegación Global Postman */}
        <PostmanHeader />

        {/* 2. Constructor de Petición Postman (Request Builder) */}
        <div className="postman-request-container">
          <div className="postman-request-title-bar">
            <div>
              <h1 className="postman-endpoint-title">Gestión de Terminales Portuarios</h1>
              <span style={{ fontSize: '0.78rem', color: '#888' }}>
                SIGEP ENAPU API Collection &gt; Núcleo Operativo &gt; Terminales
              </span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="postman-btn-invite"
                onClick={() => setViewMode(viewMode === 'table' ? 'json' : 'table')}
              >
                {viewMode === 'table' ? '{ } View JSON' : '▦ View Table'}
              </button>
            </div>
          </div>

          {/* Barra de URL y Método con Botón Send en Azul Hermoso */}
          <div className="postman-request-url-bar">
            <div className="postman-method-pill get">
              <span>GET</span>
              <span style={{ fontSize: '10px', color: '#666' }}>⌄</span>
            </div>
            <input
              type="text"
              readOnly
              value={ENDPOINTS.TERMINAL}
              className="postman-url-input"
            />
            <button className="postman-btn-send" onClick={cargarTerminales} disabled={loading}>
              {loading ? <IonSpinner name="dots" style={{ width: '20px', height: '20px' }} /> : 'Send'}
            </button>
          </div>
        </div>

        {/* 3. Pestañas de Configuración Postman */}
        <div className="postman-subtabs-strip">
          <span
            className={`postman-subtab ${activeTab === 'params' ? 'active' : ''}`}
            onClick={() => setActiveTab('params')}
          >
            Params (0)
          </span>
          <span
            className={`postman-subtab ${activeTab === 'auth' ? 'active' : ''}`}
            onClick={() => setActiveTab('auth')}
          >
            Authorization
          </span>
          <span
            className={`postman-subtab ${activeTab === 'headers' ? 'active' : ''}`}
            onClick={() => setActiveTab('headers')}
          >
            Headers (4)
          </span>
          <span
            className={`postman-subtab ${activeTab === 'body' ? 'active' : ''}`}
            onClick={() => setActiveTab('body')}
          >
            Body (raw)
          </span>
        </div>

        {/* 4. Panel de Respuesta / Visualizador de Datos */}
        <div className="postman-response-panel">
          {/* Barra de Estado Postman HTTP */}
          <div className="postman-response-status-bar">
            <div className="postman-status-group">
              <span style={{ color: '#888', fontWeight: 600 }}>Response:</span>
              <span className="postman-status-badge">Status: 200 OK</span>
              <span className="postman-meta-badge">
                Time: <strong>{responseTime} ms</strong>
              </span>
              <span className="postman-meta-badge">
                Size: <strong>{responseSize}</strong>
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#777' }}>
              Servidor: Deno Deploy (Neon PostgreSQL)
            </div>
          </div>

          {/* Contenido de la Respuesta */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#888' }}>
              <IonSpinner name="crescent" style={{ color: '#0c66e4', marginBottom: '12px' }} />
              <div>Sending request to Deno Cloud API...</div>
            </div>
          ) : error ? (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                padding: '16px',
                borderRadius: '6px',
                color: '#ef4444',
              }}
            >
              <strong>Error en la petición:</strong> {error}
            </div>
          ) : viewMode === 'json' ? (
            /* Vista Pretty JSON estilo Postman */
            <pre
              style={{
                background: '#181818',
                border: '1px solid #2e2e2e',
                borderRadius: '6px',
                padding: '16px',
                color: '#a5d6ff',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.8rem',
                lineHeight: 1.5,
                overflowX: 'auto',
              }}
            >
              {JSON.stringify({ success: true, total: terminales.length, data: terminales }, null, 2)}
            </pre>
          ) : (
            /* Vista de Tabla Postman */
            <table className="postman-data-table">
              <thead>
                <tr>
                  <th style={{ width: '8%' }}>ID</th>
                  <th style={{ width: '28%' }}>Nombre del Terminal</th>
                  <th style={{ width: '20%' }}>Departamento</th>
                  <th style={{ width: '16%' }}>Tipo de Vía</th>
                  <th style={{ width: '14%' }}>Muelles</th>
                  <th style={{ width: '14%' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {terminales.map((terminal) => (
                  <tr key={terminal.id_terminal}>
                    <td>
                      <span className="postman-code-text">#{terminal.id_terminal}</span>
                    </td>
                    <td>
                      <strong style={{ color: '#ffffff' }}>{terminal.nombre}</strong>
                    </td>
                    <td>{terminal.departamento}</td>
                    <td>
                      <span
                        style={{
                          background: terminal.tipo_via === 'Marítimo' ? 'rgba(12, 102, 228, 0.15)' : 'rgba(0, 180, 216, 0.15)',
                          color: terminal.tipo_via === 'Marítimo' ? '#4da3ff' : '#00b4d8',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                        }}
                      >
                        {terminal.tipo_via}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>
                        {terminal.num_muelles} muelles
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          color: '#10b981',
                          fontWeight: 600,
                          fontSize: '0.8rem',
                        }}
                      >
                        ● {terminal.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Terminales;
