import { Ciclo, Registro } from './models';

/** Dias sem fluxo necessários para que um novo sangramento conte como novo ciclo. */
export const INTERVALO_MIN_DIAS = 7;

export function diffDias(a: string, b: string): number {
  const ms = Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z');
  return Math.round(ms / 86_400_000);
}

export function somaDias(data: string, n: number): string {
  const d = new Date(Date.parse(data + 'T00:00:00Z') + n * 86_400_000);
  return d.toISOString().slice(0, 10);
}

function temFluxo(r: Registro): boolean {
  const f = r.valores['fluxo'];
  return typeof f === 'number' && f > 0;
}

/**
 * Identifica os ciclos a partir dos registros de fluxo.
 * Um ciclo começa no primeiro dia com fluxo depois de mais de
 * INTERVALO_MIN_DIAS dias sem fluxo; termina na véspera do próximo início.
 */
export function calcularCiclos(registros: Registro[]): Ciclo[] {
  const ordenados = [...registros].sort((a, b) => a.data.localeCompare(b.data));
  const inicios: string[] = [];
  let ultimoFluxo: string | null = null;

  for (const r of ordenados) {
    if (temFluxo(r)) {
      if (ultimoFluxo === null || diffDias(ultimoFluxo, r.data) > INTERVALO_MIN_DIAS) {
        inicios.push(r.data);
      }
      ultimoFluxo = r.data;
    }
  }

  const ultimoRegistro = ordenados.at(-1)?.data;
  return inicios.map((inicio, i) => {
    const proximo = inicios[i + 1];
    const completo = proximo !== undefined;
    const fim = completo ? somaDias(proximo, -1) : ultimoRegistro!;
    const doCiclo = ordenados.filter((r) => r.data >= inicio && r.data <= fim);
    return {
      numero: i + 1,
      inicio,
      fim,
      duracao: diffDias(inicio, fim) + 1,
      diasMenstruacao: doCiclo.filter(temFluxo).length,
      completo,
      registros: doCiclo,
    };
  });
}

/** Média de um item numérico dentro de um ciclo (ignora dias sem valor). */
export function media(ciclo: Ciclo, itemId: string): number | null {
  const vals = ciclo.registros
    .map((r) => r.valores[itemId])
    .filter((v): v is number => typeof v === 'number');
  if (!vals.length) return null;
  return vals.reduce((s, v) => s + v, 0) / vals.length;
}

/** Série de um item ao longo dos dias do ciclo (dia 1, 2, 3...). */
export function serie(ciclo: Ciclo, itemId: string): { dia: number; valor: number }[] {
  return ciclo.registros
    .filter((r) => typeof r.valores[itemId] === 'number')
    .map((r) => ({ dia: diffDias(ciclo.inicio, r.data) + 1, valor: r.valores[itemId] as number }));
}
