import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle,
  IonCardSubtitle, IonCardContent, IonItem, IonSelect, IonSelectOption, IonNote,
} from '@ionic/angular';
import { DadosService } from '../core/dados.service';
import { media, serie } from '../core/ciclos';
import { Ciclo } from '../core/models';
import { fmt } from '../hoje/hoje.page';

const W = 320, H = 160, PAD = 28;

@Component({
  selector: 'app-historico',
  imports: [
    FormsModule, DecimalPipe, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader,
    IonCardTitle, IonCardSubtitle, IonCardContent, IonItem, IonSelect, IonSelectOption, IonNote,
  ],
  template: `
    <ion-header><ion-toolbar color="primary"><ion-title>Histórico</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      @if (completos().length === 0) {
        <p>Ainda não há ciclos completos. Carregue os dados de exemplo na aba Registrar.</p>
      } @else {
        <!-- Resumo e duração de cada ciclo -->
        <ion-card>
          <ion-card-header>
            <ion-card-title>Duração dos ciclos</ion-card-title>
            <ion-card-subtitle>
              {{ completos().length }} ciclos completos · média {{ mediaDuracao() | number: '1.0-1' }} dias ·
              de {{ minDur() }} a {{ maxDur() }} dias
            </ion-card-subtitle>
          </ion-card-header>
          <ion-card-content>
            <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" class="grafico" role="img" aria-label="Duração de cada ciclo em dias">
              @for (b of barras(); track b.numero) {
                <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" rx="3"
                  [attr.fill]="b.numero === cicloA() || b.numero === cicloB() ? 'var(--ion-color-primary)' : '#d9b3c4'" />
                <text [attr.x]="b.x + b.w / 2" [attr.y]="b.y - 4" text-anchor="middle" class="rot">{{ b.duracao }}</text>
                <text [attr.x]="b.x + b.w / 2" [attr.y]="H - 8" text-anchor="middle" class="eixo">C{{ b.numero }}</text>
              }
              <line [attr.x1]="PAD" [attr.x2]="W - 6" [attr.y1]="yMedia()" [attr.y2]="yMedia()" class="media" />
              <text x="2" [attr.y]="yMedia() + 3" class="eixo">média</text>
            </svg>
            <ion-note>Ciclos calculados pelo app a partir dos dias com fluxo. Em destaque, os dois ciclos escolhidos na comparação abaixo.</ion-note>
          </ion-card-content>
        </ion-card>

        <!-- Comparação de dois ciclos -->
        <ion-card>
          <ion-card-header><ion-card-title>Comparar dois ciclos</ion-card-title></ion-card-header>
          <ion-card-content>
            <ion-item>
              <ion-select label="Ciclo A" [ngModel]="cicloA()" (ngModelChange)="cicloA.set($event)">
                @for (c of completos(); track c.numero) { <ion-select-option [value]="c.numero">Ciclo {{ c.numero }} ({{ fmt(c.inicio) }})</ion-select-option> }
              </ion-select>
            </ion-item>
            <ion-item>
              <ion-select label="Ciclo B" [ngModel]="cicloB()" (ngModelChange)="cicloB.set($event)">
                @for (c of completos(); track c.numero) { <ion-select-option [value]="c.numero">Ciclo {{ c.numero }} ({{ fmt(c.inicio) }})</ion-select-option> }
              </ion-select>
            </ion-item>
            <ion-item>
              <ion-select label="Item no gráfico" [ngModel]="itemGrafico()" (ngModelChange)="itemGrafico.set($event)">
                @for (it of itensNumericos(); track it.id) { <ion-select-option [value]="it.id">{{ it.nome }}</ion-select-option> }
              </ion-select>
            </ion-item>

            @if (a() && b()) {
              <table class="comp">
                <tr><th></th><th class="a">Ciclo {{ a()!.numero }}</th><th class="b">Ciclo {{ b()!.numero }}</th></tr>
                <tr><td>Início</td><td>{{ fmt(a()!.inicio) }}</td><td>{{ fmt(b()!.inicio) }}</td></tr>
                <tr><td>Duração</td><td>{{ a()!.duracao }} dias</td><td>{{ b()!.duracao }} dias</td></tr>
                <tr><td>Dias de menstruação</td><td>{{ a()!.diasMenstruacao }}</td><td>{{ b()!.diasMenstruacao }}</td></tr>
                @for (it of itensNumericos(); track it.id) {
                  @if (it.id !== 'fluxo') {
                    <tr><td>{{ it.nome }} (média)</td><td>{{ med(a()!, it.id) }}</td><td>{{ med(b()!, it.id) }}</td></tr>
                  }
                }
                @if (eventos(a()!) || eventos(b()!)) {
                  <tr><td>Eventos</td><td>{{ eventos(a()!) || '–' }}</td><td>{{ eventos(b()!) || '–' }}</td></tr>
                }
              </table>

              <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" class="grafico" role="img" aria-label="Item ao longo dos dias dos dois ciclos">
                <polyline [attr.points]="linha(a()!)" fill="none" stroke="var(--ion-color-primary)" stroke-width="2" />
                <polyline [attr.points]="linha(b()!)" fill="none" stroke="var(--ion-color-secondary)" stroke-width="2" />
                <text [attr.x]="PAD" [attr.y]="H - 4" class="eixo">dia 1</text>
                <text [attr.x]="W - 6" [attr.y]="H - 4" text-anchor="end" class="eixo">dia {{ maxDia() }}</text>
                <text x="4" [attr.y]="PAD" class="eixo">{{ escala().max }}</text>
                <text x="4" [attr.y]="H - PAD" class="eixo">{{ escala().min }}</text>
              </svg>
              <ion-note><span class="a">■ Ciclo {{ a()!.numero }}</span> &nbsp; <span class="b">■ Ciclo {{ b()!.numero }}</span></ion-note>
            }
          </ion-card-content>
        </ion-card>
      }
    </ion-content>
  `,
  styles: [`
    .grafico { width: 100%; height: auto; margin: 8px 0; }
    .rot { font-size: 10px; fill: #333; }
    .eixo { font-size: 9px; fill: #777; }
    .media { stroke: #777; stroke-dasharray: 4 3; }
    .comp { width: 100%; border-collapse: collapse; font-size: 13px; margin: 12px 0; }
    .comp td, .comp th { padding: 4px 6px; border-bottom: 1px solid #eee; text-align: left; }
    .a { color: var(--ion-color-primary); }
    .b { color: var(--ion-color-secondary); }
  `],
})
export class HistoricoPage implements OnInit {
  readonly dados = inject(DadosService);
  readonly W = W; readonly H = H; readonly PAD = PAD;
  readonly fmt = fmt;

