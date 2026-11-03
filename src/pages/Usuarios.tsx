import React, { useEffect, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonIcon,
  IonBadge,
  IonList,
  IonItem,
  IonLabel,
  IonSpinner,
} from '@ionic/react';
import { personCircleOutline, addOutline, refreshOutline, shieldCheckmarkOutline } from 'ionicons/icons';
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

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Usuarios y Roles del Sistema</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="danger">ENCARGADA: YAZMIN LLACUA</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Administración de Cuentas y Control de Acceso</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Módulo conectado a la API Deno Deploy:  
              <br />
              <code style={{ fontSize: '0.85rem', color: '#0a3d62' }}>{ENDPOINTS.USUARIO}</code>
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={addOutline} />
                Nuevo Usuario
              </IonButton>
              <IonButton fill="outline" color="secondary" onClick={cargarUsuarios}>
                <IonIcon slot="start" icon={refreshOutline} />
                Actualizar Lista
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Listado en Tiempo Real desde la API */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle style={{ fontSize: '1.1rem' }}>
              <IonIcon icon={shieldCheckmarkOutline} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Usuarios Registrados (PostgreSQL Neon)
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            {loading && (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <IonSpinner name="crescent" color="primary" />
                <p>Cargando usuarios desde Deno Deploy...</p>
              </div>
            )}

            {error && (
              <IonBadge color="danger" style={{ padding: '8px', width: '100%' }}>
                {error}
              </IonBadge>
            )}

            {!loading && !error && usuarios.length === 0 && (
              <p>No hay usuarios registrados.</p>
            )}

            {!loading && usuarios.length > 0 && (
              <IonList>
                {usuarios.map((u) => (
                  <IonItem key={u.id_usuario} lines="full">
                    <IonIcon slot="start" icon={personCircleOutline} color="primary" />
                    <IonLabel>
                      <h2><strong>{u.nombres_apellidos}</strong> (@{u.nombre_usuario})</h2>
                      <p>
                        Correo: <strong>{u.correo}</strong> | Sede: <strong>{u.terminal_nombre || 'Nacional / Central'}</strong>
                      </p>
                    </IonLabel>
                    <IonBadge slot="end" color="tertiary">
                      {u.rol}
                    </IonBadge>
                  </IonItem>
                ))}
              </IonList>
            )}
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default Usuarios;
