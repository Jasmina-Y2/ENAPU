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
import { navigateOutline, addOutline, refreshOutline } from 'ionicons/icons';

const Naves: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Gestión de Naves y Embarcaciones</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="secondary">FLOTA Y EMBARCACIONES</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Padrón de Naves Marítimas y Fluviales</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Módulo de registro y consulta de embarcaciones atendidas en los terminales de ENAPU S.A. 
              (matrícula IMO, tipo de buque, tonelaje de registro bruto - TRB, bandera y armador/cliente).
            </p>
            <div style={{ marginTop: '16px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={addOutline} />
                Registrar Nave
              </IonButton>
              <IonButton fill="outline" color="secondary">
                <IonIcon slot="start" icon={refreshOutline} />
                Actualizar Naves
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Tarjeta de plantilla para el compañero asignado */}
        <IonCard>
          <IonCardHeader>
            <IonCardTitle style={{ fontSize: '1.1rem' }}>
              <IonIcon icon={navigateOutline} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Espacio de Trabajo Asignado
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p style={{ color: '#666' }}>
              Aquí el compañero a cargo conectará la tabla <code>nave</code> mediante la API <code>/api/nave</code> para el catálogo de embarcaciones.
            </p>
          </IonCardContent>
        </IonCard>
      </IonContent>
    </IonPage>
  );
};

export default Naves;