  readonly completos = computed(() => this.dados.ciclos().filter((c) => c.completo));
  readonly cicloA = signal<number | null>(null);
  readonly cicloB = signal<number | null>(null);
  readonly itemGrafico = signal('dor');

  readonly a = computed(() => this.completos().find((c) => c.numero === this.cicloA()));
  readonly b = computed(() => this.completos().find((c) => c.numero === this.cicloB()));
  readonly itensNumericos = computed(() =>
    this.dados.itensAtivos().filter((i) => i.tipo === 'escala' || i.tipo === 'numero'));

  readonly duracoes = computed(() => this.completos().map((c) => c.duracao));
  readonly mediaDuracao = computed(() => this.duracoes().reduce((s, d) => s + d, 0) / (this.duracoes().length || 1));
  readonly minDur = computed(() => Math.min(...this.duracoes()));
  readonly maxDur = computed(() => Math.max(...this.duracoes()));

  private readonly yMax = computed(() => Math.max(...this.duracoes(), 1) * 1.15);
  readonly barras = computed(() => {
    const cs = this.completos();
    const larg = (W - PAD - 6) / cs.length;
    return cs.map((c, i) => {
      const h = (c.duracao / this.yMax()) * (H - PAD - 14);
      return { numero: c.numero, duracao: c.duracao, x: PAD + i * larg + larg * 0.15, w: larg * 0.7, y: H - PAD + 6 - h, h };
    });
  });
  readonly yMedia = computed(() => H - PAD + 6 - (this.mediaDuracao() / this.yMax()) * (H - PAD - 14));

  readonly maxDia = computed(() => Math.max(this.a()?.duracao ?? 1, this.b()?.duracao ?? 1));
  readonly escala = computed(() => {
    const it = this.dados.itens().find((i) => i.id === this.itemGrafico());
    if (it?.tipo === 'escala') return { min: it.min ?? 0, max: it.max ?? 10 };
    const vals = [this.a(), this.b()].flatMap((c) => (c ? serie(c, this.itemGrafico()).map((p) => p.valor) : []));
    return { min: Math.floor(Math.min(...vals, 0)), max: Math.ceil(Math.max(...vals, 1)) };
  });

  async ngOnInit() {
    await this.dados.iniciar();
    const cs = this.completos();
    if (cs.length >= 2) {
      this.cicloA.set(cs[0].numero);
      this.cicloB.set(cs.at(-1)!.numero);
    }
  }

  med(c: Ciclo, id: string) {
    const m = media(c, id);
    return m === null ? '–' : m.toFixed(1).replace('.', ',');
  }

  eventos(c: Ciclo) {
    return c.registros.map((r) => r.valores['evento']).filter(Boolean).join('; ');
  }

  linha(c: Ciclo): string {
    const { min, max } = this.escala();
    const dias = this.maxDia();
    return serie(c, this.itemGrafico())
      .map((p) => {
        const x = PAD + ((p.dia - 1) / Math.max(dias - 1, 1)) * (W - PAD - 6);
        const y = H - PAD - ((p.valor - min) / (max - min || 1)) * (H - 2 * PAD);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }
}
