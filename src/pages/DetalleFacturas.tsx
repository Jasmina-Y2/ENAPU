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
import { documentTextOutline, addOutline, refreshOutline } from 'ionicons/icons';

const DetalleFacturas: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Detalle de Facturación</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="medium">LÍNEAS DE FACTURA</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Desglose de Ítems y Servicios Facturados</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Módulo de auditoría y detalle de facturación. Muestra las cantidades, tarifas unitarias 
              e importes liquidados por cada servicio brindado en la operación portuaria.
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={addOutline} />
                Agregar Ítem a Factura
              </IonButton>
              <IonButton fill="outline" color="secondary">
                <IonIcon slot="start" icon={refreshOutline} />
                Actualizar Detalles
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Tarjeta de plantilla para el compañero asignado */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle style={{ fontSize: '1.1rem' }}>
              <IonIcon icon={documentTextOutline} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Espacio de Trabajo Asignado
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ color: '#666' }}>
              Aquí el compañero a cargo conectará la tabla <code>detalle_factura</code> mediante la API <code>/api/detalle_factura</code> para desglosar ítems y subtotales.
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default DetalleFacturas;
