import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader, IonItem, IonLabel, IonToggle,
  IonButton, IonIcon, IonInput, IonSelect, IonSelectOption, IonCard, IonCardHeader, IonCardTitle,
  IonCardContent, IonNote, ToastController, AlertController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { trashOutline } from 'ionicons/icons';
import { DadosService } from '../core/dados.service';
import { Item, TipoItem } from '../core/models';

const NOMES_TIPO: Record<TipoItem, string> = {
  escala: 'Escala', simnao: 'Sim / não', numero: 'Número', texto: 'Texto livre',
};

@Component({
  selector: 'app-itens',
  imports: [
    FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonListHeader, IonItem, IonLabel,
    IonToggle, IonButton, IonIcon, IonInput, IonSelect, IonSelectOption, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonNote,
  ],
  template: `
    <ion-header><ion-toolbar color="primary"><ion-title>Personalizar</ion-title></ion-toolbar></ion-header>
    <ion-content>
      <ion-card>
        <ion-card-header><ion-card-title>Criar novo item</ion-card-title></ion-card-header>
        <ion-card-content>
          <ion-item>
            <ion-input label="Nome" labelPlacement="stacked" placeholder="ex.: Acne, Libido, Café" [(ngModel)]="novo.nome" />
          </ion-item>
          <ion-item>
            <ion-select label="Tipo" [(ngModel)]="novo.tipo">
              @for (t of tipos; track t) { <ion-select-option [value]="t">{{ nomeTipo[t] }}</ion-select-option> }
            </ion-select>
          </ion-item>
          @if (novo.tipo === 'escala') {
            <ion-item>
              <ion-input label="De" type="number" [(ngModel)]="novo.min" />
              <ion-input label="até" type="number" [(ngModel)]="novo.max" />
            </ion-item>
          }
          @if (novo.tipo === 'numero') {
            <ion-item><ion-input label="Unidade" placeholder="ex.: copos, km" [(ngModel)]="novo.unidade" /></ion-item>
          }
          <ion-button expand="block" class="ion-margin-top" [disabled]="!novo.nome.trim()" (click)="criar()">Adicionar item</ion-button>
        </ion-card-content>
      </ion-card>

      <ion-list>
        <ion-list-header><ion-label>O que eu registro</ion-label></ion-list-header>
        @for (item of dados.itens(); track item.id) {
          <ion-item>
            <ion-toggle [ngModel]="item.ativo" (ngModelChange)="dados.alternarItem(item, $event)">
              {{ item.nome }}
              <p class="sub">{{ descricao(item) }}{{ item.personalizado ? ' · criado por você' : '' }}</p>
            </ion-toggle>
            @if (item.personalizado) {
              <ion-button fill="clear" color="medium" slot="end" (click)="remover(item)" aria-label="Remover item">
                <ion-icon name="trash-outline" />
              </ion-button>
            }
          </ion-item>
        }
      </ion-list>
      <ion-note class="ion-padding">Itens desligados somem da tela de registro, mas os dados já salvos continuam no aparelho.</ion-note>

      <ion-card>
        <ion-card-header><ion-card-title>Dados no aparelho</ion-card-title></ion-card-header>
        <ion-card-content>
          <p>Perfil carregado: <strong>{{ dados.perfil() ?? 'nenhum' }}</strong> · {{ dados.registros().length }} dias registrados.</p>
          <p>Tudo fica salvo localmente (IndexedDB). Nada é enviado para a internet.</p>
          <ion-button color="danger" fill="outline" expand="block" class="ion-margin-top" (click)="apagar()">Apagar todos os dados</ion-button>
        </ion-card-content>
      </ion-card>
    </ion-content>
  `,
  styles: [`.sub { font-size: 12px; color: var(--ion-color-medium); margin: 2px 0 0; }`],
})
export class ItensPage implements OnInit {
  readonly dados = inject(DadosService);
  private toast = inject(ToastController);
  private alert = inject(AlertController);

  readonly tipos: TipoItem[] = ['escala', 'simnao', 'numero', 'texto'];
  readonly nomeTipo = NOMES_TIPO;
  novo = this.vazio();

  constructor() {
    addIcons({ trashOutline });
  }

  async ngOnInit() {
    await this.dados.iniciar();
  }

  private vazio() {
    return { nome: '', tipo: 'escala' as TipoItem, min: 0, max: 5, unidade: '' };
  }

  descricao(item: Item) {
    if (item.tipo === 'escala') return `Escala de ${item.min} a ${item.max}`;
    if (item.tipo === 'numero') return `Número${item.unidade ? ' (' + item.unidade + ')' : ''}`;
    return NOMES_TIPO[item.tipo];
  }

  async criar() {
    const { nome, tipo, min, max, unidade } = this.novo;
    await this.dados.criarItem({
      nome: nome.trim(),
      tipo,
      ...(tipo === 'escala' ? { min: Number(min), max: Number(max) } : {}),
      ...(tipo === 'numero' && unidade ? { unidade } : {}),
    });
    (await this.toast.create({ message: `"${nome.trim()}" adicionado à tela de registro.`, duration: 1800, color: 'success' })).present();
    this.novo = this.vazio();
  }

  async remover(item: Item) {
    await this.dados.removerItem(item);
  }

  async apagar() {
    const a = await this.alert.create({
      header: 'Apagar todos os dados?',
      message: 'Os registros e itens criados serão apagados deste aparelho.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Apagar', role: 'destructive', handler: () => this.dados.apagarTudo() },
      ],
    });
    await a.present();
  }
}
