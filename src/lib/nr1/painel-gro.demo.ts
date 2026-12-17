// Painel do Ciclo GRO · MODO DEMONSTRAÇÃO (D0.4).
//
// Único módulo do painel que lê a base sintética. Monta registros FICTÍCIOS com os mesmos motores
// que gravam os documentos de verdade (inventário Fig. 39 e plano), passa pelo MESMO motor da visão
// geral e sai pelo MESMO contrato zod, com `modo: "demonstracao"` — a tela põe o selo em cada bloco.

import { computeCoverage } from "@/engine/nr1/coverage-engine";
import { publishCoverage } from "@/engine/nr1/publication-projection";
import { buildPainelOverview, type PainelRecords, type PublishedTotal } from "@/engine/nr1/painel-gro-engine";
import { ARVORE_GRO_Q1_V1 } from "@/domain/nr1/gro-tree/arvore-gro";
import { PAINEL_COPY, PAINEL_JOURNEY } from "@/domain/nr1/painel-copy";
import { ONDA2_CYCLE_KEY, ONDA2_REFERENCE_DATE, onda1CoverageFor } from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { buildEmissionContent } from "./gro-records.server";
import { exampleFig39Input } from "./gro-workspace.server";
import { blocosP3, levelForCriteria, PAINEL_SAFEGUARDS, sealPainelView } from "./painel-gro.server";
import type { PainelGroOutcome } from "./painel-gro.contract";

export const DEMO_ORG = { organizacao: "Organização Exemplo (fictícia)", estabelecimento: "Unidade Centro" };

/** Registros fictícios: ficha salva, inventário assinado (organização e RT), plano assinado pela organização, critérios em rascunho, sem link. */
export function demoRecords(referenceDate: string): PainelRecords {
  const now = new Date(`${referenceDate}T12:00:00Z`);
  const fig39 = exampleFig39Input(DEMO_ORG, now, "inventario.v1");
  const inventario = buildEmissionContent({ kind: "inventario", input: fig39 }).content;
  const plano = buildEmissionContent({ kind: "plano", planos: fig39.planos ?? [], draft: fig39.draft }).content;
  return {
    forms: [{ organizacao: DEMO_ORG.organizacao }],
    versions: [
      // Sem hash: a demo não grava versão, então a trilha mostra "sem hash gravado" (nada inventado).
      { kind: "inventario", version: 1, status: "assinado", signatures: [{ role: "organizacao", signedAt: `${referenceDate}T14:10:00Z` }, { role: "rt", signedAt: `${referenceDate}T16:40:00Z` }], content: inventario, emittedAt: `${referenceDate}T13:00:00Z` },
      { kind: "plano", version: 1, status: "assinado", signatures: [{ role: "organizacao", signedAt: `${referenceDate}T17:05:00Z` }], content: plano, emittedAt: `${referenceDate}T16:55:00Z` },
      { kind: "criterios", version: 1, status: "rascunho", signatures: [], emittedAt: `${referenceDate}T12:30:00Z` },
    ],
    links: [],
  };
}

export function demoAdesaoTotal(): PublishedTotal {
  const total = publishCoverage(computeCoverage(onda1CoverageFor("base"))).total;
  return total.state === "visible" ? { state: "visible", ratePct: total.ratePct } : { state: total.state };
}

export function loadPainelGroDemo(): PainelGroOutcome {
  const referenceDate = ONDA2_REFERENCE_DATE;
  const records = demoRecords(referenceDate);
  const overview = buildPainelOverview({
    cycleKey: ONDA2_CYCLE_KEY,
    referenceDate,
    coleta: "aberta",
    adesaoTotal: demoAdesaoTotal(),
    records,
    levelOf: levelForCriteria,
    leaves: ARVORE_GRO_Q1_V1.folhas,
    journey: PAINEL_JOURNEY,
  });
  return sealPainelView({
    modo: "demonstracao",
    audience: "rh",
    // Demonstração nunca grava: o botão "Salvar no plano" fica desligado com o motivo.
    podeGravar: false,
    cycleKey: ONDA2_CYCLE_KEY,
    referenceDate,
    orgName: DEMO_ORG.organizacao,
    notice: PAINEL_COPY.demoNotice,
    ...overview,
    ...blocosP3(records),
    safeguards: { kMin: PAINEL_SAFEGUARDS.kMin, ids: [...PAINEL_SAFEGUARDS.ids] },
  });
}
