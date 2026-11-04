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
  personCircleOutline,
  shieldCheckmarkOutline,
  personOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  funnelOutline,
  mailOutline,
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
  const [showAlert, setShowAlert] = useState<boolean>(false);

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
    setShowAlert(true);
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
          <div className="hub-col-name">Usuario / Nombre y Credencial (Toca para ver detalles)</div>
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
                title="Toca para desplegar los datos de la cuenta"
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

        {/* 7. Alerta Nativa de Detalles del Usuario */}
        <IonAlert
          isOpen={showAlert}
          onDidDismiss={() => setShowAlert(false)}
          header={selectedUser?.nombres_apellidos || 'Cuenta de Usuario'}
          subHeader={selectedUser ? `@${selectedUser.nombre_usuario} • Rol: ${selectedUser.rol}` : ''}
          message={
            selectedUser
              ? `• ID Usuario: #${selectedUser.id_usuario}\n• Correo Electrónico: ${selectedUser.correo}\n• Permisos / Nivel: ${selectedUser.rol}\n• Estado de la Cuenta: ${selectedUser.estado}\n• Encargada de Seguridad: Yazmin Llacua (ENAPU S.A.)`
              : ''
          }
          buttons={['Cerrar']}
        />
      </IonContent>
    </IonPage>
  );
};

export default Usuarios;
