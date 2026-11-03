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
  IonGrid,
  IonRow,
  IonCol,
  IonBadge
} from '@ionic/react';
import {
  speedometerOutline,
  refreshOutline,
  trendingUpOutline,
  boatOutline,
  businessOutline,
  receiptOutline
} from 'ionicons/icons';

const Dashboard: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Panel Gerencial - SIGEP ENAPU</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <IonCard>
          <IonCardHeader>
            <IonCardSubtitle>
              <IonBadge color="primary">MÓDULO GENERAL</IonBadge>
            </IonCardSubtitle>
            <IonCardTitle>Dashboard Principal de Operaciones y Finanzas</IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <p>
              Bienvenido al Sistema de Información Gerencial <strong>SIGEP-ENAPU</strong>. 
              Desde aquí se monitorean los indicadores clave de desempeño (KPIs), el cumplimiento del PEI y las alertas tempranas.
            </p>
            <div style={{ marginTop: '16px' }}>
              <IonButton color="primary">
                <IonIcon slot="start" icon={refreshOutline} />
                Actualizar Indicadores
              </IonButton>
            </div>
          </IonCardContent>
        </IonCard>

        {/* Tarjetas de Resumen Rápido */}
        <IonGrid>
          <IonRow>
            <IonCol size="12" sizeMd="4">
              <IonCard>
                <IonCardHeader>
                  <IonCardSubtitle>Terminales Portuarios</IonCardSubtitle>
                  <IonCardTitle>5 Terminales Activos</IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <p>Ilo, Iquitos, Yurimaguas, Huacho-Supe y Muelle Arica.</p>
                  <IonButton fill="clear" routerLink="/terminales">
                    <IonIcon slot="start" icon={businessOutline} /> Ver Terminales
                  </IonButton>
                </IonCardContent>
              </IonCard>
            </IonCol>

            <IonCol size="12" sizeMd="4">
              <IonCard>
                <IonCardHeader>
                  <IonCardSubtitle>Operaciones en Curso</IonCardSubtitle>
                  <IonCardTitle>Tráfico y Naves</IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <p>Monitoreo en tiempo real del atraque, desatraque y movimiento de carga.</p>
                  <IonButton fill="clear" color="secondary" routerLink="/operaciones">
                    <IonIcon slot="start" icon={boatOutline} /> Ver Operaciones
                  </IonButton>
                </IonCardContent>
              </IonCard>
            </IonCol>

            <IonCol size="12" sizeMd="4">
              <IonCard>
                <IonCardHeader>
                  <IonCardSubtitle>Facturación Consolidada</IonCardSubtitle>
                  <IonCardTitle>Servicios SIA</IonCardTitle>
                </IonCardHeader>
                <IonCardContent>
                  <p>Control de tarifas, comprobantes emitidos y estado de cobranzas.</p>
                  <IonButton fill="clear" color="success" routerLink="/facturas">
                    <IonIcon slot="start" icon={receiptOutline} /> Ver Facturación
                  </IonButton>
                </IonCardContent>
              </IonCard>
            </IonCol>
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Dashboard;
