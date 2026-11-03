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
import { peopleOutline, addOutline, refreshOutline } from 'ionicons/icons';

const Clientes: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Clientes y Líneas Navieras</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="success">CARTERA COMERCIAL</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Padrón de Clientes y Empresas Portuarias</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Módulo comercial para el registro y administración de clientes, líneas navieras, agencias de aduana, 
              empresas mineras y usuarios exportadores/importadores (RUC, razón social, país, contacto).
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={addOutline} />
                Nuevo Cliente
              </IonButton>
              <IonButton fill="outline" color="secondary">
                <IonIcon slot="start" icon={refreshOutline} />
                Actualizar Clientes
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Tarjeta de plantilla para el compañero asignado */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle style={{ fontSize: '1.1rem' }}>
              <IonIcon icon={peopleOutline} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Espacio de Trabajo Asignado
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ color: '#666' }}>
              Aquí el compañero a cargo conectará la tabla <code>cliente</code> mediante la API <code>/api/cliente</code> para consultar, agregar, editar y gestionar la cartera de clientes.
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default Clientes;
