import { describe, expect, test } from "bun:test";
import {
  EMPTY_HAZARD_REGISTER,
  applyHazardEvent,
  hazardStateCounts,
  projectHazardsForManagement,
  replayHazardEvents,
  type HazardActor,
  type HazardCommand,
  type HazardContent,
  type HazardEvent,
  type HazardRegisterState,
} from "./hazard-register-engine";

const ctx = {
  catalogLabels: ["Excesso de demandas no trabalho (sobrecarga)", "Trabalho remoto e isolado"],
  declaredGroups: ["turno_a", "turno_b", "equipe_c"],
};
const base: HazardContent = {
  label: "Calor excessivo na doca de carga",
  description: "No verão, a doca passa de 35 graus à tarde e a fila de caminhões não permite pausa.",
  possibleConsequence: "Fadiga; tensão",
  groupIds: ["turno_a"],
  origin: "observacao_trabalho",
  evidenceRef: "controle:breaks",
};

let seq = 0;
function step(state: HazardRegisterState, actor: HazardActor, command: HazardCommand) {
  seq = state.lastSequence + 1;
  return applyHazardEvent(state, { sequence: seq, actor, at: "2027-02-01T10:00:00Z", command }, ctx);
}
function ok(r: ReturnType<typeof step>) {
  if (!r.ok) throw new Error(r.reason);
  return r.state;
}

describe("registro de perigos fora do catálogo · propostas", () => {
  test("RH, liderança e SST designado propõem; trabalhador e SST não designado não", () => {
    for (const actor of ["rh", "lideranca", "sst_designado"] as const)
      expect(step(EMPTY_HAZARD_REGISTER, actor, { kind: "propose", hazardId: "h1", ...base }).ok).toBe(true);
    expect(step(EMPTY_HAZARD_REGISTER, "trabalhador", { kind: "propose", hazardId: "h1", ...base })).toEqual({ ok: false, reason: "role_not_allowed" });
    expect(step(EMPTY_HAZARD_REGISTER, "sst_nao_designado", { kind: "propose", hazardId: "h1", ...base })).toEqual({ ok: false, reason: "not_designated" });
  });

  test("escuta coletiva só pelo SST designado e sem autor", () => {
    const c = { ...base, origin: "escuta_coletiva" as const };
    expect(step(EMPTY_HAZARD_REGISTER, "rh", { kind: "propose", hazardId: "h1", ...c })).toEqual({ ok: false, reason: "origin_not_allowed" });
    const s = ok(step(EMPTY_HAZARD_REGISTER, "sst_designado", { kind: "propose", hazardId: "h1", ...c }));
    expect(s.hazards[0]!.proposedBy).toBe("escuta_coletiva");
    expect(s.hazards[0]!.history[0]!.byRole).toBe("escuta_coletiva");
  });

  test("recusas de conteúdo: catálogo, dado pessoal, grupo não declarado, tamanho, duplicado", () => {
    const p = (c: Partial<HazardContent>, id = "h1", s = EMPTY_HAZARD_REGISTER) => step(s, "rh", { kind: "propose", hazardId: id, ...base, ...c });
    expect(p({ label: "excesso de DEMANDAS no trabalho  (sobrecarga)" })).toEqual({ ok: false, reason: "duplicate_catalog" });
    expect(p({ description: "Relatado por fulano@empresa.com na reunião de terça-feira." })).toEqual({ ok: false, reason: "personal_data" });
    expect(p({ description: "Relatado pelo CPF 123.456.789-09 na reunião de terça." })).toEqual({ ok: false, reason: "personal_data" });
    expect(p({ description: "Ver matrícula 4471, que relatou o problema na doca." })).toEqual({ ok: false, reason: "personal_data" });
    expect(p({ groupIds: ["turno_z"] })).toEqual({ ok: false, reason: "unknown_group" });
    expect(p({ groupIds: [] })).toEqual({ ok: false, reason: "invalid_content" });
    expect(p({ label: "ab" })).toEqual({ ok: false, reason: "invalid_content" });
    expect(p({ description: "curta" })).toEqual({ ok: false, reason: "invalid_content" });
    const s = ok(p({}));
    expect(p({}, "h1", s)).toEqual({ ok: false, reason: "duplicate_hazard" });
    expect(p({ label: "calor excessivo na doca de carga" }, "h2", s)).toEqual({ ok: false, reason: "duplicate_hazard" });
  });
});

