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
import { businessOutline, addOutline, refreshOutline, checkmarkCircleOutline } from 'ionicons/icons';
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

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Gestión de Terminales Portuarios</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="success">API CONECTADA: DENO DEPLOY</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Administración de Sedes y Muelles</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Módulo conectado a la API en producción en Deno Deploy:  
              <br />
              <code style={{ fontSize: '0.85rem', color: '#0a3d62' }}>{ENDPOINTS.TERMINAL}</code>
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={addOutline} />
                Nuevo Terminal
              </IonButton>
              <IonButton fill="outline" color="secondary" onClick={cargarTerminales}>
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
              <IonIcon icon={businessOutline} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Terminales Registrados en Base de Datos (Neon)
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            {loading && (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <IonSpinner name="crescent" color="primary" />
                <p>Cargando terminales desde Deno Deploy...</p>
              </div>
            )}

            {error && (
              <IonBadge color="danger" style={{ padding: '8px', width: '100%' }}>
                {error}
              </IonBadge>
            )}

            {!loading && !error && terminales.length === 0 && (
              <p>No hay terminales registrados.</p>
            )}

            {!loading && terminales.length > 0 && (
              <IonList>
                {terminales.map((t) => (
                  <IonItem key={t.id_terminal} lines="full">
                    <IonIcon slot="start" icon={checkmarkCircleOutline} color="success" />
                    <IonLabel>
                      <h2><strong>{t.nombre}</strong></h2>
                      <p>
                        Departamento: <strong>{t.departamento}</strong> | Vía: <strong>{t.tipo_via}</strong> | Muelles: <strong>{t.num_muelles}</strong>
                      </p>
                    </IonLabel>
                    <IonBadge slot="end" color={t.estado === 'Activo' ? 'success' : 'medium'}>
                      {t.estado}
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

export default Terminales;
