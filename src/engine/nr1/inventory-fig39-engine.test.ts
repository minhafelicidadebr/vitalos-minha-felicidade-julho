import { describe, expect, test } from "bun:test";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import { ONDA1_DIMENSIONS, ONDA1_EVIDENCE, ONDA1_GROUPS, ONDA1_REVIEWS } from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { buildInventoryDraft } from "./inventory-draft-engine";
import { buildPgrPlan } from "./pgr-engine";
import {
  buildInventarioFig39,
  campoCsv,
  COLUNAS_FIG39,
  inventarioFig39ParaCsv,
  type Fig39Input,
} from "./inventory-fig39-engine";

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
const planA = planOf("turno_a");
const planB = planOf("turno_b");

const base: Fig39Input = {
  identificacao: { organizacao: "Organização Fictícia", estabelecimento: "Unidade Centro", registro: "00.000.000/0001-00" },
  versao: "inventario.v1",
  dataEmissao: "2026-12-16",
  draft,
  planos: [
    { groupId: "turno_a", plan: planA },
    { groupId: "turno_b", plan: planB },
  ],
  grupos: [
    { groupId: "turno_a", processoArea: "Atendimento", atividadePosto: "Central de atendimento", expostos: 32 },
    { groupId: "turno_b", processoArea: "Atendimento", atividadePosto: "Central de atendimento", expostos: 18 },
    { groupId: "equipe_c", processoArea: "Suporte", atividadePosto: "Bancada", expostos: 3 },
  ],
};
const inv = buildInventarioFig39(base);
const linha = (g: string, d: string) => inv.linhas.find((l) => l.groupId === g && l.dimensionId === d)!;

