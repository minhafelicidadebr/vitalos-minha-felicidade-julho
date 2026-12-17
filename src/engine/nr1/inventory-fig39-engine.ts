// G2 · Inventário de riscos no formato da Fig. 39a/b do Guia MTE — motor PURO (adaptador).
//
// Lê o que já existe — o inventário rascunho (`buildInventoryDraft`, três elementos e quatro
// camadas) e, quando houver, o plano PGR por grupo (`buildPgrPlan`, classificação pelo contrato
// `q1-criteria`) — e reorganiza em linhas com as colunas do inventário do Guia. NÃO calcula risco:
// severidade, probabilidade, nível e prioridade são copiados do plano, só para a dimensão que
// definiu o risco daquele driver (topDimension), com o driver de origem registrado.
//
// Regra de honestidade: campo que o sistema não conhece vira `pendente` com o motivo; nada é
// inventado para completar a tabela. O relatório de completude conta, por coluna, o que está
// preenchido, pendente ou protegido.
//
// Privacidade (k = 5): nº de expostos só aparece para grupo com 5 ou mais trabalhadores; abaixo
// disso, `protegido`. Grupo cujo recorte de respostas ficou abaixo de k (sinal protegido) não
// recebe nenhuma classificação, mesmo que um plano tenha sido passado por engano.
//
// Engine ≠ Domínio: rótulos de grupo, dimensão, controle e driver chegam por parâmetro.

import type { InventoryDraft, InventoryLine } from "./inventory-draft-engine";
import {
  DECISION_LABEL,
  PRIORITY_LABEL,
  PROBABILITY_LABEL,
  RISK_LABEL,
  SEVERITY_LABEL,
  type PgrPlan,
  type PgrRisk,
} from "./pgr-engine";

export const K_EXPOSTOS = 5;

export type CelulaFig39 =
  | { estado: "preenchido"; valor: string }
  | { estado: "pendente"; motivo: string }
  | { estado: "protegido" };

export const COLUNAS_FIG39 = [
  ["processoArea", "Processo/Área"],
  ["atividadePosto", "Atividade/Posto de trabalho"],
  ["perigo", "Perigo"],
  ["fonteCircunstancia", "Fonte ou circunstância"],
  ["possiveisAgravos", "Possíveis agravos à saúde"],
  ["numeroExpostos", "Nº de expostos"],
  ["medidasImplementadas", "Medidas de prevenção implementadas"],
  ["exposicaoDuracao", "Exposição: duração"],
  ["exposicaoFrequencia", "Exposição: frequência"],
  ["exposicaoIntensidade", "Exposição: intensidade"],
  ["vinculoAep", "Vínculo com a AEP"],
  ["severidade", "Severidade"],
  ["probabilidade", "Probabilidade"],
  ["nivel", "Nível de risco"],
  ["classificacaoPrioridade", "Classificação e prioridade"],
  ["criteriaId", "Critérios (versão)"],
] as const;

export type ColunaFig39 = (typeof COLUNAS_FIG39)[number][0];

export interface LinhaFig39 {
  groupId: string;
  dimensionId: string;
  grupo: string;
  dimensao: string;
  celulas: Record<ColunaFig39, CelulaFig39>;
  /** Rastreabilidade: driver do plano de onde veio a classificação (null se não houve). */
  origemClassificacao: { driverId: string; riskScore: number } | null;
}

export interface IdentificacaoFig39 {
  organizacao: string;
  estabelecimento: string;
  /** CNPJ/CAEPF/CNO — quando ausente, sai "pendente" no cabeçalho. */
  registro?: string;
}

export interface ContextoGrupoFig39 {
  groupId: string;
  processoArea?: string;
  atividadePosto?: string;
  /** Nº de trabalhadores expostos no grupo (quadro, não respostas). */
  expostos?: number;
}

export interface ContextoLinhaFig39 {
  groupId: string;
  dimensionId: string;
  possiveisAgravos?: string;
  medidasImplementadas?: string[];
  exposicao?: { duracao?: string; frequencia?: string; intensidade?: string };
  vinculoAep?: string;
}

export interface Fig39Input {
  identificacao: IdentificacaoFig39;
  versao: string;
  dataEmissao: string;
  draft: InventoryDraft;
  planos?: Array<{ groupId: string; plan: PgrPlan }>;
  grupos?: ContextoGrupoFig39[];
  linhas?: ContextoLinhaFig39[];
  rotulos?: {
    grupos?: Record<string, string>;
    dimensoes?: Record<string, string>;
    controles?: Record<string, string>;
    drivers?: Record<string, string>;
  };
}

