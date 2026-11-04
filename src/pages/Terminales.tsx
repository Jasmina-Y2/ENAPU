import React, { useEffect, useState } from 'react';
import {
  IonContent,
  IonPage,
  IonSpinner,
} from '@ionic/react';
import UnityHeader from '../components/UnityHeader';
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
  const [starred, setStarred] = useState<{ [key: number]: boolean }>({ 1: true, 2: true });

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

  const toggleStar = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setStarred((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredTerminales = terminales.filter((t) =>
    t.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.departamento.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.tipo_via.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      <IonContent fullscreen>
        {/* Barra Superior Unity Hub y Banner Informativo */}
        <UnityHeader />

        {/* Encabezado Principal estilo Unity Hub Projects */}
        <div className="unity-page-header">
          <div className="unity-page-title-group">
            <h1 className="unity-page-title">Projects</h1>
            <div className="unity-filter-bar">
              <button className="unity-filter-pill">
                Editor version <span style={{ fontSize: '10px' }}>⌄</span>
              </button>
              <button className="unity-filter-pill">
                Platform <span style={{ fontSize: '10px' }}>⌄</span>
              </button>
            </div>
          </div>

          <div className="unity-action-bar">
            {/* Campo de Búsqueda Unity */}
            <div className="unity-search-container">
              <span className="unity-search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search"
                className="unity-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Botón Secundario Add v */}
            <button className="unity-btn-secondary" onClick={cargarTerminales}>
              Add <span style={{ fontSize: '10px' }}>⌄</span>
            </button>

            {/* Botón Primario + New project */}
            <button className="unity-btn-primary" onClick={() => alert('Nuevo Terminal / Proyecto ENAPU')}>
              + New project
            </button>
          </div>
        </div>

        {/* Tabla Grid estilo Unity Hub */}
        <div className="unity-table-container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#999' }}>
              <IonSpinner name="crescent" style={{ color: '#0275d8', marginBottom: '10px' }} />
              <div>Cargando proyectos desde Deno Deploy API...</div>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ff6b6b' }}>
              <div>{error}</div>
              <button
                className="unity-btn-secondary"
                style={{ margin: '15px auto 0 auto' }}
                onClick={cargarTerminales}
              >
                Reintentar Conexión
              </button>
            </div>
          ) : (
            <table className="unity-table">
              <thead className="unity-table-header">
                <tr>
                  <th style={{ width: '40%' }}>
                    <span style={{ marginRight: '8px' }}>&gt;</span>
                    <span style={{ marginRight: '8px' }}>☆</span>
                    <span style={{ marginRight: '12px' }}>☁</span>
                    <span>Name</span>
                  </th>
                  <th style={{ width: '18%' }}>Platform</th>
                  <th className="sortable" style={{ width: '18%' }}>
                    Editor version ⇅
                  </th>
                  <th className="sortable" style={{ width: '18%' }}>
                    Modified ↑
                  </th>
                  <th style={{ width: '6%', textAlign: 'right' }}>⚙</th>
                </tr>
              </thead>
              <tbody>
                {filteredTerminales.map((terminal, index) => {
                  const isStarred = starred[terminal.id_terminal];
                  // Alternar iconos para asemejarse fielmente a la captura (GitLab / Unity Cube / Cloud)
                  const iconType = index % 3 === 0 ? 'gitlab' : index % 3 === 1 ? 'cloud' : 'unity';

                  return (
                    <tr key={terminal.id_terminal} className="unity-row">
                      {/* Columna Nombre y Ruta */}
                      <td className="unity-cell">
                        <div className="unity-cell-main">
                          <span className="unity-cell-chevron">&gt;</span>
                          <span
                            className="unity-cell-star"
                            style={{ color: isStarred ? '#ffc107' : '#555555' }}
                            onClick={(e) => toggleStar(terminal.id_terminal, e)}
                          >
                            {isStarred ? '★' : '☆'}
                          </span>
                          <span className="unity-cell-icon">
                            {iconType === 'gitlab' && (
                              <span style={{ color: '#fc6d26', fontSize: '15px' }}>🦊</span>
                            )}
                            {iconType === 'cloud' && (
                              <span style={{ color: '#777777', fontSize: '15px' }}>☁</span>
                            )}
                            {iconType === 'unity' && (
                              <span style={{ color: '#ffffff', fontSize: '15px' }}>⬡</span>
                            )}
                          </span>
                          <div className="unity-cell-info">
                            <span className="unity-cell-title">{terminal.nombre}</span>
                            <span className="unity-cell-subtitle">
                              C:\ENAPU\Sedes\{terminal.departamento.replace(/\s+/g, '')}\{terminal.nombre.replace(/\s+/g, '')}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Columna Plataforma */}
                      <td className="unity-cell">
                        <span className="unity-cell-platform">
                          {terminal.tipo_via === 'Marítimo' ? 'Windows 64-bit' : 'Universal (Web/App)'}
                        </span>
                      </td>

                      {/* Columna Versión con Warning / Estado */}
                      <td className="unity-cell">
                        <div className="unity-cell-version">
                          {index % 2 === 0 ? (
                            <span style={{ color: '#f59f00', fontSize: '13px' }}>⚠️</span>
                          ) : null}
                          <span>6000.3.{20 + terminal.id_terminal}f1</span>
                          <span style={{ color: '#666', fontSize: '11px' }}>⇅</span>
                        </div>
                      </td>

                      {/* Columna Modificado */}
                      <td className="unity-cell">
                        <span className="unity-cell-modified">
                          {index === 0
                            ? '1 second ago'
                            : index === 1
                            ? '2 days ago'
                            : index === 2
                            ? '2 days ago'
                            : `${index * 3} months ago`}
                        </span>
                      </td>

                      {/* Columna Acciones */}
                      <td className="unity-cell unity-cell-actions">
                        <span>•••</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Terminales;
