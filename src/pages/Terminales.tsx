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
  IonAlert,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  businessOutline,
  personOutline,
  layersOutline,
  boatOutline,
  locationOutline,
  waterOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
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
  const [filterVia, setFilterVia] = useState<string>('todos');
  const [selectedTerminal, setSelectedTerminal] = useState<Terminal | null>(null);
  const [showAlert, setShowAlert] = useState<boolean>(false);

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

  const abrirDetalle = (terminal: Terminal) => {
    setSelectedTerminal(terminal);
    setShowAlert(true);
  };

  const filteredTerminales = terminales.filter((t) => {
    const matchesSearch =
      t.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.departamento.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.tipo_via.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filterVia === 'todos' || t.tipo_via.toLowerCase() === filterVia.toLowerCase());
    const matchesVia =
      filterVia === 'todos' || t.tipo_via.toLowerCase() === filterVia.toLowerCase();
    return matchesSearch && matchesVia;
  });

  return (
    <IonPage>
      {/* 1. Barra de Título Superior Nativa */}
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
        {/* 2. Encabezado de Página estilo Unity Hub (Projects Header) */}
        <div className="hub-page-header">
          <div className="hub-title-group">
            <h1 className="hub-title">Terminales Portuarios</h1>
            <span className="hub-title-count">{terminales.length || 5} Sedes</span>
          </div>

          <div className="hub-header-actions">
            {/* Buscador compacto a la derecha estilo Unity Hub Search */}
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar..."
              className="hub-searchbar"
              debounce={150}
            />

            {/* Botón secundario Actualizar */}
            <IonButton className="hub-secondary-btn" onClick={cargarTerminales}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            {/* Botón azul principal estilo '+ New project' de Unity Hub */}
            <IonButton className="hub-primary-btn" onClick={() => alert('Formulario de Nuevo Terminal')}>
              <IonIcon slot="start" icon={addOutline} />
              + Nuevo Terminal
            </IonButton>
          </div>
        </div>

        {/* 3. Barra de Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Filtros:
          </span>
          <div
            className={`hub-filter-chip ${filterVia === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterVia('todos')}
          >
            Todas las Vías ({terminales.length})
          </div>
          <div
            className={`hub-filter-chip ${filterVia === 'marítimo' ? 'active' : ''}`}
            onClick={() => setFilterVia('marítimo')}
          >
            <IonIcon icon={boatOutline} /> Marítimo
          </div>
          <div
            className={`hub-filter-chip ${filterVia === 'fluvial' ? 'active' : ''}`}
            onClick={() => setFilterVia('fluvial')}
          >
            <IonIcon icon={waterOutline} /> Fluvial
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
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
              <IonIcon icon={personOutline} /> Encargado de Módulo
            </div>
            <div className="min-kpi-value">Steven Cañete</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Asignación Oficial
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Terminal / Sede Portuaria (Toca para ver detalles)</div>
          <div className="hub-col-meta">Vía de Acceso</div>
          <div className="hub-col-status">Estado Operativo</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Lista de Elementos Horizontales estilo Unity Hub Project Rows */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            <IonSpinner name="crescent" style={{ color: '#0c66e4', marginBottom: '12px' }} />
            <div>Cargando terminales portuarios desde la nube...</div>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ef4444' }}>
            <div>{error}</div>
            <IonButton fill="outline" color="primary" style={{ marginTop: '14px' }} onClick={cargarTerminales}>
              <IonIcon slot="start" icon={refreshOutline} />
              Reintentar
            </IonButton>
          </div>
        ) : filteredTerminales.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron terminales con el criterio o filtro seleccionado.
          </div>
        ) : (
          <div>
            {filteredTerminales.map((terminal) => (
              <div
                className="hub-item-card"
                key={terminal.id_terminal}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(terminal)}
                title="Toca para desplegar los detalles completos"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={terminal.tipo_via === 'Marítimo' ? boatOutline : waterOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{terminal.nombre}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={locationOutline} style={{ fontSize: '13px' }} />
                      {terminal.departamento} • {terminal.num_muelles} Muelles • ID #{terminal.id_terminal}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <span className="hub-col-meta">
                    <span className="min-chip min-chip-blue">
                      <IonIcon icon={terminal.tipo_via === 'Marítimo' ? boatOutline : waterOutline} />
                      {terminal.tipo_via}
                    </span>
                  </span>

                  <span className="hub-col-status">
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} />
                      {terminal.estado}
                    </span>
                  </span>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirDetalle(terminal);
                      }}
                      title="Opciones y detalles"
                    >
                      <IonIcon icon={ellipsisHorizontalOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. Alerta Nativa de Detalles del Terminal */}
        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header={selectedTerminal?.nombre || 'Detalle del Terminal'}
          subHeader={selectedTerminal ? `Departamento: ${selectedTerminal.departamento} • Sede Oficial ENAPU` : ''}
          message={
            selectedTerminal
              ? `• ID de Registro: #${selectedTerminal.id_terminal}\n• Vía de Acceso: ${selectedTerminal.tipo_via}\n• Muelles Operativos: ${selectedTerminal.num_muelles} muelles\n• Estado Operativo: ${selectedTerminal.estado}\n• Encargado de Módulo: Steven Cañete (ENAPU S.A.)`
              : ''
          }
          buttons={[
            {
              text: 'Cerrar',
              role: 'cancel',
            },
            {
              text: 'Ver en Mapa',
              handler: () => {
                if (selectedTerminal) {
                  const query = encodeURIComponent(`${selectedTerminal.nombre} ${selectedTerminal.departamento} Peru`);
                  window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
                }
              },
            },
          ]}
        />
      </IonContent>
    </IonPage>
  );
};

export default Terminales;
