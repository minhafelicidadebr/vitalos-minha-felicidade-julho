// Narração gravada × cenas de uma apresentação — motor PURO (sem domínio, sem DOM).
//
// Uma faixa única narra N cenas. As fronteiras entre cenas são as pausas detectadas MAIS PRÓXIMAS
// da divisão proporcional ao texto de cada cena; se não houver pausa perto o bastante (ou a ordem
// quebrar), vale a divisão proporcional. Assim a cena na tela acompanha a fala sem editar o áudio.

export type Pausa = readonly [inicio: number, fim: number];

/** Tolerância para aceitar uma pausa como fronteira: fração da duração total. */
export const NARRACAO_TOLERANCIA = 0.12;

/** Fronteiras (em segundos) entre cenas consecutivas: N cenas → N−1 instantes crescentes. */
export function fronteirasDaNarracao(textos: readonly string[], duracao: number, pausas: readonly Pausa[]): number[] {
  if (textos.length < 2 || !(duracao > 0)) return [];
  const pesos = textos.map((t) => Math.max(1, t.trim().length));
  const total = pesos.reduce((a, b) => a + b, 0);
  const alvos: number[] = [];
  let acc = 0;
  for (let k = 0; k < pesos.length - 1; k++) {
    acc += pesos[k]!;
    alvos.push((duracao * acc) / total);
  }
  const meios = pausas.map(([a, b]) => (a + b) / 2).filter((m) => m > 0 && m < duracao);
  const tol = duracao * NARRACAO_TOLERANCIA;
  const out: number[] = [];
  for (const alvo of alvos) {
    const anterior = out.at(-1) ?? 0;
    const candidatos = meios.filter((m) => m > anterior && Math.abs(m - alvo) <= tol);
    const melhor = candidatos.sort((x, y) => Math.abs(x - alvo) - Math.abs(y - alvo))[0];
    out.push(round2(melhor ?? Math.max(alvo, anterior + 0.01)));
  }
  return out;
}

/** Índice da cena que está sendo narrada no instante `t`. */
export function cenaNoInstante(fronteiras: readonly number[], t: number): number {
  let i = 0;
  while (i < fronteiras.length && t >= fronteiras[i]!) i++;
  return i;
}

const round2 = (x: number) => Math.round(x * 100) / 100;