describe("G2 · inventário no formato Fig. 39a/b — adaptador", () => {
  test("uma linha por linha do rascunho, todas as 16 colunas, status rascunho", () => {
    expect(inv.linhas).toHaveLength(draft.lines.length);
    expect(inv.status).toBe("rascunho");
    for (const l of inv.linhas) expect(Object.keys(l.celulas).sort()).toEqual(COLUNAS_FIG39.map(([k]) => k).sort());
  });

  test("criteriaId do contrato propagado no inventário e em toda linha", () => {
    expect(inv.criteriaId).toBe("q1-criteria.v1");
    for (const l of inv.linhas) expect(l.celulas.criteriaId).toEqual({ estado: "preenchido", valor: "q1-criteria.v1" });
  });

  test("plano com versão de critério diferente é recusado", () => {
    expect(() => buildInventarioFig39({ ...base, planos: [{ groupId: "turno_a", plan: { ...planA, criteriaId: "q1-criteria.v2" } }] })).toThrow(
      /versões de critério divergentes/,
    );
  });

  test("classificação é copiada do plano, sem recálculo, só na dimensão que definiu o risco do driver", () => {
    const l = linha("turno_a", "demands_quant");
    const r = planA.risks.find((x) => x.driverId === l.origemClassificacao!.driverId)!;
    expect(r.topDimension!.id).toBe("demands_quant");
    expect(l.origemClassificacao!.riskScore).toBe(r.riskScore);
    expect(l.celulas.nivel).toEqual({ estado: "preenchido", valor: expect.stringContaining(`(${r.riskScore})`) });
    for (const x of inv.linhas.filter((y) => y.origemClassificacao)) {
      const plan = x.groupId === "turno_a" ? planA : planB;
      const risk = plan.risks.find((k) => k.driverId === x.origemClassificacao!.driverId)!;
      expect(risk.topDimension!.id).toBe(x.dimensionId);
      // pior cenário: entre os drivers da linha definidos por esta dimensão, vale o de maior pontuação
      const d = draft.lines.find((y) => y.groupId === x.groupId && y.dimensionId === x.dimensionId)!;
      const drivers = new Set(d.hypotheses.map((h) => h.driverId));
      const mesmos = plan.risks.filter((k) => k.topDimension?.id === x.dimensionId && drivers.has(k.driverId));
      expect(risk.riskScore).toBe(Math.max(...mesmos.map((k) => k.riskScore)));
    }
  });

  test("grupo com menos de 5 expostos: nº de expostos protegido; recorte protegido não recebe classificação", () => {
    const comPlanoIndevido = buildInventarioFig39({ ...base, planos: [...base.planos!, { groupId: "equipe_c", plan: planA }] });
    for (const l of comPlanoIndevido.linhas.filter((x) => x.groupId === "equipe_c")) {
      expect(l.celulas.numeroExpostos).toEqual({ estado: "protegido" });
      for (const k of ["severidade", "probabilidade", "nivel", "classificacaoPrioridade"] as const) expect(l.celulas[k]).toEqual({ estado: "protegido" });
      expect(l.origemClassificacao).toBeNull();
    }
    expect(linha("turno_a", "meaning").celulas.numeroExpostos).toEqual({ estado: "preenchido", valor: "32" });
  });

  test("borda de k: 5 expostos aparece, 4 fica protegido; valor inválido vira pendente", () => {
    const com = (expostos: number) =>
      buildInventarioFig39({ ...base, grupos: [{ groupId: "turno_a", expostos }] }).linhas.find((l) => l.groupId === "turno_a")!.celulas.numeroExpostos;
    expect(com(5)).toEqual({ estado: "preenchido", valor: "5" });
    expect(com(4)).toEqual({ estado: "protegido" });
    expect(com(2.5)).toEqual({ estado: "pendente", motivo: "nº de expostos inválido" });
  });

  test("nada é inventado: sem contexto, campos viram pendente com motivo", () => {
    const vazio = buildInventarioFig39({ ...base, planos: [], grupos: [], linhas: [] });
    for (const l of vazio.linhas) {
      for (const k of ["processoArea", "atividadePosto", "possiveisAgravos", "numeroExpostos", "medidasImplementadas", "exposicaoDuracao", "exposicaoFrequencia", "exposicaoIntensidade", "vinculoAep"] as const)
        expect(l.celulas[k].estado).toBe("pendente");
      if (l.groupId !== "equipe_c") expect(l.celulas.nivel).toEqual({ estado: "pendente", motivo: "sem classificação do plano para esta dimensão" });
    }
  });

  test("perigo só com descrição validada pelo SST; hipótese aparece como pendente, nunca como fonte", () => {
    for (const l of inv.linhas) {
      const d = draft.lines.find((x) => x.groupId === l.groupId && x.dimensionId === l.dimensionId)!;
      if (d.layer === "perigo_validado") expect(l.celulas.perigo.estado).toBe("preenchido");
      else expect(l.celulas.perigo).toEqual({ estado: "pendente", motivo: "a descrever e validar pelo SST" });
      if (d.elements.fontes.status === "hipotese") {
        expect(l.celulas.fonteCircunstancia.estado).toBe("pendente");
        expect((l.celulas.fonteCircunstancia as { motivo: string }).motivo).toMatch(/^hipótese não validada/);
      }
    }
  });

  test("medidas implementadas só quando informadas (status estimado do plano não conta)", () => {
    expect(linha("turno_a", "demands_quant").celulas.medidasImplementadas.estado).toBe("pendente");
    const comMedida = buildInventarioFig39({
      ...base,
      linhas: [{ groupId: "turno_a", dimensionId: "demands_quant", medidasImplementadas: [" Pausa protegida ", ""] }],
    });
    expect(comMedida.linhas.find((l) => l.groupId === "turno_a" && l.dimensionId === "demands_quant")!.celulas.medidasImplementadas).toEqual({
      estado: "preenchido",
      valor: "Pausa protegida",
    });
  });

  test("relatório de completude por coluna soma o total de linhas", () => {
    expect(inv.completude).toHaveLength(COLUNAS_FIG39.length);
    for (const c of inv.completude) {
      expect(c.preenchido + c.pendente + c.protegido).toBe(inv.linhas.length);
      expect(c.taxaPreenchimento).toBeCloseTo(c.preenchido / inv.linhas.length, 10);
    }
    const col = (k: string) => inv.completude.find((c) => c.coluna === k)!;
    expect(col("criteriaId").taxaPreenchimento).toBe(1);
    expect(col("vinculoAep").preenchido).toBe(0);
    expect(col("numeroExpostos").protegido).toBe(inv.linhas.filter((l) => l.groupId === "equipe_c").length);
  });
});

