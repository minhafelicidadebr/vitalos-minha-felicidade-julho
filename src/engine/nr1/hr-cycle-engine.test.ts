import { describe, expect, test } from "bun:test";
import { buildHrCycleView, type HrCycleInput } from "./hr-cycle-engine";

const input: HrCycleInput = {
  cycleKey: "2027-T1",
  today: "2027-02-20",
  milestones: [
    { stage: "preparacao", dueOn: "2027-01-31", done: true },
    { stage: "revisao_tecnica", dueOn: "2027-02-15", done: false },
    { stage: "coleta", dueOn: "2027-03-05", done: false },
    { stage: "inventario", dueOn: "2027-04-15", done: false },
    { stage: "plano_acao", dueOn: "2027-05-15", done: false },
    { stage: "devolutiva", dueOn: "2027-06-15", done: false },
  ],
  sstDesignated: true,
  noticePublished: true,
  collection: "bloqueada",
  hazardCounts: { proposto: 2, em_revisao: 1, validado: 0, recusado: 0, arquivado: 0 },
};

describe("visão operacional do RH · ciclo, prazos e pendências", () => {
  test("etapa atual é o primeiro marco não concluído; status por prazo", () => {
    const v = buildHrCycleView(input);
    expect(v.currentStage).toBe("revisao_tecnica");
    expect(v.milestones.map((m) => m.status)).toEqual(["concluido", "atrasado", "vence_em_breve", "no_prazo", "no_prazo", "no_prazo"]);
    expect(v.milestones[1]!.daysLeft).toBe(-5);
  });

  test("pendências ordenadas: bloqueios primeiro; perigos contados, nunca pessoas", () => {
    const v = buildHrCycleView({ ...input, sstDesignated: false, noticePublished: false });
    expect(v.pending.map((p) => p.id)).toEqual([
      "designar_sst",
      "publicar_comunicado",
      "etapa_atrasada",
      "perigos_aguardando_revisao",
      "perigos_em_revisao",
      "coleta_real_bloqueada",
    ]);
    expect(v.pending.find((p) => p.id === "etapa_atrasada")).toEqual({ id: "etapa_atrasada", level: "atencao", stage: "revisao_tecnica", count: 5 });
  });

  test("sem pendências de perigo quando não há propostas; ciclo concluído", () => {
    const v = buildHrCycleView({
      ...input,
      milestones: input.milestones.map((m) => ({ ...m, done: true })),
      hazardCounts: { proposto: 0, em_revisao: 0, validado: 1, recusado: 0, arquivado: 0 },
      collection: "encerrada",
    });
    expect(v.currentStage).toBe("concluido");
    expect(v.pending).toEqual([]);
  });

  test("a entrada não tem campo de pessoa, resposta, grupo ou triagem", () => {
    const keys = Object.keys(input).sort();
    expect(keys).toEqual(["collection", "cycleKey", "hazardCounts", "milestones", "noticePublished", "sstDesignated", "today"]);
  });
});
