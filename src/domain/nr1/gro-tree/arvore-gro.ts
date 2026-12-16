// G9 · Árvore GRO do Q1 — catálogo versionado (arvore-gro-q1.v1.json) + loader validado + resumo.
//
// A árvore liga cada exigência do GRO psicossocial (NR-1, NR-17, Guia MTE) a uma folha com a
// situação atual da VitalOS e às fatias que a fecham. Ela mostra EVIDÊNCIA, não atesta
// conformidade: nenhuma folha diz "conforme". O JSON é a fonte única; o documento
// docs/vitalos/nr1/ARVORE_GRO_Q1.md é gerado dele e o teste de paridade falha se divergirem.
//
// O loader recusa o catálogo inteiro (lança) ao primeiro defeito estrutural — um mapa de
// evidência com folha órfã, fatia inexistente ou situação inventada não pode circular.

import raw from "./arvore-gro-q1.v1.json";

export const SITUACOES_GRO = ["diferencial", "ja_fazemos", "parcial", "lacuna"] as const;
export type SituacaoGro = (typeof SITUACOES_GRO)[number];

export interface RamoGro {
  id: number;
  nome: string;
}

export interface FolhaGro {
  id: string;
  ramo: number;
  titulo: string;
  exigencia: string;
  situacao: SituacaoGro;
  fatias: string[];
  evidencia: string;
}

export interface ArvoreGro {
  versao: string;
  data: string;
  fonte: string;
  situacoes: SituacaoGro[];
  /** Código da fatia → nome curto. */
  fatias: Record<string, string>;
  ramos: RamoGro[];
  folhas: FolhaGro[];
}

export interface ResumoArvoreGro {
  total: number;
  porSituacao: Record<SituacaoGro, number>;
  porRamo: Array<{ ramo: number; nome: string; total: number; porSituacao: Record<SituacaoGro, number> }>;
  /** Fatia → ids das folhas que ela ajuda a fechar (fatias sem folha aparecem com lista vazia). */
  folhasPorFatia: Record<string, string[]>;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const nonEmpty = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

function fail(msg: string): never {
  throw new Error(`[arvore-gro] catálogo inválido: ${msg}`);
}

/** Valida a estrutura e devolve o catálogo tipado. Lança ao primeiro defeito. */
export function carregarArvoreGro(input: unknown): ArvoreGro {
  if (!isObj(input)) fail("raiz não é objeto");
  const { versao, data, fonte, situacoes, fatias, ramos, folhas } = input;
  if (!nonEmpty(versao)) fail("versao vazia");
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) fail("data fora do formato AAAA-MM-DD");
  if (!nonEmpty(fonte)) fail("fonte vazia");

  if (!Array.isArray(situacoes) || situacoes.length !== SITUACOES_GRO.length || SITUACOES_GRO.some((s, i) => situacoes[i] !== s))
    fail(`situacoes deve ser exatamente ${SITUACOES_GRO.join(", ")}`);

  if (!isObj(fatias) || Object.keys(fatias).length === 0) fail("mapa de fatias vazio");
  for (const [code, nome] of Object.entries(fatias)) {
    if (!/^[MG]\d+$/.test(code)) fail(`código de fatia inválido: ${code}`);
    if (!nonEmpty(nome)) fail(`fatia ${code} sem nome`);
  }

  if (!Array.isArray(ramos) || ramos.length === 0) fail("sem ramos");
  const ramoIds = new Set<number>();
  for (const r of ramos) {
    if (!isObj(r) || !Number.isInteger(r.id) || !nonEmpty(r.nome)) fail(`ramo malformado: ${JSON.stringify(r)}`);
    if (ramoIds.has(r.id as number)) fail(`ramo duplicado: ${r.id}`);
    ramoIds.add(r.id as number);
  }

  if (!Array.isArray(folhas) || folhas.length === 0) fail("sem folhas");
  const folhaIds = new Set<string>();
  for (const f of folhas) {
    if (!isObj(f) || !nonEmpty(f.id)) fail(`folha sem id: ${JSON.stringify(f)}`);
    const id = f.id as string;
    if (folhaIds.has(id)) fail(`folha duplicada: ${id}`);
    folhaIds.add(id);
    if (!ramoIds.has(f.ramo as number)) fail(`folha ${id} aponta ramo inexistente: ${String(f.ramo)}`);
    if (!id.startsWith(`${String(f.ramo)}.`)) fail(`folha ${id} não pertence ao ramo ${String(f.ramo)}`);
    if (!nonEmpty(f.titulo)) fail(`folha ${id} sem título`);
    if (!nonEmpty(f.exigencia)) fail(`folha ${id} sem exigência`);
    if (!nonEmpty(f.evidencia)) fail(`folha ${id} sem evidência esperada`);
    if (!(SITUACOES_GRO as readonly unknown[]).includes(f.situacao)) fail(`folha ${id} com situação inválida: ${String(f.situacao)}`);
    if (!Array.isArray(f.fatias)) fail(`folha ${id} sem lista de fatias`);
    const vistas = new Set<string>();
    for (const code of f.fatias) {
      if (typeof code !== "string" || !(code in fatias)) fail(`folha ${id} cita fatia fora do mapa: ${String(code)}`);
      if (vistas.has(code)) fail(`folha ${id} repete a fatia ${code}`);
      vistas.add(code);
    }
    // Lacuna e parcial precisam de caminho de fechamento; o que já está coberto pode não ter.
    if ((f.situacao === "lacuna" || f.situacao === "parcial") && f.fatias.length === 0)
      fail(`folha ${id} (${String(f.situacao)}) sem fatia que a feche`);
  }

  return input as unknown as ArvoreGro;
}

/** Catálogo oficial carregado e validado no import. */
export const ARVORE_GRO_Q1_V1: ArvoreGro = carregarArvoreGro(raw);

const zero = (): Record<SituacaoGro, number> => ({ diferencial: 0, ja_fazemos: 0, parcial: 0, lacuna: 0 });

/** Contagem por situação, por ramo e índice fatia → folhas. Puro. */
export function resumirArvoreGro(a: ArvoreGro): ResumoArvoreGro {
  const porSituacao = zero();
  for (const f of a.folhas) porSituacao[f.situacao]++;
  const porRamo = a.ramos.map((r) => {
    const doRamo = a.folhas.filter((f) => f.ramo === r.id);
    const ps = zero();
    for (const f of doRamo) ps[f.situacao]++;
    return { ramo: r.id, nome: r.nome, total: doRamo.length, porSituacao: ps };
  });
  const folhasPorFatia: Record<string, string[]> = {};
  for (const code of Object.keys(a.fatias)) folhasPorFatia[code] = a.folhas.filter((f) => f.fatias.includes(code)).map((f) => f.id);
  return { total: a.folhas.length, porSituacao, porRamo, folhasPorFatia };
}