describe("G2 · exportação CSV", () => {
  const groups = ONDA1_GROUPS.filter((g) => g.groupId !== "turno_b");
  const mini = buildInventoryDraft({
    groups,
    dimensionIds: ["demands_quant", "community"],
    registry: NR1_CROSSWALK,
    evidence: ONDA1_EVIDENCE,
    reviews: ONDA1_REVIEWS,
    factors: MTE_FACTORS_DRAFT,
  });
  const plan = buildPgrPlan({ registry: NR1_CROSSWALK, exposures: groups[0]!.dimensions, measures: PGR_MEASURES, generatedAt: "2026-12-16", currentWeek: 13, topRisks: 50 });
  const csv = inventarioFig39ParaCsv(
    buildInventarioFig39({
      identificacao: { organizacao: "Org; Fictícia", estabelecimento: 'Unidade "Centro"' },
      versao: "v1",
      dataEmissao: "2026-12-16",
      draft: mini,
      planos: [{ groupId: "turno_a", plan }, { groupId: "equipe_c", plan }],
      grupos: [
        { groupId: "turno_a", processoArea: "Atendimento", atividadePosto: "Central", expostos: 32 },
        { groupId: "equipe_c", expostos: 3 },
      ],
      linhas: [
        {
          groupId: "turno_a",
          dimensionId: "demands_quant",
          medidasImplementadas: ["Pausa protegida na primeira hora"],
          exposicao: { duracao: "jornada inteira", frequencia: "diária", intensidade: "=alta" },
          vinculoAep: "AEP-01",
        },
      ],
      rotulos: { grupos: { turno_a: "Turno A", equipe_c: "Equipe C" } },
    }),
  );

  test("UTF-8 com BOM, separador ;, CRLF e cabeçalho de identificação e versão", () => {
    expect(csv.startsWith("﻿Inventário de riscos psicossociais")).toBe(true);
    const lines = csv.slice(1).split("\r\n");
    expect(lines[1]).toBe('Organização;"Org; Fictícia"');
    expect(lines[2]).toBe('Estabelecimento;"Unidade ""Centro"""');
    expect(lines[3]).toBe("Registro;pendente");
    expect(lines[4]).toBe("Versão;v1");
    expect(lines[6]).toBe("Critérios;q1-criteria.v1");
    expect(lines[9]!.split(";")).toHaveLength(2 + COLUNAS_FIG39.length);
    expect(csv.endsWith("\r\n")).toBe(true);
    expect(csv.replace(/\r\n/g, "")).not.toContain("\n");
  });

  test("snapshot estável", () => {
    // Fim de linha normalizado: o CRLF já é provado acima e o .snap passa por conversão de EOL do git.
    expect(csv.replace(/\r\n/g, "\n")).toMatchSnapshot();
  });

  test("neutraliza fórmula de planilha e escapa aspas", () => {
    expect(campoCsv("=alta")).toBe("'=alta");
    expect(campoCsv("+1")).toBe("'+1");
    expect(campoCsv("-2")).toBe("'-2");
    expect(campoCsv("@x")).toBe("'@x");
    expect(campoCsv('a"b')).toBe('"a""b"');
    expect(campoCsv("linha\nquebrada")).toBe('"linha\nquebrada"');
    expect(campoCsv("simples")).toBe("simples");
    expect(csv).toContain(";'=alta;");
  });

  test("grupo pequeno sai protegido no CSV, sem nenhum número", () => {
    const rows = csv.split("\r\n").filter((l) => l.startsWith("Equipe C;"));
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      expect(r).toContain(";protegido;");
      expect(r).not.toMatch(/;3;|\(\d+\)/);
    }
  });
});
