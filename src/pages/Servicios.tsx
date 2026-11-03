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
import { pricetagsOutline, addOutline, refreshOutline } from 'ionicons/icons';

const Servicios: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Catálogo de Servicios y Tarifas</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="primary">TARIFARIO PORTUARIO</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Servicios Portuarios y Tarifas Base (SIA)</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Módulo del Sistema Integral Administrativo (SIA) que gestiona el tarifario oficial de ENAPU S.A. 
              (uso de amarradero, estiba/desestiba, almacenaje, remolque, practicaje y suministro de agua/energía).
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={addOutline} />
                Nuevo Servicio
              </IonButton>
              <IonButton fill="outline" color="secondary">
                <IonIcon slot="start" icon={refreshOutline} />
                Actualizar Tarifas
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Tarjeta de plantilla para el compañero asignado */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle style={{ fontSize: '1.1rem' }}>
              <IonIcon icon={pricetagsOutline} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Espacio de Trabajo Asignado
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ color: '#666' }}>
              Aquí el compañero a cargo conectará la tabla <code>servicio</code> mediante la API <code>/api/servicio</code> para consultar tarifas base y unidades de cobro.
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default Servicios;
