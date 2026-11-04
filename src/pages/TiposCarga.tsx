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

const TiposCarga: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const tiposCargaDemo = [
    { id: 1, codigo: 'CONT', nombre: 'Contenedores (TEUs)', unidad_medida: 'TEU / Unidad', factor_estiba: '1.20', estado: 'Activo' },
    { id: 2, codigo: 'GR-SOL', nombre: 'Granel Sólido (Minerales / Granos)', unidad_medida: 'Tonelada Métrica (TM)', factor_estiba: '0.85', estado: 'Activo' },
    { id: 3, codigo: 'GR-LIQ', nombre: 'Granel Líquido (Hidrocarburos / Aceites)', unidad_medida: 'Barriles / TM', factor_estiba: '1.00', estado: 'Activo' },
    { id: 4, codigo: 'FRAC', nombre: 'Carga General / Fraccionada', unidad_medida: 'Bultos / TM', factor_estiba: '1.45', estado: 'Activo' },
    { id: 5, codigo: 'RO-RO', nombre: 'Carga Rodante (Vehículos / Maquinaria)', unidad_medida: 'Unidad Rodante', factor_estiba: '2.10', estado: 'Activo' },
  ];

  const filteredCargas = tiposCargaDemo.filter((c) =>
    c.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Tipos de Carga</IonTitle>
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
            <div className="min-hero-badge">Catálogos • Logística</div>
            <h1 className="min-hero-title">Tipos de Carga</h1>
            <p className="min-hero-subtitle">
              Clasificación y especificaciones de mercancías: graneles, contenedores, carga rodante y fraccionada
            </p>
          </div>
          <div className="min-hero-actions">
            <button className="min-btn-outline" onClick={() => window.location.reload()}>
              ↻ Actualizar Lista
            </button>
            <button className="min-btn-primary" onClick={() => alert('Nuevo Tipo de Carga')}>
              + Nuevo Tipo de Carga
            </button>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">Tipos Catalogados</div>
            <div className="min-kpi-value">{tiposCargaDemo.length} Categorías</div>
            <div className="min-kpi-sub">● Estandarización Portuaria</div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">Modalidades</div>
            <div className="min-kpi-value">Marítimo / Fluvial</div>
            <div className="min-kpi-sub">● Cobertura Nacional</div>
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
            placeholder="Buscar por código o nombre de mercancía..."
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
                <th style={{ width: '14%' }}>Código</th>
                <th style={{ width: '38%' }}>Nombre / Descripción</th>
                <th style={{ width: '22%' }}>Unidad de Medida</th>
                <th style={{ width: '18%' }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filteredCargas.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span className="min-badge min-badge-gray">#{c.id}</span>
                  </td>
                  <td>
                    <span className="min-badge min-badge-blue">{c.codigo}</span>
                  </td>
                  <td>
                    <strong style={{ color: '#ffffff' }}>{c.nombre}</strong>
                  </td>
                  <td>{c.unidad_medida}</td>
                  <td>
                    <span className="min-badge min-badge-green">● {c.estado}</span>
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

export default TiposCarga;