export interface CompletudeColuna {
  coluna: ColunaFig39;
  titulo: string;
  preenchido: number;
  pendente: number;
  protegido: number;
  total: number;
  /** preenchido / total, 0..1 (0 quando não há linhas). */
  taxaPreenchimento: number;
}

export interface InventarioFig39 {
  formato: "guia-mte-fig39";
  status: "rascunho";
  identificacao: IdentificacaoFig39;
  versao: string;
  dataEmissao: string;
  criteriaId: string;
  linhas: LinhaFig39[];
  completude: CompletudeColuna[];
}

const P = (motivo: string): CelulaFig39 => ({ estado: "pendente", motivo });
const F = (valor: string): CelulaFig39 => ({ estado: "preenchido", valor });
const PROTEGIDO: CelulaFig39 = { estado: "protegido" };
const texto = (s: string | undefined) => (s && s.trim().length > 0 ? s.trim() : null);

function classificacaoDaLinha(line: InventoryLine, plan: PgrPlan | undefined): PgrRisk | null {
  if (!plan) return null;
  const drivers = new Set(line.hypotheses.map((h) => h.driverId));
  const candidatos = plan.risks.filter((r) => drivers.has(r.driverId) && r.topDimension?.id === line.dimensionId);
  // Mais de um driver definido pela mesma dimensão: vale o de maior pontuação (pior cenário).
  return candidatos.reduce<PgrRisk | null>((best, r) => (best === null || r.riskScore > best.riskScore ? r : best), null);
}

export function buildInventarioFig39(input: Fig39Input): InventarioFig39 {
  const { draft } = input;
  for (const p of input.planos ?? [])
    if (p.plan.criteriaId !== draft.criteriaId)
      throw new Error(
        `[fig39] versões de critério divergentes: inventário ${draft.criteriaId}, plano do grupo ${p.groupId} ${p.plan.criteriaId}`,
      );
  const rot = input.rotulos ?? {};
  const label = (map: Record<string, string> | undefined, id: string) => map?.[id] ?? id;
  const grupoCtx = new Map((input.grupos ?? []).map((g) => [g.groupId, g]));
  const linhaCtx = new Map((input.linhas ?? []).map((l) => [`${l.groupId}\u0000${l.dimensionId}`, l]));
  const planoDe = new Map((input.planos ?? []).map((p) => [p.groupId, p.plan]));

  const linhas: LinhaFig39[] = draft.lines.map((line) => {
    const g = grupoCtx.get(line.groupId);
    const ctx = linhaCtx.get(`${line.groupId}\u0000${line.dimensionId}`);
    const recorteProtegido = line.signal.state === "protected";
    const risco = recorteProtegido ? null : classificacaoDaLinha(line, planoDe.get(line.groupId));

    const perigo: CelulaFig39 =
      line.elements.perigo.status === "validado_sst" && texto(line.elements.perigo.description ?? undefined)
        ? F(texto(line.elements.perigo.description ?? undefined)!)
        : P("a descrever e validar pelo SST");

    const fontes = line.elements.fontes;
    const fonteCircunstancia: CelulaFig39 =
      fontes.status === "evidencia_observada"
        ? F([...new Set(fontes.controlKeys)].map((k) => label(rot.controles, k)).join("; "))
        : fontes.status === "hipotese"
          ? P(`hipótese não validada: ${fontes.driverIds.map((d) => label(rot.drivers, d)).join("; ")}`)
          : P("sem evidência observada");

    let numeroExpostos: CelulaFig39;
    if (g?.expostos === undefined) numeroExpostos = P("nº de expostos não informado");
    else if (!Number.isInteger(g.expostos) || g.expostos < 0) numeroExpostos = P("nº de expostos inválido");
    else numeroExpostos = g.expostos >= K_EXPOSTOS ? F(String(g.expostos)) : PROTEGIDO;

    const implementadasCtx = (ctx?.medidasImplementadas ?? []).map((m) => m.trim()).filter(Boolean);
    // Só medida informada (ex.: Action Log). O status das medidas do plano DEMO é estimado pela
    // semana do ciclo e não prova implementação, então não entra aqui.
    const medidasImplementadas: CelulaFig39 =
      implementadasCtx.length > 0 ? F(implementadasCtx.join("; ")) : P("medidas implementadas não informadas");

    const exp = ctx?.exposicao ?? {};
    const classe = (f: (r: PgrRisk) => string): CelulaFig39 =>
      recorteProtegido ? PROTEGIDO : risco ? F(f(risco)) : P("sem classificação do plano para esta dimensão");

    const celulas: Record<ColunaFig39, CelulaFig39> = {
      processoArea: texto(g?.processoArea) ? F(texto(g?.processoArea)!) : P("processo/área não informado"),
      atividadePosto: texto(g?.atividadePosto) ? F(texto(g?.atividadePosto)!) : P("atividade/posto não informado"),
      perigo,
      fonteCircunstancia,
      possiveisAgravos: texto(ctx?.possiveisAgravos) ? F(texto(ctx?.possiveisAgravos)!) : P("agravos a descrever pelo SST"),
      numeroExpostos,
      medidasImplementadas,
      exposicaoDuracao: texto(exp.duracao) ? F(texto(exp.duracao)!) : P("duração não caracterizada"),
      exposicaoFrequencia: texto(exp.frequencia) ? F(texto(exp.frequencia)!) : P("frequência não caracterizada"),
      exposicaoIntensidade: texto(exp.intensidade) ? F(texto(exp.intensidade)!) : P("intensidade não caracterizada"),
      vinculoAep: texto(ctx?.vinculoAep) ? F(texto(ctx?.vinculoAep)!) : P("AEP não vinculada"),
      severidade: classe((r) => SEVERITY_LABEL[r.severity]),
      probabilidade: classe((r) => PROBABILITY_LABEL[r.probability]),
      nivel: classe((r) => `${RISK_LABEL[r.riskLevel]} (${r.riskScore})`),
      classificacaoPrioridade: classe((r) => `${DECISION_LABEL[r.decision]} · prioridade ${PRIORITY_LABEL[r.priority]} · prazo ${r.deadlineLabel}`),
      criteriaId: F(draft.criteriaId),
    };

    return {
      groupId: line.groupId,
      dimensionId: line.dimensionId,
      grupo: label(rot.grupos, line.groupId),
      dimensao: label(rot.dimensoes, line.dimensionId),
      celulas,
      origemClassificacao: risco ? { driverId: risco.driverId, riskScore: risco.riskScore } : null,
    };
  });

  const completude: CompletudeColuna[] = COLUNAS_FIG39.map(([coluna, titulo]) => {
    const c = { preenchido: 0, pendente: 0, protegido: 0 };
    for (const l of linhas) c[l.celulas[coluna].estado]++;
    const total = linhas.length;
    return { coluna, titulo, ...c, total, taxaPreenchimento: total === 0 ? 0 : c.preenchido / total };
  });

  return {
    formato: "guia-mte-fig39",
    status: "rascunho",
    identificacao: input.identificacao,
    versao: input.versao,
    dataEmissao: input.dataEmissao,
    criteriaId: draft.criteriaId,
    linhas,
    completude,
  };
}

