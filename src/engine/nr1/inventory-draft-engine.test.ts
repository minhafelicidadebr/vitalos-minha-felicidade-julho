import { describe, expect, test } from "bun:test";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import {
  ONDA1_DIMENSIONS,
  ONDA1_EVIDENCE,
  ONDA1_GROUPS,
  ONDA1_REVIEWS,
} from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { buildInventoryDraft, type InventoryInput } from "./inventory-draft-engine";

const base: InventoryInput = {
  groups: ONDA1_GROUPS,
  dimensionIds: ONDA1_DIMENSIONS,
  registry: NR1_CROSSWALK,
  evidence: ONDA1_EVIDENCE,
  reviews: ONDA1_REVIEWS,
  factors: MTE_FACTORS_DRAFT,
};
const draft = buildInventoryDraft(base);
const line = (g: string, d: string) => draft.lines.find((l) => l.groupId === g && l.dimensionId === d)!;
const factor = (g: string, f: string) => draft.factors.find((x) => x.groupId === g && x.factorId === f)!;

describe("E4 · inventário rascunho com três elementos e quatro camadas", () => {
  test("é rascunho, lista todo grupo × toda dimensão (inclusive triviais) e nenhum desfecho", () => {
    expect(draft.status).toBe("rascunho");
    expect(draft.lines).toHaveLength(ONDA1_GROUPS.length * ONDA1_DIMENSIONS.length);
    expect(draft.lines.some((l) => l.dimensionId === "burnout" || l.dimensionId === "offensive_behaviors")).toBe(false);
    expect(line("turno_a", "community").layer).toBe("sinal"); // carga 18: trivial, mas listada
  });

  test("perigo validado só com revisão do SST; descrição só a que o SST escreveu", () => {
    const validated = draft.lines.filter((l) => l.layer === "perigo_validado");
    expect(validated.length).toBeGreaterThan(0);
    for (const l of validated) {
      expect(l.groupId).toBe("turno_a");
      expect(l.factorIds).toContain("sobrecarga");
      expect(l.elements.perigo).toEqual({ status: "validado_sst", description: ONDA1_REVIEWS[0]!.hazardDescription });
    }
    for (const l of draft.lines.filter((x) => x.layer !== "perigo_validado"))
      expect(l.elements.perigo).toEqual({ status: "a_descrever_pelo_sst" });
  });

  test("sem revisão do SST, nada vira achado (mesmo com carga alta)", () => {
    const d = buildInventoryDraft({ ...base, reviews: [] });
    expect(d.lines.some((l) => l.layer === "perigo_validado")).toBe(false);
    expect(d.factors.some((f) => f.state === "identificado")).toBe(false);
    expect(d.lines.find((l) => l.groupId === "turno_a" && l.dimensionId === "demands_quant")!.layer).toBe("evidencia_observada");
  });

  test("hipótese é separada de sinal: carga na faixa mais baixa não vira hipótese", () => {
    expect(line("turno_b", "predictability").layer).toBe("hipotese");
    expect(line("turno_b", "predictability").elements.fontes.status).toBe("hipotese");
    expect(line("turno_b", "meaning").layer).toBe("sinal");
  });

  test("recorte com n < 5 aparece, mas sem nenhuma carga", () => {
    const lines = draft.lines.filter((l) => l.groupId === "equipe_c");
    expect(lines).toHaveLength(ONDA1_DIMENSIONS.length);
    for (const l of lines) {
      expect(l.signal).toEqual({ state: "protected" });
      expect(JSON.stringify(l)).not.toContain("load");
    }
  });

  test("quadro de fatores: 13 fatores por grupo, quatro estados, Sem dados abre escuta", () => {
    expect(MTE_FACTORS_DRAFT).toHaveLength(13);
    expect(draft.factors).toHaveLength(13 * ONDA1_GROUPS.length);
    expect(factor("turno_a", "sobrecarga").state).toBe("identificado");
    expect(factor("turno_b", "gestao_mudancas").state).toBe("indicios");
    expect(factor("turno_b", "clareza_papel").state).toBe("nao_identificado");
    expect(factor("turno_b", "clareza_papel").reviewedBySst).toBe(false);
    expect(factor("turno_a", "remoto_isolado").state).toBe("sem_dados");
    expect(draft.listeningTasks).toContainEqual({ factorId: "remoto_isolado", groupId: "turno_a" });
    for (const f of draft.factors.filter((x) => x.groupId === "equipe_c" && x.state !== "sem_dados"))
      expect(f.basis).not.toContain("sinal");
  });

  test("SST não pode concluir 'não identificado' sem dado: vira Sem dados com escuta", () => {
    const d = buildInventoryDraft({
      ...base,
      reviews: [{ groupId: "equipe_c", factorId: "remoto_isolado", decision: "nao_identificado", hazardDescription: null, reviewedAt: "2027-02-10" }],
    });
    const f = d.factors.find((x) => x.groupId === "equipe_c" && x.factorId === "remoto_isolado")!;
    expect(f.state).toBe("sem_dados");
    expect(f.listeningTask).toBe(true);
  });

  test("empresa sem CIPA nem controles declarados: tudo sem evidência, nada inventado", () => {
    const d = buildInventoryDraft({ ...base, evidence: [], reviews: [] });
    expect(d.lines.some((l) => l.evidence.length > 0)).toBe(false);
    expect(d.factors.find((f) => f.groupId === "turno_a" && f.factorId === "assedio")!.state).toBe("sem_dados");
  });

  test("o inventário registra a versão dos critérios usada", () => {
    expect(draft.criteriaId).toBe("q1-criteria.v1");
  });
});
