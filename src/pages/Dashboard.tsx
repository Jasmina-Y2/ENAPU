import React, { useState } from 'react';
import {
  IonContent,
  IonPage,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/react';
import UnityHeader from '../components/UnityHeader';

const Dashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const quickProjects = [
    {
      name: 'SIGEP-ENAPU-Core',
      path: 'D:\\ENAPU\\SistemaInformacion\\SIGEP-ENAPU-Core',
      platform: 'Windows 64-bit',
      version: '6000.3.20f1',
      warning: false,
      modified: '1 second ago',
      starred: true,
      icon: 'gitlab',
    },
    {
      name: 'Operaciones-Terminal-Callao',
      path: 'D:\\ENAPU\\Sedes\\Callao\\TerminalCallao',
      platform: 'Windows 64-bit',
      version: '6000.2.13f1',
      warning: true,
      modified: '2 days ago',
      starred: true,
      icon: 'link',
    },
    {
      name: 'Control-Naves-Fluviales',
      path: 'D:\\ENAPU\\Sedes\\Iquitos\\ControlNaves',
      platform: 'Windows 64-bit',
      version: '6000.3.20f1',
      warning: false,
      modified: '2 days ago',
      starred: false,
      icon: 'link',
    },
    {
      name: 'Facturacion-SIA-Tarifas',
      path: 'D:\\ENAPU\\Finanzas\\FacturacionSIA',
      platform: 'Windows 64-bit',
      version: '6000.3.20f1',
      warning: false,
      modified: '3 months ago',
      starred: false,
      icon: 'unity',
    },
    {
      name: 'Terminal-Ilo-Exportaciones',
      path: 'D:\\ENAPU\\Sedes\\Ilo\\TerminalIlo',
      platform: 'Windows 64-bit',
      version: '6000.2.13f1',
      warning: true,
      modified: '8 months ago',
      starred: false,
      icon: 'link',
    },
  ];

  const filteredProjects = quickProjects.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.path.toLowerCase().includes(searchTerm.toLowerCase())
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
            <button className="unity-btn-secondary" onClick={() => window.location.href = '/terminales'}>
              Add <span style={{ fontSize: '10px' }}>⌄</span>
            </button>

            {/* Botón Primario + New project */}
            <button
              className="unity-btn-primary"
              onClick={() => (window.location.href = '/operaciones')}
            >
              + New project
            </button>
          </div>
        </div>

        {/* Tabla Grid idéntica a Unity Hub */}
        <div className="unity-table-container">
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
              {filteredProjects.map((project, idx) => (
                <tr key={idx} className="unity-row">
                  {/* Nombre y Directorio */}
                  <td className="unity-cell">
                    <div className="unity-cell-main">
                      <span className="unity-cell-chevron">&gt;</span>
                      <span
                        className="unity-cell-star"
                        style={{ color: project.starred ? '#ffc107' : '#555555' }}
                      >
                        {project.starred ? '★' : '☆'}
                      </span>
                      <span className="unity-cell-icon">
                        {project.icon === 'gitlab' && (
                          <span style={{ color: '#fc6d26', fontSize: '15px' }}>🦊</span>
                        )}
                        {project.icon === 'link' && (
                          <span style={{ color: '#888888', fontSize: '15px' }}>🔗</span>
                        )}
                        {project.icon === 'unity' && (
                          <span style={{ color: '#ffffff', fontSize: '15px' }}>⬡</span>
                        )}
                      </span>
                      <div className="unity-cell-info">
                        <span className="unity-cell-title">{project.name}</span>
                        <span className="unity-cell-subtitle">{project.path}</span>
                      </div>
                    </div>
                  </td>

                  {/* Plataforma */}
                  <td className="unity-cell">
                    <span className="unity-cell-platform">{project.platform}</span>
                  </td>

                  {/* Versión Editor */}
                  <td className="unity-cell">
                    <div className="unity-cell-version">
                      {project.warning && (
                        <span style={{ color: '#f59f00', fontSize: '13px' }}>⚠️</span>
                      )}
                      <span>{project.version}</span>
                      <span style={{ color: '#666', fontSize: '11px' }}>⇅</span>
                    </div>
                  </td>

                  {/* Fecha Modificada */}
                  <td className="unity-cell">
                    <span className="unity-cell-modified">{project.modified}</span>
                  </td>

                  {/* Acciones */}
                  <td className="unity-cell unity-cell-actions">
                    <span>•••</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Resumen Operativo ENAPU en Tarjetas Dark Unity Hub */}
        <div style={{ padding: '0 24px 30px 24px' }}>
          <IonGrid style={{ padding: 0 }}>
            <IonRow>
              <IonCol size="12" sizeMd="4">
                <div
                  style={{
                    background: '#1e1e1e',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                    Sedes Portuarias
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '1.3rem', fontWeight: 'bold', margin: '6px 0' }}>
                    5 Terminales Activos
                  </div>
                  <div style={{ color: '#aaa', fontSize: '0.82rem' }}>
                    Ilo, Iquitos, Yurimaguas, Huacho-Supe y Muelle Arica conectados con Neon DB.
                  </div>
                </div>
              </IonCol>

              <IonCol size="12" sizeMd="4">
                <div
                  style={{
                    background: '#1e1e1e',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                    Tráfico Marítimo
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '1.3rem', fontWeight: 'bold', margin: '6px 0' }}>
                    SIO Operaciones
                  </div>
                  <div style={{ color: '#aaa', fontSize: '0.82rem' }}>
                    Atraque, desatraque y estiba en tiempo real bajo estándares APN.
                  </div>
                </div>
              </IonCol>

              <IonCol size="12" sizeMd="4">
                <div
                  style={{
                    background: '#1e1e1e',
                    border: '1px solid #2a2a2a',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <div style={{ color: '#888', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                    Finanzas & Tarifas
                  </div>
                  <div style={{ color: '#ffffff', fontSize: '1.3rem', fontWeight: 'bold', margin: '6px 0' }}>
                    SIA Facturación
                  </div>
                  <div style={{ color: '#aaa', fontSize: '0.82rem' }}>
                    Liquidación de servicios portuarios, emisión y detalle de facturas.
                  </div>
                </div>
              </IonCol>
            </IonRow>
          </IonGrid>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
