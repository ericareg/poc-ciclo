import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonInput,
  IonRange, IonToggle, IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonNote, IonSegment, IonSegmentButton, ToastController,
} from '@ionic/angular';
import { DadosService } from '../core/dados.service';
import { diffDias } from '../core/ciclos';
import { Registro } from '../core/models';

@Component({
  selector: 'app-hoje',
  imports: [
    FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonInput,
    IonRange, IonToggle, IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonNote,
    IonSegment, IonSegmentButton,
  ],
  template: `
    <ion-header><ion-toolbar color="primary"><ion-title>Registrar o dia</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      @if (!dados.perfil() && dados.registros().length === 0) {
        <ion-card>
          <ion-card-header><ion-card-title>Carregar dados de exemplo</ion-card-title></ion-card-header>
          <ion-card-content>
            <p>Escolha um perfil do dataset semissintético v1.0 para simular o histórico de uma usuária.</p>
            <ion-segment [(ngModel)]="perfilEscolhido">
              <ion-segment-button value="M01"><ion-label>M01 estável</ion-label></ion-segment-button>
              <ion-segment-button value="M02"><ion-label>M02 gradual</ion-label></ion-segment-button>
              <ion-segment-button value="M03"><ion-label>M03 pílula</ion-label></ion-segment-button>
            </ion-segment>
            <ion-button expand="block" class="ion-margin-top" (click)="importar()">Carregar</ion-button>
          </ion-card-content>
        </ion-card>
      }

      <ion-item lines="none">
        <ion-input label="Data" labelPlacement="stacked" type="date" [ngModel]="data()" (ngModelChange)="mudarData($event)" />
      </ion-item>
      <ion-note class="ion-padding-start">{{ posicaoNoCiclo() }}</ion-note>

      <ion-list>
        @for (item of dados.itensAtivos(); track item.id) {
          @switch (item.tipo) {
            @case ('escala') {
              <ion-item>
                <ion-range [label]="item.nome + ': ' + (valores[item.id] ?? '–')" labelPlacement="stacked"
                  [min]="item.min ?? 0" [max]="item.max ?? 10" [step]="1" [snaps]="true" [ticks]="true"
                  [ngModel]="valores[item.id] ?? item.min ?? 0" (ngModelChange)="valores[item.id] = $event" />
              </ion-item>
            }
            @case ('simnao') {
              <ion-item>
                <ion-toggle [ngModel]="!!valores[item.id]" (ngModelChange)="valores[item.id] = $event">{{ item.nome }}</ion-toggle>
              </ion-item>
            }
            @case ('numero') {
              <ion-item>
                <ion-input type="number" [label]="item.nome + (item.unidade ? ' (' + item.unidade + ')' : '')"
                  labelPlacement="stacked" [ngModel]="valores[item.id]" (ngModelChange)="valores[item.id] = toNum($event)" />
              </ion-item>
            }
            @default {
              <ion-item>
                <ion-input [label]="item.nome" labelPlacement="stacked" [ngModel]="valores[item.id]"
                  (ngModelChange)="valores[item.id] = $event || null" />
              </ion-item>
            }
          }
          @if (item.personalizado) { <ion-note class="ion-padding-start tag">item criado por você</ion-note> }
        }
      </ion-list>

      <ion-button expand="block" (click)="salvar()">Salvar registro</ion-button>
    </ion-content>
  `,
  styles: [`.tag { font-size: 11px; color: var(--ion-color-primary); }`],
})
export class HojePage implements OnInit {
  readonly dados = inject(DadosService);
  private toast = inject(ToastController);

  perfilEscolhido = 'M01';
  readonly data = signal(new Date().toISOString().slice(0, 10));
  valores: Registro['valores'] = {};

  readonly posicaoNoCiclo = computed(() => {
    const d = this.data();
    const ciclos = this.dados.ciclos();
    const c = [...ciclos].reverse().find((c) => c.inicio <= d);
    if (!c) return 'Nenhum ciclo registrado antes desta data.';
    return `Dia ${diffDias(c.inicio, d) + 1} do ciclo ${c.numero} (início em ${fmt(c.inicio)})`;
  });

  async ngOnInit() {
    await this.dados.iniciar();
    this.carregarValores();
  }

  mudarData(d: string) {
    if (!d) return;
    this.data.set(d);
    this.carregarValores();
  }

  private carregarValores() {
    this.valores = { ...(this.dados.registroDo(this.data())?.valores ?? {}) };
  }

  toNum(v: unknown) {
    return v === '' || v === null || v === undefined ? null : Number(v);
  }

  async importar() {
    const n = await this.dados.importarDataset(this.perfilEscolhido);
    this.carregarValores();
    (await this.toast.create({ message: `${n} dias de ${this.perfilEscolhido} salvos no aparelho.`, duration: 2000 })).present();
  }

  async salvar() {
    await this.dados.salvarRegistro(this.data(), this.valores);
    (await this.toast.create({ message: 'Registro salvo no aparelho.', duration: 1500, color: 'success' })).present();
  }
}

export function fmt(d: string): string {
  const [a, m, dia] = d.split('-');
  return `${dia}/${m}/${a}`;
}
