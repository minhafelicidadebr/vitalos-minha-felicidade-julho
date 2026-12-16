import { describe, expect, test } from "bun:test";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { Q1_CRITERIA_V1 } from "./q1-criteria";
import { buildGroActionDraft, TIER_ORDER } from "./gro-action-draft-engine";
import type { PainelRecordVersion, RiskLevelName, TreeLeaf } from "./painel-gro-engine";
import {
  driverPrioritario,
  ESCADA_GRO_RULE,
  exposicoesPublicadas,
  frentesPrioritarias,
  maturidadeDoMapa,
  trilhaDeAuditoria,
} from "./painel-gro-p3-engine";

// Classificação de teste: limiar simples por score, critério reconhecido só para "q1-criteria.v1".
const levelOf = (score: number, criteriaId: string): RiskLevelName | null =>
  criteriaId !== "q1-criteria.v1" ? null : score >= 16 ? "critico" : score >= 9 ? "alto" : score >= 4 ? "moderado" : "baixo";

const linha = (dimensionId: string, driverId: string, riskScore: number, estado = "visivel", grupo = "G") => ({
  dimensionId,
  grupo,
  celulas: { nivel: { estado } },
  origemClassificacao: { driverId, riskScore },
});

const inventario = (linhas: unknown[], rt = true, version = 1, criteriaId = "q1-criteria.v1"): PainelRecordVersion => ({
  kind: "inventario",
  version,
  status: "assinado",
  signatures: rt ? [{ role: "organizacao" }, { role: "rt" }] : [{ role: "organizacao" }],
  content: { inventario: { criteriaId, linhas } },
});

const plano = (risks: Array<{ id: string; load: number }>): PainelRecordVersion => ({
  kind: "plano",
  version: 1,
  status: "assinado",
  signatures: [{ role: "organizacao" }],
  content: { planos: [{ plan: { risks: risks.map((t) => ({ topDimension: t })) } }] },
});

describe("bloco 6 · pulso de maturidade", () => {
  const leaf = (id: string, ramo: number, situacao: TreeLeaf["situacao"]): TreeLeaf => ({ id, ramo, situacao }) as TreeLeaf;

  test("escada versionada: cortes e nível vêm da regra, parcial não conta", () => {
    expect(ESCADA_GRO_RULE.id).toBe("escada-gro.v1");
    const leaves = [leaf("1.1", 1, "ja_fazemos"), leaf("1.2", 1, "parcial"), leaf("2.1", 2, "lacuna"), leaf("2.2", 2, "diferencial"), leaf("2.3", 2, "parcial")];
    const m = maturidadeDoMapa(leaves, [1, 2]);
    expect(m.percentual).toBe(40); // 2 de 5
    expect(m.nivel).toBe(3);
    expect(m.ramos).toEqual([
      { ramo: 1, total: 2, comEvidencia: 1, parcial: 1 },
      { ramo: 2, total: 3, comEvidencia: 1, parcial: 1 },
    ]);
    expect(m.comeceFolha).toBe("2.1");
  });

  test("mapa vazio = nível 1, 0%, sem folha inventada", () => {
    const m = maturidadeDoMapa([], [1]);
    expect(m).toMatchObject({ nivel: 1, percentual: 0, comeceFolha: null });
  });
});

describe("bloco 7 · trilha de auditoria", () => {
  test("sem hash gravado sai null; hash gravado vira 12 hex; tipo desconhecido fica fora", () => {
    const sha = "a".repeat(64);
    const t = trilhaDeAuditoria([
      { kind: "inventario", version: 1, status: "assinado", signatures: [{ role: "rt", signedAt: "2027-01-02T00:00:00Z" }], emittedAt: "2027-01-01T00:00:00Z" },
      { kind: "plano", version: 1, status: "assinado", signatures: [{ role: "organizacao" }, { role: "testemunha" }], emittedAt: "2027-01-03T00:00:00Z", contentSha256: sha },
      { kind: "desconhecido", version: 9, status: "assinado", signatures: [] },
      { kind: "criterios", version: 1, status: "rascunho", signatures: [], contentSha256: "nao-e-hash" },
    ]);
    expect(t.map((e) => e.kind)).toEqual(["plano", "inventario", "criterios"]);
    expect(t[0].sha).toBe("a".repeat(12));
    expect(t[0].signatures).toEqual([{ role: "organizacao", signedAt: null }]);
    expect(t[1].sha).toBeNull();
    expect(t[2].sha).toBeNull();
  });

  test("limite de 12 entradas", () => {
    const vs = Array.from({ length: 20 }, (_, i) => ({ kind: "plano", version: i + 1, status: "rascunho" as const, signatures: [] }));
    expect(trilhaDeAuditoria(vs)).toHaveLength(12);
  });
});

