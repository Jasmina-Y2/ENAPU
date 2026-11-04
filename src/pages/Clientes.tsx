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
  IonModal,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  peopleOutline,
  globeOutline,
  personOutline,
  businessOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  cardOutline,
  closeOutline,
  mailOutline,
} from 'ionicons/icons';

interface ClienteDemo {
  id: number;
  ruc: string;
  razon_social: string;
  pais: string;
  tipo: string;
  estado: string;
}

const Clientes: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('todos');
  const [selectedCliente, setSelectedCliente] = useState<ClienteDemo | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);

  const clientesDemo: ClienteDemo[] = [
    { id: 1, ruc: '20100047218', razon_social: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.', pais: 'Perú', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 2, ruc: '20512836201', razon_social: 'MAERSK PERU S.A.', pais: 'Dinamarca', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 3, ruc: '20254053891', razon_social: 'MEDITERRANEAN SHIPPING COMPANY DEL PERU S.A.C.', pais: 'Suiza', tipo: 'Línea Naviera', estado: 'Activo' },
    { id: 4, ruc: '20305849204', razon_social: 'MINERA CHINALCO PERU S.A.', pais: 'Perú', tipo: 'Cliente Exportador', estado: 'Activo' },
    { id: 5, ruc: '20504938201', razon_social: 'SOUTHERN PERU COPPER CORPORATION', pais: 'Perú', tipo: 'Cliente Minero', estado: 'Activo' },
  ];

  const abrirDetalle = (c: ClienteDemo) => {
    setSelectedCliente(c);
    setShowModal(true);
  };

  const filteredClientes = clientesDemo.filter((c) => {
    const matchesSearch =
      c.razon_social.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.ruc.includes(searchTerm) ||
      c.tipo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTipo =
      filterTipo === 'todos' || c.tipo.toLowerCase().includes(filterTipo.toLowerCase());
    return matchesSearch && matchesTipo;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Clientes y Navieras</IonTitle>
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
            <h1 className="hub-title">Clientes y Navieras</h1>
            <span className="hub-title-count">{clientesDemo.length} Empresas</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={() => window.location.reload()}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => alert('Nuevo Cliente')}>
              <IonIcon slot="start" icon={addOutline} />
              + Nuevo Cliente
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Clasificación:
          </span>
          <div
            className={`hub-filter-chip ${filterTipo === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterTipo('todos')}
          >
            Todas ({clientesDemo.length})
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'naviera' ? 'active' : ''}`}
            onClick={() => setFilterTipo('naviera')}
          >
            <IonIcon icon={globeOutline} /> Líneas Navieras
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'minero' ? 'active' : ''}`}
            onClick={() => setFilterTipo('minero')}
          >
            <IonIcon icon={businessOutline} /> Clientes Mineros
          </div>
          <div
            className={`hub-filter-chip ${filterTipo === 'exportador' ? 'active' : ''}`}
            onClick={() => setFilterTipo('exportador')}
          >
            <IonIcon icon={cardOutline} /> Exportadores
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={peopleOutline} /> Cartera Registrada
            </div>
            <div className="min-kpi-value">{clientesDemo.length} Empresas</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Clientes Habilitados
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={globeOutline} /> Líneas Navieras
            </div>
            <div className="min-kpi-value">3 Internacionales</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cobertura Global
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personOutline} /> Encargada de Módulo
            </div>
            <div className="min-kpi-value">Yazmin Llacua</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Asignación Oficial
            </div>
          </div>
        </div>

        {/* 5. Encabezados de Columna estilo Unity Hub */}
        <div className="hub-list-header">
          <div className="hub-col-name">Empresa / Razón Social y RUC (Toca para abrir detalles)</div>
          <div className="hub-col-meta">Clasificación</div>
          <div className="hub-col-status">Estado Comercial</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {filteredClientes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron clientes con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredClientes.map((c) => (
              <div
                className="hub-item-card"
                key={c.id}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(c)}
                title="Toca para abrir la ficha comercial"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={businessOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{c.razon_social}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={cardOutline} style={{ fontSize: '13px' }} />
                      RUC: {c.ruc} &bull; Origen: {c.pais} &bull; ID #{c.id}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <span className="hub-col-meta">
                    <span className="min-chip min-chip-blue">
                      <IonIcon icon={globeOutline} />
                      {c.tipo}
                    </span>
                  </span>

                  <span className="hub-col-status">
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} />
                      {c.estado}
                    </span>
                  </span>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirDetalle(c);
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

        {/* 7. MODAL ELEGANTE DE FICHA COMERCIAL DE CLIENTE */}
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
            {/* Header del Modal */}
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
                  <IonIcon icon={businessOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    Cartera Comercial ENAPU S.A.
                  </div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' }}>
                    {selectedCliente?.razon_social}
                  </h2>
                </div>
              </div>

              <IonButton fill="clear" color="medium" onClick={() => setShowModal(false)} style={{ '--padding-start': '6px', '--padding-end': '6px' }}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedCliente && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      RUC Tributario
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                      {selectedCliente.ruc}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      País de Origen
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0c66e4' }}>
                      {selectedCliente.pais}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Clasificación
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                      {selectedCliente.tipo}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Estado Comercial
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <IonIcon icon={checkmarkCircleOutline} />
                      {selectedCliente.estado}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={personOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>
                      Ejecutiva Comercial
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                      Yazmin Llacua &bull; ENAPU S.A.
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      Gestión de contratos y líneas navieras
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowModal(false)} style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    Cerrar
                  </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }} onClick={() => alert(`Consulta SUNAT para RUC ${selectedCliente.ruc}`)}>
                    Verificar en SUNAT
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

export default Clientes;
