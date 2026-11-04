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
} from '@ionic/react';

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
            <IonBadge color="primary" style={{ marginRight: '16px', padding: '6px 10px', borderRadius: '6px' }}>
              SIGEP ENAPU
            </IonBadge>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        {/* 2. Hero de Página Minimalista */}
        <div className="min-page-hero">
          <div className="min-hero-title-group">
            <div className="min-hero-badge">Catálogos • Normativa APN</div>
            <h1 className="min-hero-title">Estados de Operación</h1>
            <p className="min-hero-subtitle">
              Catálogo estandarizado de etapas del ciclo operativo de maniobras y atención portuaria
            </p>
          </div>
          <div className="min-hero-actions">
            <button className="min-btn-outline" onClick={() => window.location.reload()}>
              ↻ Actualizar Lista
            </button>
            <button className="min-btn-primary" onClick={() => alert('Nuevo Estado de Operación')}>
              + Nuevo Estado
            </button>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">Etapas de Proceso</div>
            <div className="min-kpi-value">{estadosDemo.length} Fases</div>
            <div className="min-kpi-sub">● Flujo Continuo SIO</div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">Norma Portuaria</div>
            <div className="min-kpi-value">APN / RAD</div>
            <div className="min-kpi-sub">● Estándar Nacional</div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">Encargada de Módulo</div>
            <div className="min-kpi-value">Yazmin Llacua</div>
            <div className="min-kpi-sub">● Asignación Oficial</div>
          </div>
        </div>

        {/* 4. Barra de Búsqueda Minimalista */}
        <div className="min-search-bar">
          <span className="min-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar por código o nombre de estado..."
            className="min-search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          <table className="min-table">
            <thead>
              <tr>
                <th style={{ width: '8%' }}>ID</th>
                <th style={{ width: '12%' }}>Código</th>
                <th style={{ width: '24%' }}>Nombre de Estado</th>
                <th style={{ width: '42%' }}>Descripción Operativa</th>
                <th style={{ width: '14%' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredEstados.map((e) => (
                <tr key={e.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{e.id}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-blue">{e.codigo}</span>
                  </td>
                  <td>
                    <strong style={{ color: '#ffffff' }}>{e.nombre}</strong>
                  </td>
                  <td>{e.descripcion}</td>
                  <td>
                    <span className="min-badge min-badge-green">● {e.estado}</span>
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

export default EstadosOperacion;
