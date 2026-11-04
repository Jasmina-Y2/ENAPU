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
  IonModal,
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
  closeOutline,
  mapOutline,
  callOutline,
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
  const [showModal, setShowModal] = useState<boolean>(false);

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
    setShowModal(true);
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
          <div className="hub-col-name">Terminal / Sede Portuaria (Toca para abrir detalles)</div>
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
                title="Toca para abrir la ficha del terminal"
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
                      title="Abrir ficha detallada"
                    >
                      <IonIcon icon={ellipsisHorizontalOutline} />
                    </IonButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 7. MODAL ELEGANTE Y MINIMALISTA DE DETALLES DEL TERMINAL */}
        <IonModal
          isOpen={showModal}
          onDidDismiss={() => setShowModal(false)}
          initialBreakpoint={0.75}
          breakpoints={[0, 0.5, 0.75, 1]}
          style={{
            '--border-radius': '18px',
          }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            {/* Cabecera del Modal */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '16px',
                borderBottom: '1px solid #e2e8f0',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '12px',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    color: '#0c66e4',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    flexShrink: 0,
                  }}
                >
                  <IonIcon
                    icon={selectedTerminal?.tipo_via === 'Marítimo' ? boatOutline : waterOutline}
                  />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#0c66e4',
                      textTransform: 'uppercase',
                      letterSpacing: '0.6px',
                    }}
                  >
                    Ficha Técnica del Terminal
                  </div>
                  <h2
                    style={{
                      margin: '2px 0 0 0',
                      fontSize: '1.25rem',
                      fontWeight: 700,
                      color: '#0f172a',
                      letterSpacing: '-0.3px',
                    }}
                  >
                    {selectedTerminal?.nombre}
                  </h2>
                </div>
              </div>

              <IonButton
                fill="clear"
                color="medium"
                onClick={() => setShowModal(false)}
                style={{ '--padding-start': '6px', '--padding-end': '6px' }}
              >
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {/* Contenido / Grilla de Datos del Terminal */}
            {selectedTerminal && (
              <div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                    gap: '12px',
                    marginBottom: '20px',
                  }}
                >
                  {/* Departamento / Ubicación */}
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '14px 16px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#64748b',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        marginBottom: '6px',
                      }}
                    >
                      <IonIcon icon={locationOutline} /> Ubicación Sede
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                      {selectedTerminal.departamento}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                      Territorio Peruano
                    </div>
                  </div>

                  {/* Vía de Acceso */}
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '14px 16px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#64748b',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        marginBottom: '6px',
                      }}
                    >
                      <IonIcon icon={boatOutline} /> Vía de Acceso
                    </div>
                    <div
                      style={{
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        color: '#0c66e4',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      {selectedTerminal.tipo_via}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                      Conexión Logística
                    </div>
                  </div>

                  {/* Muelles Operativos */}
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '14px 16px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#64748b',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        marginBottom: '6px',
                      }}
                    >
                      <IonIcon icon={layersOutline} /> Muelles
                    </div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                      {selectedTerminal.num_muelles}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#059669', marginTop: '2px', fontWeight: 600 }}>
                      Operativos y Activos
                    </div>
                  </div>

                  {/* Estado Operativo */}
                  <div
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      padding: '14px 16px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: '#64748b',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        marginBottom: '6px',
                      }}
                    >
                      <IonIcon icon={checkmarkCircleOutline} /> Estado
                    </div>
                    <div
                      style={{
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        color: '#059669',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <IonIcon icon={checkmarkCircleOutline} />
                      {selectedTerminal.estado}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>
                      Autorizado por APN
                    </div>
                  </div>
                </div>

                {/* Banner de Responsable de Módulo */}
                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '12px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    marginBottom: '24px',
                  }}
                >
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '8px',
                      background: '#ffffff',
                      color: '#0c66e4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      border: '1px solid #bfdbfe',
                      flexShrink: 0,
                    }}
                  >
                    <IonIcon icon={personOutline} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>
                      Responsable de Infraestructura
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                      Steven Cañete &bull; ENAPU S.A.
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      Asignación oficial en el sistema de gestión portuaria
                    </div>
                  </div>
                </div>

                {/* Botones de Acción del Modal */}
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton
                    fill="outline"
                    color="medium"
                    onClick={() => setShowModal(false)}
                    style={{ '--border-radius': '8px', fontWeight: 600 }}
                  >
                    Cerrar
                  </IonButton>
                  <IonButton
                    color="primary"
                    style={{ '--border-radius': '8px', fontWeight: 600 }}
                    onClick={() => {
                      const query = encodeURIComponent(`${selectedTerminal.nombre} ${selectedTerminal.departamento} Peru`);
                      window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
                    }}
                  >
                    <IonIcon slot="start" icon={locationOutline} />
                    Abrir en Google Maps
                  </IonButton>
                </div>
              </div>
            )}
          </div>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Terminales;