describe("registro de perigos · revisão pelo SST designado", () => {
  const proposed = () => ok(step(EMPTY_HAZARD_REGISTER, "lideranca", { kind: "propose", hazardId: "h1", ...base }));

  test("só o SST designado inicia revisão, decide e arquiva; justificativa obrigatória", () => {
    let s = proposed();
    for (const actor of ["rh", "lideranca", "trabalhador"] as const)
      expect(step(s, actor, { kind: "start_review", hazardId: "h1" })).toEqual({ ok: false, reason: "role_not_allowed" });
    expect(step(s, "sst_nao_designado", { kind: "start_review", hazardId: "h1" })).toEqual({ ok: false, reason: "not_designated" });
    expect(step(s, "sst_designado", { kind: "decide", hazardId: "h1", decision: "validado", rationale: "Confirmado na visita à doca." })).toEqual({ ok: false, reason: "invalid_transition" });
    s = ok(step(s, "sst_designado", { kind: "start_review", hazardId: "h1" }));
    expect(step(s, "sst_designado", { kind: "decide", hazardId: "h1", decision: "validado", rationale: "curta" })).toEqual({ ok: false, reason: "rationale_required" });
    s = ok(step(s, "sst_designado", { kind: "decide", hazardId: "h1", decision: "validado", rationale: "Confirmado na visita à doca em fevereiro." }));
    expect(s.hazards[0]!.state).toBe("validado");
    expect(step(s, "sst_designado", { kind: "decide", hazardId: "h1", decision: "recusado", rationale: "Mudança de ideia sem base." })).toEqual({ ok: false, reason: "invalid_transition" });
    s = ok(step(s, "sst_designado", { kind: "archive", hazardId: "h1", rationale: "Doca climatizada em março; medida verificada." }));
    expect(s.hazards[0]!.history.map((h) => h.to)).toEqual(["proposto", "em_revisao", "validado", "arquivado"]);
  });

  test("validar exige evidência; recusar não", () => {
    let s = ok(step(EMPTY_HAZARD_REGISTER, "rh", { kind: "propose", hazardId: "h1", ...base, evidenceRef: null }));
    s = ok(step(s, "sst_designado", { kind: "start_review", hazardId: "h1" }));
    expect(step(s, "sst_designado", { kind: "decide", hazardId: "h1", decision: "validado", rationale: "Parece procedente pela descrição." })).toEqual({ ok: false, reason: "evidence_required" });
    expect(step(s, "sst_designado", { kind: "decide", hazardId: "h1", decision: "recusado", rationale: "Sem evidência observável no período." }).ok).toBe(true);
  });

  test("edição cria versão n+1, exige versão base atual e não troca a origem", () => {
    let s = proposed();
    const edit = (v: number, c: Partial<HazardContent> = {}) =>
      step(s, "sst_designado", { kind: "edit", hazardId: "h1", baseVersion: v, ...base, description: "Descrição revisada pelo SST após conversa com a equipe.", ...c });
    expect(edit(0)).toEqual({ ok: false, reason: "stale_version" });
    expect(edit(1, { origin: "documento" })).toEqual({ ok: false, reason: "origin_not_allowed" });
    s = ok(edit(1));
    expect(s.hazards[0]!.version).toBe(2);
    expect(edit(1)).toEqual({ ok: false, reason: "stale_version" });
    expect(step(s, "rh", { kind: "edit", hazardId: "h1", baseVersion: 2, ...base })).toEqual({ ok: false, reason: "role_not_allowed" });
  });

  test("designação revogada no meio da revisão: o estado fica em revisão, o histórico fica, o novo SST continua", () => {
    let s = ok(step(proposed(), "sst_designado", { kind: "start_review", hazardId: "h1" }));
    // O mesmo usuário, depois de revogado, chega como sst_nao_designado.
    expect(step(s, "sst_nao_designado", { kind: "decide", hazardId: "h1", decision: "validado", rationale: "Confirmado na visita à doca." })).toEqual({ ok: false, reason: "not_designated" });
    expect(s.hazards[0]!.state).toBe("em_revisao");
    s = ok(step(s, "sst_designado", { kind: "decide", hazardId: "h1", decision: "validado", rationale: "Confirmado pelo novo SST designado." }));
    expect(s.hazards[0]!.history).toHaveLength(3);
  });

  test("perigo desconhecido é recusado", () => {
    expect(step(EMPTY_HAZARD_REGISTER, "sst_designado", { kind: "start_review", hazardId: "zz" })).toEqual({ ok: false, reason: "unknown_hazard" });
  });
});

describe("registro de perigos · replay e projeções", () => {
  const events: HazardEvent[] = [
    { sequence: 1, actor: "rh", at: "t1", command: { kind: "propose", hazardId: "h1", ...base, groupIds: ["turno_a", "equipe_c"] } },
    { sequence: 2, actor: "sst_designado", at: "t2", command: { kind: "start_review", hazardId: "h1" } },
  ];

  test("replay reconstrói; buraco de sequência ou evento inválido = corrompido (nunca registro vazio)", () => {
    const r = replayHazardEvents(events, ctx);
    expect(r.ok && r.state.hazards[0]!.state).toBe("em_revisao");
    expect(replayHazardEvents([events[1]!], ctx)).toMatchObject({ ok: false, reason: "corrupted" });
    expect(replayHazardEvents([events[0]!, { ...events[1]!, actor: "rh" }], ctx)).toMatchObject({ ok: false, reason: "corrupted" });
  });

  test("gestão (RH/liderança): sem descrição, evidência, autor nem justificativa; grupo protegido vira marcador", () => {
    const r = replayHazardEvents(events, ctx);
    if (!r.ok) throw new Error();
    const v = projectHazardsForManagement(r.state, new Set(["equipe_c", "turno_b"]));
    expect(v).toEqual([
      { hazardId: "h1", label: base.label, possibleConsequence: "Fadiga; tensão", state: "em_revisao", version: 1, groups: ["turno_a"], includesProtectedGroup: true },
    ]);
    const json = JSON.stringify(v);
    for (const k of ["description", "evidenceRef", "proposedBy", "history", "rationale", "equipe_c"]) expect(json).not.toContain(k);
    expect(hazardStateCounts(r.state)).toEqual({ proposto: 0, em_revisao: 1, validado: 0, recusado: 0, arquivado: 0 });
  });
});
