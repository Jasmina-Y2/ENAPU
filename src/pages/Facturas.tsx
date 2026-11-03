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
import { receiptOutline, addOutline, refreshOutline, documentTextOutline } from 'ionicons/icons';

const Facturas: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Facturación y Cobranzas</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="success">MÓDULO FINANCIERO</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Emisión y Control de Facturas Electrónicas</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Módulo financiero para la emisión de comprobantes de pago vinculados a operaciones portuarias, 
              control de importes en Soles (PEN) y Dólares (USD), cálculo del IGV y seguimiento del estado de cobranza.
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={addOutline} />
                Emitir Factura
              </IonButton>
              <IonButton fill="outline" color="secondary">
                <IonIcon slot="start" icon={refreshOutline} />
                Recargar Facturas
              </IonButton>
              <IonButton fill="clear" color="tertiary" routerLink="/detalle_factura">
                <IonIcon slot="start" icon={documentTextOutline} />
                Ver Detalles de Ítems
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Tarjeta de plantilla para el compañero asignado */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle style={{ fontSize: '1.1rem' }}>
              <IonIcon icon={receiptOutline} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Espacio de Trabajo Asignado
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ color: '#666' }}>
              Aquí el compañero a cargo conectará la tabla <code>factura</code> mediante la API <code>/api/factura</code> para registrar comprobantes y gestionar cobranzas.
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default Facturas;
