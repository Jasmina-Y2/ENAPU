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
  personCircleOutline,
  shieldCheckmarkOutline,
  personOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  mailOutline,
  closeOutline,
  keyOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';

interface Usuario {
  id_usuario: number;
  nombres_apellidos: string;
  nombre_usuario: string;
  correo: string;
  rol: string;
  estado: string;
  terminal_nombre?: string;
}

const Usuarios: React.FC = () => {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterRol, setFilterRol] = useState<string>('todos');
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [showModal, setShowModal] = useState<boolean>(false);

  const cargarUsuarios = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(ENDPOINTS.USUARIO);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        setUsuarios(json.data);
      } else {
        setError('No se pudo obtener la lista de usuarios');
      }
    } catch (err: any) {
      setError(`Error de conexión: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const abrirDetalle = (u: Usuario) => {
    setSelectedUser(u);
    setShowModal(true);
  };

  const filteredUsuarios = usuarios.filter((u) => {
    const matchesSearch =
      u.nombres_apellidos?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.nombre_usuario?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.correo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.rol?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRol =
      filterRol === 'todos' || u.rol?.toLowerCase().includes(filterRol.toLowerCase());
    return matchesSearch && matchesRol;
  });

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Usuarios y Roles</IonTitle>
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
            <h1 className="hub-title">Usuarios y Roles</h1>
            <span className="hub-title-count">{usuarios.length} Cuentas</span>
          </div>

          <div className="hub-header-actions">
            <IonSearchbar
              value={searchTerm}
              onIonInput={(e) => setSearchTerm(e.detail.value!)}
              placeholder="Buscar..."
              className="hub-searchbar"
              debounce={150}
            />

            <IonButton className="hub-secondary-btn" onClick={cargarUsuarios}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar
            </IonButton>

            <IonButton className="hub-primary-btn" onClick={() => alert('Nuevo Usuario')}>
              <IonIcon slot="start" icon={addOutline} />
              + Nuevo Usuario
            </IonButton>
          </div>
        </div>

        {/* 3. Filtros estilo Unity Hub ('Editor version v', 'Platform v') */}
        <div className="hub-filters-row">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
            <IonIcon icon={funnelOutline} /> Rol:
          </span>
          <div
            className={`hub-filter-chip ${filterRol === 'todos' ? 'active' : ''}`}
            onClick={() => setFilterRol('todos')}
          >
            Todos ({usuarios.length})
          </div>
          <div
            className={`hub-filter-chip ${filterRol === 'admin' ? 'active' : ''}`}
            onClick={() => setFilterRol('admin')}
          >
            <IonIcon icon={shieldCheckmarkOutline} /> Administradores
          </div>
          <div
            className={`hub-filter-chip ${filterRol === 'operador' ? 'active' : ''}`}
            onClick={() => setFilterRol('operador')}
          >
            <IonIcon icon={personOutline} /> Operadores
          </div>
        </div>

        {/* 4. Métricas Rápidas Operativas (KPIs) */}
        <div className="min-kpi-grid">
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={personCircleOutline} /> Usuarios Registrados
            </div>
            <div className="min-kpi-value">{usuarios.length}</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Cuentas en Sistema
            </div>
          </div>
          <div className="min-kpi-card">
            <div className="min-kpi-label">
              <IonIcon icon={shieldCheckmarkOutline} /> Roles Activos
            </div>
            <div className="min-kpi-value">Admin / Operador</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Niveles de Seguridad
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
          <div className="hub-col-name">Usuario / Nombre y Credencial (Toca para abrir detalles)</div>
          <div className="hub-col-meta">Nivel de Acceso</div>
          <div className="hub-col-status">Estado de Cuenta</div>
          <div className="hub-col-actions"></div>
        </div>

        {/* 6. Filas Horizontales estilo Unity Hub Project Rows */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            <IonSpinner name="crescent" style={{ color: '#0c66e4', marginBottom: '12px' }} />
            <div>Cargando lista de usuarios desde la nube...</div>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ef4444' }}>
            <div>{error}</div>
            <IonButton fill="outline" color="primary" style={{ marginTop: '14px' }} onClick={cargarUsuarios}>
              <IonIcon slot="start" icon={refreshOutline} />
              Reintentar
            </IonButton>
          </div>
        ) : filteredUsuarios.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
            No se encontraron usuarios con el criterio de búsqueda.
          </div>
        ) : (
          <div>
            {filteredUsuarios.map((u) => (
              <div
                className="hub-item-card"
                key={u.id_usuario}
                style={{ cursor: 'pointer' }}
                onClick={() => abrirDetalle(u)}
                title="Toca para abrir la ficha de usuario"
              >
                <div className="hub-item-left">
                  <IonIcon icon={chevronForwardOutline} className="hub-chevron" />
                  <div className="hub-item-icon-box">
                    <IonIcon icon={personCircleOutline} />
                  </div>
                  <div className="hub-item-details">
                    <div className="hub-item-name">{u.nombres_apellidos}</div>
                    <div className="hub-item-path">
                      <IonIcon icon={mailOutline} style={{ fontSize: '13px' }} />
                      @{u.nombre_usuario} &bull; {u.correo} &bull; ID #{u.id_usuario}
                    </div>
                  </div>
                </div>

                <div className="hub-item-right">
                  <span className="hub-col-meta">
                    <span className="min-chip min-chip-blue">
                      <IonIcon icon={shieldCheckmarkOutline} />
                      {u.rol}
                    </span>
                  </span>

                  <span className="hub-col-status">
                    <span className="min-badge min-badge-green">
                      <IonIcon icon={checkmarkCircleOutline} />
                      {u.estado}
                    </span>
                  </span>

                  <div className="hub-col-actions">
                    <IonButton
                      fill="clear"
                      className="hub-action-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirDetalle(u);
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

        {/* 7. MODAL ELEGANTE DE PERFIL Y CREDENCIALES DE USUARIO */}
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
                  <IonIcon icon={personCircleOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                    Control de Acceso y Credenciales
                  </div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', letterSpacing: '-0.3px' }}>
                    {selectedUser?.nombres_apellidos}
                  </h2>
                </div>
              </div>

              <IonButton fill="clear" color="medium" onClick={() => setShowModal(false)} style={{ '--padding-start': '6px', '--padding-end': '6px' }}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedUser && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Usuario de Acceso
                    </div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                      @{selectedUser.nombre_usuario}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Correo Corporativo
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#0c66e4', wordBreak: 'break-all' }}>
                      {selectedUser.correo}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Nivel de Permisos
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
                      Rol: {selectedUser.rol}
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Estado de Cuenta
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <IonIcon icon={checkmarkCircleOutline} />
                      {selectedUser.estado}
                    </div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>
                      Encargada de Seguridad y Accesos
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                      Yazmin Llacua &bull; ENAPU S.A.
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      Autenticación segura para operadores y administradores
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowModal(false)} style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    Cerrar
                  </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }} onClick={() => alert(`Gestor de permisos para ${selectedUser.nombres_apellidos}`)}>
                    Editar Permisos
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

export default Usuarios;
