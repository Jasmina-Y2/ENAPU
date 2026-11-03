import React from 'react';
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
  IonBadge
} from '@ionic/react';
import { cubeOutline, addOutline, refreshOutline } from 'ionicons/icons';

const TiposCarga: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Tipos y Categorías de Carga</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="warning">CLASIFICACIÓN DE MERCANCÍAS</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Padrón de Tipos de Carga Portuaria</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Módulo para clasificar y categorizar la carga movilizada en los muelles de ENAPU S.A. 
              (Granel sólido, granel líquido, contenedores TEU, carga fraccionada, indicador de mercancías peligrosas IMO).
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={addOutline} />
                Nuevo Tipo de Carga
              </IonButton>
              <IonButton fill="outline" color="secondary">
                <IonIcon slot="start" icon={refreshOutline} />
                Actualizar Lista
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Tarjeta de plantilla para el compañero asignado */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle style={{ fontSize: '1.1rem' }}>
              <IonIcon icon={cubeOutline} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Espacio de Trabajo Asignado
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ color: '#666' }}>
              Aquí el compañero a cargo conectará la tabla <code>tipo_carga</code> mediante la API <code>/api/tipo_carga</code> para la gestión y tarifación por tipo de carga.
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default TiposCarga;
