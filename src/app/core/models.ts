/** Tipos de item que a usuária pode registrar. */
export type TipoItem = 'escala' | 'simnao' | 'numero' | 'texto';

/** Um item de registro (padrão ou criado pela usuária). */
export interface Item {
  id: string;            // ex.: 'dor', 'custom_1712345'
  nome: string;          // rótulo exibido
  tipo: TipoItem;
  min?: number;          // para 'escala'
  max?: number;          // para 'escala'
  unidade?: string;      // para 'numero' (ex.: 'h')
  ativo: boolean;        // a usuária pode esconder itens que não usa
  personalizado: boolean;
  ordem: number;
}

/** Um dia registrado. Os valores ficam num mapa itemId -> valor. */
export interface Registro {
  data: string;                                   // AAAA-MM-DD
  valores: Record<string, number | string | boolean | null>;
  origem: 'dataset' | 'usuaria';
}

/** Um ciclo calculado a partir dos registros de fluxo. */
export interface Ciclo {
  numero: number;
  inicio: string;
  fim: string;          // último dia antes do próximo início (ou último registro)
  duracao: number;      // em dias
  diasMenstruacao: number;
  completo: boolean;    // false para o ciclo atual (ainda não terminou)
  registros: Registro[];
}

export interface Meta {
  chave: string;
  valor: string;
}
