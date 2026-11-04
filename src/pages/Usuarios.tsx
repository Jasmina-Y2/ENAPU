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
  personCircleOutline,
  shieldCheckmarkOutline,
  lockClosedOutline,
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

  const filteredUsuarios = usuarios.filter((u) =>
    u.nombres_apellidos?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.nombre_usuario?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.correo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.rol?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        {/* 2. Hero de Página Minimalista con IonButton */}
        <div className="min-page-hero">
          <div className="min-hero-title-group">
            <div className="min-hero-badge">
              <IonIcon icon={personCircleOutline} style={{ marginRight: '4px' }} />
              Administración - Seguridad
            </div>
            <h1 className="min-hero-title">Usuarios y Roles</h1>
            <p className="min-hero-subtitle">
              Control de accesos, roles de operadores, administradores y permisos de sede
            </p>
          </div>
          <div className="min-hero-actions">
            <IonButton fill="outline" color="primary" onClick={cargarUsuarios}>
              <IonIcon slot="start" icon={refreshOutline} />
              Actualizar Lista
            </IonButton>
            <IonButton color="primary" onClick={() => alert('Nuevo Usuario')}>
              <IonIcon slot="start" icon={addOutline} />
              Nuevo Usuario
            </IonButton>
          </div>
        </div>

        {/* 3. Fila de KPIs Minimalistas con IonIcon */}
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
              <IonIcon icon={lockClosedOutline} /> Autenticación Cloud
            </div>
            <div className="min-kpi-value">Deno API</div>
            <div className="min-kpi-sub">
              <IonIcon icon={checkmarkCircleOutline} /> Neon PostgreSQL Online
            </div>
          </div>
        </div>

        {/* 4. IonSearchbar Componente Oficial de Ionic */}
        <IonSearchbar
          value={searchTerm}
          onIonInput={(e) => setSearchTerm(e.detail.value!)}
          placeholder="Buscar por nombre, usuario, correo o rol..."
          debounce={150}
        />

        {/* 5. Tabla de Datos Minimalista */}
        <div className="min-table-wrapper">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#94a3b8' }}>
              <IonSpinner name="crescent" style={{ color: '#2563eb', marginBottom: '12px' }} />
              <div>Cargando lista de usuarios...</div>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '30px 20px', color: '#ef4444' }}>
              <div>{error}</div>
              <IonButton fill="outline" color="primary" style={{ marginTop: '14px' }} onClick={cargarUsuarios}>
                <IonIcon slot="start" icon={refreshOutline} />
                Reintentar
              </IonButton>
            </div>
          ) : (
            <table className="min-table">
              <thead>
                <tr>
                  <th style={{ width: '8%' }}>ID</th>
                  <th style={{ width: '28%' }}>Nombres y Apellidos</th>
                  <th style={{ width: '18%' }}>Usuario</th>
                  <th style={{ width: '24%' }}>Correo Electrónico</th>
                  <th style={{ width: '12%' }}>Rol</th>
                  <th style={{ width: '10%' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsuarios.map((u) => (
                  <tr key={u.id_usuario}>
                    <td>
                      <span className="min-badge min-badge-gray">#{u.id_usuario}</span>
                    </td>
                    <td>
                      <strong style={{ color: '#0f172a' }}>{u.nombres_apellidos}</strong>
                    </td>
                    <td>
                      <span style={{ color: '#94a3b8' }}>@{u.nombre_usuario}</span>
                    </td>
                    <td>{u.correo}</td>
                    <td>
                      <span className="min-badge min-badge-blue">{u.rol}</span>
                    </td>
                    <td>
                      <span className="min-badge min-badge-green">
                        <IonIcon icon={checkmarkCircleOutline} style={{ marginRight: '4px' }} />
                        {u.estado}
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

export default Usuarios;
