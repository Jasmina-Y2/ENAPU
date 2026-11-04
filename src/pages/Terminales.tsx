import React, { useEffect, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonSpinner,
  IonBadge,
  IonSearchbar,
  IonButton,
  IonIcon,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  businessOutline,
  cloudDoneOutline,
  layersOutline,
} from 'ionicons/icons';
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

  const filteredTerminales = terminales.filter((t) =>
    t.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.departamento.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.tipo_via.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista de Ionic */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Terminales Portuarios</IonTitle>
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
              <IonIcon icon={businessOutline} style={{ marginRight: '4px' }} />
              Modulo Operativo - Sedes
            </div>
            <h1 className="min-hero-title">Terminales Portuarios</h1>
            <p className="min-hero-subtitle">
              Administración de muelles, infraestructura y sedes portuarias nacionales
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="light" onClick={cargarTerminales}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Formulario de Nuevo Terminal')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo Terminal
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={businessOutline} /> Total Terminales
            </div>
            <div className="min-kpi-value">{terminales.length || 5}</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Sedes Activas
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={layersOutline} /> Infraestructura
            </div>
            <div className="min-kpi-value">
              {terminales.reduce((acc, curr) => acc + (curr.num_muelles || 0), 0) || 12}
            </div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Muelles Operativos
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={cloudDoneOutline} /> Servidor Cloud
            </div>
            <div className="min-kpi-value">Deno Deploy</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Neon PostgreSQL Online
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar terminal por nombre, departamento o tipo de via..."
          debounce={150}
        />

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#94a3b8' }}>
              <IonSpinner name="crescent" style={{ color: '#2563eb', marginBottom: '12px' }} />
              <div>Cargando terminales portuarios...</div>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '30px 20px', color: '#ef4444' }}>
              <div>{error}</div>
              <IonButton fill="outline" color="light" style={{ marginTop: '14px' }} onClick={cargarTerminales}>
                <IonIcon slot="start" icon={refreshOutline} />
                Reintentar
              </IonButton>
            </div>
          ) : (
            <table className="min-table">
              <thead>
                <tr>
                  <th style={{ width: '8%' }}>ID</th>
                  <th style={{ width: '32%' }}>Nombre del Terminal</th>
                  <th style={{ width: '22%' }}>Departamento</th>
                  <th style={{ width: '16%' }}>Tipo de Vía</th>
                  <th style={{ width: '12%' }}>Muelles</th>
                  <th style={{ width: '10%' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredTerminales.map((terminal) => (
                  <tr key={terminal.id_terminal}>
                    <td>
                      <span className="min-badge min-badge-gray">#{terminal.id_terminal}</span>
                    </td>
                    <td>
                      <strong style={{ color: '#ffffff' }}>{terminal.nombre}</strong>
                    </td>
                    <td>{terminal.departamento}</td>
                    <td>
                      <span className="min-badge min-badge-blue">{terminal.tipo_via}</span>
                    </td>
                    <td>{terminal.num_muelles} muelles</td>
                    <td>
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '4px' }} />
                        {terminal.estado}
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
