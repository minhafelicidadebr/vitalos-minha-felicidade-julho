import { describe, expect, test } from "bun:test";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import { ONDA1_DIMENSIONS, ONDA1_EVIDENCE, ONDA1_GROUPS, ONDA1_REVIEWS } from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { buildInventoryDraft } from "./inventory-draft-engine";
import { buildInventarioFig39 } from "./inventory-fig39-engine";
import { buildPgrPlan } from "./pgr-engine";
import {
  AVISO_PROTECAO,
  buildVersaoTransparencia,
  MARCA_RASCUNHO,
  TEXTO_RETIDO,
  versaoTransparenciaParaTexto,
  type TransparenciaInput,
} from "./transparencia-engine";

const draft = buildInventoryDraft({
  groups: ONDA1_GROUPS,
  dimensionIds: ONDA1_DIMENSIONS,
  registry: NR1_CROSSWALK,
  evidence: ONDA1_EVIDENCE,
  reviews: ONDA1_REVIEWS,
  factors: MTE_FACTORS_DRAFT,
});
const planOf = (groupId: string) =>
  buildPgrPlan({
    registry: NR1_CROSSWALK,
    exposures: ONDA1_GROUPS.find((g) => g.groupId === groupId)!.dimensions,
    measures: PGR_MEASURES,
    generatedAt: "2026-12-16",
    currentWeek: 1,
    topRisks: 50,
  });
const planos = [
  { groupId: "turno_a", plan: planOf("turno_a") },
  { groupId: "turno_b", plan: planOf("turno_b") },
  // plano indevido para o recorte protegido: não pode vazar nada
  { groupId: "equipe_c", plan: planOf("turno_a") },
];
const inventario = buildInventarioFig39({
  identificacao: { organizacao: "Organização Fictícia", estabelecimento: "Unidade Centro" },
  versao: "inventario.v1",
  dataEmissao: "2026-12-16",
  draft,
  planos: planos.slice(0, 2),
  grupos: [
    { groupId: "turno_a", expostos: 32 },
    { groupId: "turno_b", expostos: 18 },
    { groupId: "equipe_c", expostos: 3 },
  ],
  rotulos: { grupos: { turno_a: "Turno A", turno_b: "Turno B", equipe_c: "Equipe C" } },
});
const base: TransparenciaInput = {
  inventario,
  planos,
  versao: "transparencia.v1",
  dataEmissao: "2026-12-16",
  assinaturas: [
    { papel: "organizacao", nome: "Diretoria da Unidade", data: "2026-12-16" },
    { papel: "rt", nome: "Responsável técnico", data: "2026-12-15" },
  ],
  publico: "trabalhadores",
  canalResposta: "Fale com a CIPA ou use o canal anônimo da Central.",
};

describe("G5 · transparência — versão para trabalhadores", () => {
  const v = buildVersaoTransparencia(base);
  const texto = versaoTransparenciaParaTexto(v);

  test("assinada pela organização e pelo RT: sem marca de rascunho e sem pendência", () => {
    expect(v.metadados.situacao).toBe("assinado");
    expect(v.metadados.marca).toBeNull();
    expect(v.pendencias).toEqual([]);
    expect(texto).not.toContain(MARCA_RASCUNHO);
  });

  test('sem assinatura da organização sai marcado "RASCUNHO – não assinado", no topo do texto', () => {
    const r = buildVersaoTransparencia({ ...base, assinaturas: [base.assinaturas[1]!] });
    expect(r.metadados.situacao).toBe("rascunho");
    expect(r.metadados.marca).toBe("RASCUNHO – não assinado");
    expect(versaoTransparenciaParaTexto(r).startsWith(`**${MARCA_RASCUNHO}**`)).toBe(true);
    expect(r.pendencias.map((p) => p.codigo)).toEqual(["sem_assinatura_organizacao"]);
  });

  test("assinatura sem nome ou com data inválida não conta", () => {
    for (const a of [
      { papel: "organizacao" as const, nome: " ", data: "2026-12-16" },
      { papel: "organizacao" as const, nome: "Diretoria", data: "16/12/2026" },
    ]) {
      const r = buildVersaoTransparencia({ ...base, assinaturas: [a, base.assinaturas[1]!] });
      expect(r.metadados.marca).toBe(MARCA_RASCUNHO);
      expect(r.metadados.assinaturas).toHaveLength(1);
    }
  });

  test("sem RT e sem canal geram pendências, sem impedir a emissão", () => {
    const r = buildVersaoTransparencia({ ...base, assinaturas: [base.assinaturas[0]!], canalResposta: "  " });
    expect(r.metadados.situacao).toBe("assinado");
    expect(r.pendencias.map((p) => p.codigo)).toEqual(["sem_assinatura_rt", "sem_canal_resposta"]);
    expect(r.canalResposta).toBe("Canal de resposta ainda não definido.");
  });

  test("metadados de versão e público; os três públicos recebem o mesmo conteúdo seguro", () => {
    expect(v.metadados).toMatchObject({ versao: "transparencia.v1", dataEmissao: "2026-12-16", publico: "trabalhadores", criteriaId: "q1-criteria.v1" });
    const sind = buildVersaoTransparencia({ ...base, publico: "sindicato" });
    const insp = buildVersaoTransparencia({ ...base, publico: "inspecao" });
    expect(sind.secoes).toEqual(v.secoes);
    expect(insp.secoes).toEqual(v.secoes);
    expect(versaoTransparenciaParaTexto(insp)).toContain("para Inspeção do Trabalho");
  });

  test("tem conteúdo: perigo validado pelo SST aparece e há medidas com responsável e prazo", () => {
    const a = v.secoes.find((s) => s.grupo === "Turno A")!;
    const doSst = a.identificados.filter((t) => t.startsWith(ONDA1_REVIEWS[0]!.hazardDescription!));
    expect(doSst).toHaveLength(1); // perigo que cobre várias dimensões aparece uma vez, com o maior nível
    expect(doSst[0]).toMatch(/Nível de atenção: alto\.$/);
    expect(a.medidas.length).toBeGreaterThan(0);
    for (const m of a.medidas) expect(m.responsavel.length && m.prazo.length).toBeTruthy();
    expect(texto).toContain("Como responder ou pedir revisão: Fale com a CIPA");
    expect(texto).toContain(AVISO_PROTECAO);
  });
});

