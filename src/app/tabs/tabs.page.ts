import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { calendarOutline, statsChartOutline, optionsOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="hoje"><ion-icon name="calendar-outline" /><ion-label>Registrar</ion-label></ion-tab-button>
        <ion-tab-button tab="historico"><ion-icon name="stats-chart-outline" /><ion-label>Histórico</ion-label></ion-tab-button>
        <ion-tab-button tab="itens"><ion-icon name="options-outline" /><ion-label>Personalizar</ion-label></ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  constructor() {
    addIcons({ calendarOutline, statsChartOutline, optionsOutline });
  }
}