// ─── CSV (UTF-8 com BOM, separador ;, CRLF) ─────────────────────────────────────

/** Escapa um campo: aspas quando há ; " ou quebra de linha; neutraliza fórmula de planilha. */
export function campoCsv(v: string): string {
  let s = v;
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[;"\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function celulaCsv(c: CelulaFig39): string {
  if (c.estado === "preenchido") return c.valor;
  if (c.estado === "protegido") return "protegido";
  return `pendente — ${c.motivo}`;
}

export function inventarioFig39ParaCsv(inv: InventarioFig39): string {
  const linha = (campos: string[]) => campos.map(campoCsv).join(";");
  const out: string[] = [
    linha(["Inventário de riscos psicossociais (formato Guia MTE, Fig. 39a/b)"]),
    linha(["Organização", inv.identificacao.organizacao]),
    linha(["Estabelecimento", inv.identificacao.estabelecimento]),
    linha(["Registro", texto(inv.identificacao.registro) ?? "pendente"]),
    linha(["Versão", inv.versao]),
    linha(["Data de emissão", inv.dataEmissao]),
    linha(["Critérios", inv.criteriaId]),
    linha(["Situação", "Rascunho: perigo só é achado após validação do SST"]),
    "",
    linha(["Grupo", "Dimensão avaliada", ...COLUNAS_FIG39.map(([, t]) => t)]),
    ...inv.linhas.map((l) => linha([l.grupo, l.dimensao, ...COLUNAS_FIG39.map(([k]) => celulaCsv(l.celulas[k]))])),
  ];
  return `﻿${out.join("\r\n")}\r\n`;
}