describe("G5 · transparência — privacidade", () => {
  const v = buildVersaoTransparencia(base);
  const texto = versaoTransparenciaParaTexto(v);
  const json = JSON.stringify(v);

  test("grupo com recorte abaixo de k não aparece de jeito nenhum (nem com plano passado por engano)", () => {
    expect(v.secoes.map((s) => s.grupo)).not.toContain("Equipe C");
    expect(texto).not.toContain("Equipe C");
    expect(json).not.toContain("equipe_c");
  });

  test("nenhum número de grupo: nem nº de expostos, nem pontuação da matriz, nem carga", () => {
    const semMetadados = texto.replace(/versão transparencia\.v1 · emitida em 2026-12-16/, "").replace(/em 2026-12-1\d/g, "");
    expect(semMetadados).not.toMatch(/\b(32|18|3)\b/);
    expect(texto).not.toMatch(/\(\d+\)/);
    expect(json).not.toMatch(/"(load|riskScore|expostos|numeroExpostos)"/);
    for (const g of ONDA1_GROUPS) for (const d of g.dimensions) expect(semMetadados).not.toMatch(new RegExp(`\\b${d.load}\\b`));
  });

  test("nenhum dado individual: texto com e-mail, CPF ou telefone é retido", () => {
    const sujo = buildInventarioFig39({
      identificacao: { organizacao: "Org", estabelecimento: "Unidade Centro" },
      versao: "v",
      dataEmissao: "2026-12-16",
      draft: {
        ...draft,
        lines: draft.lines.map((l) =>
          l.layer === "perigo_validado"
            ? { ...l, elements: { ...l.elements, perigo: { status: "validado_sst" as const, description: "Relato de fulano@empresa.com sobre ritmo" } } }
            : l,
        ),
      },
      planos: planos.slice(0, 2),
      rotulos: { grupos: { turno_a: "Turno A", turno_b: "Turno B" } },
    });
    const r = buildVersaoTransparencia({ ...base, inventario: sujo, canalResposta: "Ligue para (11) 98765-4321" });
    const t = versaoTransparenciaParaTexto(r);
    expect(t).not.toContain("fulano@empresa.com");
    expect(t).not.toContain("98765-4321");
    expect(t).toContain(TEXTO_RETIDO);
    expect(r.trechosRetidos).toBeGreaterThanOrEqual(2);
  });

  test("é determinística e não altera as entradas", () => {
    const antes = JSON.stringify(base);
    expect(buildVersaoTransparencia(base)).toEqual(buildVersaoTransparencia(base));
    expect(JSON.stringify(base)).toBe(antes);
  });

  test("linguagem: nunca afirma conformidade", () => {
    expect(texto).not.toMatch(/conforme (a )?NR-?1|em conformidade/i);
  });
});