describe("bloco 9 · frentes prioritárias", () => {
  test("sem inventário, sem RT ou critério desconhecido: estado explícito, nunca frente", () => {
    expect(frentesPrioritarias([], levelOf, NR1_CROSSWALK)).toEqual({ estado: "nao_emitido" });
    expect(frentesPrioritarias([inventario([linha("demands_quant", "carga", 20)], false)], levelOf, NR1_CROSSWALK)).toEqual({ estado: "aguardando_rt" });
    expect(frentesPrioritarias([inventario([], true, 1, "x")], levelOf, NR1_CROSSWALK)).toEqual({ estado: "criterio_desconhecido" });
  });

  test("protegido e desfechos (burnout, comportamentos ofensivos) nunca viram frente; uma por dimensão; máx. 3", () => {
    const f = frentesPrioritarias(
      [
        inventario([
          linha("burnout", "carga", 25),
          linha("offensive_behaviors", "inclusao", 25),
          linha("work_pace", "carga", 24, "protegido"),
          linha("demands_quant", "carga", 20),
          linha("demands_quant", "carga", 18, "visivel", "H"),
          linha("predictability", "clareza", 12),
          linha("recognition", "justica", 10),
          linha("meaning", "proposito", 5),
          linha("insecurity", "driver-fantasma", 22),
        ]),
      ],
      levelOf,
      NR1_CROSSWALK,
    );
    expect(f.estado).toBe("ok");
    if (f.estado !== "ok") return;
    expect(f.itens.map((i) => i.dimensionId)).toEqual(["demands_quant", "predictability", "recognition"]);
    expect(f.itens[0]).toMatchObject({ driverId: "carga", riskLevel: "critico" });
  });

  test("usa a versão mais nova assinada pelo RT", () => {
    const f = frentesPrioritarias(
      [inventario([linha("demands_quant", "carga", 20)], true, 1), inventario([linha("role_clarity", "clareza", 10)], true, 2), inventario([linha("meaning", "proposito", 20)], false, 3)],
      levelOf,
      NR1_CROSSWALK,
    );
    expect(f).toEqual({ estado: "ok", itens: [{ dimensionId: "role_clarity", driverId: "clareza", riskLevel: "alto", grupo: "G" }] });
  });
});

describe("bloco 11 · driver prioritário", () => {
  test("exposição = maior carga por dimensão, nunca soma (I4)", () => {
    const p: PainelRecordVersion = {
      ...plano([]),
      content: { planos: [{ plan: { risks: [{ topDimension: { id: "demands_quant", load: 60 } }] } }, { plan: { risks: [{ topDimension: { id: "demands_quant", load: 70 } }] } }] },
    };
    expect(exposicoesPublicadas(p)).toEqual([{ dimensionId: "demands_quant", load: 70, visible: true }]);
  });

  test("desfecho no plano nunca vira driver; versão da matriz sempre presente", () => {
    const inv = inventario([linha("demands_quant", "carga", 20)]);
    const soDesfecho = driverPrioritario([inv, plano([{ id: "burnout", load: 90 }, { id: "offensive_behaviors", load: 90 }])], levelOf, NR1_CROSSWALK);
    expect(soDesfecho).toEqual({ estado: "sem_exposicao" });
    const d = driverPrioritario([inv, plano([{ id: "burnout", load: 90 }, { id: "insecurity", load: 80 }])], levelOf, NR1_CROSSWALK);
    expect(d.estado).toBe("ok");
    if (d.estado !== "ok") return;
    expect(d.driverId).toBe("futuro");
    expect(d.matrixVersion).toBe(NR1_CROSSWALK.version);
  });

  test("sem RT não há recomendação de driver", () => {
    expect(driverPrioritario([inventario([], false), plano([{ id: "insecurity", load: 80 }])], levelOf, NR1_CROSSWALK)).toEqual({ estado: "aguardando_rt" });
  });
});

describe("P4 · rascunho de ação", () => {
  test("medidas em ordem de hierarquia, começando pela fonte; prazo do critério da versão", () => {
    for (const level of ["critico", "alto", "moderado", "baixo"] as const) {
      const d = buildGroActionDraft({ driverId: "carga", dimensionId: "demands_quant", riskLevel: level }, PGR_MEASURES, Q1_CRITERIA_V1.deadlineByLevel);
      expect(d.deadline).toEqual(Q1_CRITERIA_V1.deadlineByLevel[level]);
      const idx = d.measures.map((m) => TIER_ORDER.indexOf(m.tier));
      expect(idx).toEqual([...idx].sort((a, b) => a - b));
    }
    const carga = buildGroActionDraft({ driverId: "carga", dimensionId: "demands_quant", riskLevel: "alto" }, PGR_MEASURES, Q1_CRITERIA_V1.deadlineByLevel);
    expect(carga.measures.length).toBeGreaterThan(0);
    expect(carga.startsAtSource).toBe(true);
  });

  test("driver sem medida no catálogo: rascunho vazio, nada inventado", () => {
    const d = buildGroActionDraft({ driverId: "inexistente", dimensionId: "x", riskLevel: "baixo" }, PGR_MEASURES, Q1_CRITERIA_V1.deadlineByLevel);
    expect(d.measures).toEqual([]);
    expect(d.startsAtSource).toBe(false);
  });
});
