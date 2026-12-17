// Demonstração da camada empírica (W5): base SINTÉTICA gerada com semente fixa, sempre com selo.
// Não representa organização real nem pessoas; serve para mostrar o método com n suficiente.
import { mulberry32 } from "@/engine/nr1/importancia-empirica-engine";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { IMPORTANCIA_OUTCOME, importanciaDeRespostas, lacunasDeAcoes, type ImportanciaQ1 } from "./importancia-q1";

export const DEMO_IMPORTANCIA_N = 240;
const DEMO_SEED = 4207;

/** Estrutura latente da base sintética (pesos fictícios, só para a demonstração). */
const DEMO_LATENT: Record<string, number> = {
  demands_quant: 0.55,
  work_pace: 0.35,
  leadership_quality: 0.3,
  recognition: 0.25,
  social_support: 0.15,
  insecurity: 0.15,
};

/** Linhas sintéticas (escala 1..5). Uso exclusivo da demonstração. */
export function demoRows(n = DEMO_IMPORTANCIA_N, seed = DEMO_SEED): Array<Record<string, number>> {
  const rand = mulberry32(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand());
  const dims = NR1_CROSSWALK.dimensions.filter((d) => d.instrument === "copsoq" && !d.isOutcome).map((d) => d.id);
  const clamp = (v: number) => Math.max(1, Math.min(5, Math.round(v * 4) / 4));
  return Array.from({ length: n }, () => {
    const row: Record<string, number> = {};
    const common = gauss() * 0.4;
    let y = 0;
    for (const d of dims) {
      const z = gauss() + common;
      row[d] = clamp(3 + z * 0.8);
      y += (DEMO_LATENT[d] ?? 0.02) * z;
    }
    row[IMPORTANCIA_OUTCOME] = clamp(3 + (y + gauss() * 0.6) * 0.6);
    return row;
  });
}

const DEMO_ACOES = [
  { driverId: "carga", tier: "organizacao" as const, count: 1 },
  { driverId: "lideranca", tier: "administrativa" as const, count: 1 },
  { driverId: "justica", tier: "organizacao" as const, count: 1 },
];

let cache: ImportanciaQ1 | null = null;

/** Leitura de demonstração (calculada uma vez por sessão, determinística). */
export function importanciaDemo(): ImportanciaQ1 {
  if (cache) return cache;
  const r = importanciaDeRespostas(demoRows(), { id: "demonstracao", fechadaEm: "" }, lacunasDeAcoes(DEMO_ACOES, PGR_MEASURES));
  cache = r.origem === "q1_empirico" ? { origem: "demo_sintetica", leitura: r.leitura, lacunas: r.lacunas } : r;
  return cache;
}
