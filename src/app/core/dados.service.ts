import { Injectable, signal, computed } from '@angular/core';
import { db } from './db';
import { Ciclo, Item, Registro, TipoItem } from './models';
import { calcularCiclos } from './ciclos';

/** Itens que já vêm no app (os mesmos do dataset semissintético v1.0). */
const ITENS_PADRAO: Item[] = [
  { id: 'fluxo', nome: 'Fluxo', tipo: 'escala', min: 0, max: 3 },
  { id: 'dor', nome: 'Cólica / dor', tipo: 'escala', min: 0, max: 10 },
  { id: 'humor', nome: 'Humor', tipo: 'escala', min: 1, max: 5 },
  { id: 'sono', nome: 'Sono', tipo: 'numero', unidade: 'h' },
  { id: 'estresse', nome: 'Estresse', tipo: 'escala', min: 1, max: 5 },
  { id: 'ovulacao', nome: 'Ovulação', tipo: 'simnao' },
  { id: 'dor_de_cabeca', nome: 'Dor de cabeça', tipo: 'escala', min: 0, max: 10 },
  { id: 'inchaco', nome: 'Inchaço', tipo: 'escala', min: 0, max: 10 },
  { id: 'sensibilidade_seios', nome: 'Sensibilidade nos seios', tipo: 'escala', min: 0, max: 10 },
  { id: 'evento', nome: 'Evento / anotação', tipo: 'texto' },
].map((it, i) => ({ ...it, tipo: it.tipo as TipoItem, ativo: true, personalizado: false, ordem: i }));

const NUMERICOS = new Set(['fluxo', 'dor', 'humor', 'sono', 'estresse', 'dor_de_cabeca', 'inchaco', 'sensibilidade_seios']);

@Injectable({ providedIn: 'root' })
export class DadosService {
  readonly itens = signal<Item[]>([]);
  readonly registros = signal<Registro[]>([]);
  readonly perfil = signal<string | null>(null);
  readonly ciclos = computed<Ciclo[]>(() => calcularCiclos(this.registros()));
  readonly itensAtivos = computed(() => this.itens().filter((i) => i.ativo));

  private pronto?: Promise<void>;

  /** Garante que o banco local foi aberto e carregado em memória. */
  iniciar(): Promise<void> {
    this.pronto ??= this.recarregar();
    return this.pronto;
  }

  async recarregar(): Promise<void> {
    if ((await db.itens.count()) === 0) await db.itens.bulkPut(ITENS_PADRAO);
    this.itens.set(await db.itens.orderBy('ordem').toArray());
    this.registros.set(await db.registros.toArray());
    this.perfil.set((await db.meta.get('perfil'))?.valor ?? null);
  }

  /**
   * Importa os dias de uma das mulheres do dataset semissintético v1.0
   * para o banco local. O CSV vem dentro do próprio app (não há rede).
   */
  async importarDataset(idMulher: string): Promise<number> {
    const csv = await (await fetch('data/dataset_v1.0.csv')).text();
    const [cab, ...linhas] = csv.trim().split(/\r?\n/);
    const cols = cab.split(',');
    const registros: Registro[] = [];
    for (const linha of linhas) {
      const campos = linha.split(',');
      const row = Object.fromEntries(cols.map((c, i) => [c, campos[i] ?? '']));
      if (row['id_mulher'] !== idMulher) continue;
      const valores: Registro['valores'] = {};
      for (const c of cols) {
        const v = row[c];
        if (NUMERICOS.has(c)) valores[c] = v === '' ? null : Number(v);
      }
      valores['ovulacao'] = row['ovulacao'] === 'sim';
      valores['evento'] = row['evento'] || null;
      registros.push({ data: row['data'], valores, origem: 'dataset' });
    }
    await db.transaction('rw', db.registros, db.meta, async () => {
      await db.registros.clear();
      await db.registros.bulkPut(registros);
      await db.meta.put({ chave: 'perfil', valor: idMulher });
    });
    await this.recarregar();
    return registros.length;
  }

  async apagarTudo(): Promise<void> {
    await db.delete();
    await db.open();
    this.pronto = undefined;
    await this.iniciar();
  }

  registroDo(data: string): Registro | undefined {
    return this.registros().find((r) => r.data === data);
  }

  async salvarRegistro(data: string, valores: Registro['valores']): Promise<void> {
    const atual = this.registroDo(data);
    await db.registros.put({
      data,
      valores: { ...(atual?.valores ?? {}), ...valores },
      origem: atual?.origem ?? 'usuaria',
    });
    await this.recarregar();
  }

  async criarItem(dados: { nome: string; tipo: TipoItem; min?: number; max?: number; unidade?: string }): Promise<void> {
    const item: Item = {
      id: 'custom_' + Date.now(),
      ...dados,
      ativo: true,
      personalizado: true,
      ordem: this.itens().length,
    };
    await db.itens.put(item);
    await this.recarregar();
  }

  async alternarItem(item: Item, ativo: boolean): Promise<void> {
    await db.itens.update(item.id, { ativo });
    await this.recarregar();
  }

  async removerItem(item: Item): Promise<void> {
    await db.itens.delete(item.id);
    await this.recarregar();
  }
}
