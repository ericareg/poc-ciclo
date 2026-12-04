import Dexie, { Table } from 'dexie';
import { Item, Meta, Registro } from './models';

/**
 * Banco local (IndexedDB) via Dexie. Todos os dados ficam no próprio
 * dispositivo: nada é enviado para servidor.
 */
export class CicloDB extends Dexie {
  itens!: Table<Item, string>;
  registros!: Table<Registro, string>;
  meta!: Table<Meta, string>;

  constructor() {
    super('poc-ciclo');
    this.version(1).stores({
      itens: 'id, ordem',
      registros: 'data',
      meta: 'chave',
    });
  }
}

export const db = new CicloDB();
