import { describe, expect, test } from "bun:test";
import {
  EMPTY_PROGRESS,
  completeActivity,
  nextAction,
  parseProgress,
  progressKey,
  recommendByTheme,
  recommendFromSignal,
  updateActivity,
  type AuthorizedSignal,
} from "./study-progress";

const IDS = ["a", "b"] as const;
const NOW = new Date("2026-12-01T12:00:00Z");
const items = [
  { id: "a", title: "A", theme: "foco", competency: "ca", audience: ["colaborador", "rh"] },
  {
    id: "b",
    title: "B",
    theme: "plano",
    competency: "cb",
    audience: ["colaborador", "lideranca", "rh"],
  },
];

describe("parseProgress", () => {
  test("vazio, inválido, versão antiga e ids desconhecidos", () => {
    expect(parseProgress(null, IDS).notice).toBe("empty");
    expect(parseProgress("{x", IDS).notice).toBe("invalid");
    expect(parseProgress(JSON.stringify({ v: 0, activities: {} }), IDS).notice).toBe("legacy");
    const doc = updateActivity(EMPTY_PROGRESS, "a", { step: 2 }, NOW);
    const raw = JSON.stringify({
      ...doc,
      activities: { ...doc.activities, zzz: doc.activities.a },
    });
    const r = parseProgress(raw, IDS);
    expect(r.notice).toBe("ok");
    expect(Object.keys(r.doc.activities)).toEqual(["a"]);
    expect(
      parseProgress(JSON.stringify({ v: 1, activities: { a: { step: "x" } } }), IDS).notice,
    ).toBe("invalid");
  });
  test("chave separa escopos e higieniza", () => {
    expect(progressKey("org:1:rh")).not.toBe(progressKey("org:1:lideranca"));
    expect(progressKey("a b/c")).toBe("vitalos:academia:ciencia:v1:a_b_c");
  });
});

describe("nextAction", () => {
  test("ordem: revisão vencida → iniciada → revisitar → sugestão", () => {
    expect(nextAction(EMPTY_PROGRESS, IDS, NOW, "b")).toMatchObject({
      kind: "suggestion",
      activityId: "b",
    });
    let doc = updateActivity(EMPTY_PROGRESS, "b", { step: 3 }, NOW);
    expect(nextAction(doc, IDS, NOW, null)).toMatchObject({
      kind: "in_progress",
      activityId: "b",
      step: 3,
    });
    doc = completeActivity(doc, "a", new Date("2026-11-29T12:00:00Z"));
    expect(nextAction(doc, IDS, NOW, null)).toMatchObject({ kind: "review_due", activityId: "a" });
    doc = updateActivity(doc, "a", { transferOk: false }, NOW);
    expect(nextAction(doc, IDS, NOW, null)?.kind).toBe("in_progress");
    doc = completeActivity(doc, "b", NOW);
    expect(nextAction(doc, IDS, NOW, null)).toMatchObject({ kind: "revisit", activityId: "a" });
    expect(nextAction(doc, IDS, NOW, null)?.scheduledReviewAt).toBe("2026-12-02T12:00:00.000Z");
  });
  test("tudo concluído e revisado: nada pendente", () => {
    let doc = completeActivity(EMPTY_PROGRESS, "a", NOW);
    doc = completeActivity(doc, "b", NOW);
    doc = updateActivity(doc, "a", { transferOk: true }, NOW);
    doc = updateActivity(doc, "b", { transferOk: true }, NOW);
    expect(nextAction(doc, IDS, NOW, null)).toBeNull();
  });
});

describe("recomendação", () => {
  test("tema escolhido explica; sem tema cai em sugestão editorial; papel filtra", () => {
    const r = recommendByTheme(items, { id: "plano", label: "Plano", rationale: "Ajuda." }, "rh");
    expect(r).toMatchObject({ itemId: "b", basis: "tema_escolhido" });
    expect(r!.reasons[0]).toContain("Você escolheu “Plano”");
    expect(recommendByTheme(items, null, "rh")).toMatchObject({
      itemId: "a",
      basis: "sugestao_editorial",
    });
    expect(
      recommendByTheme(items, { id: "foco", label: "Foco", rationale: "" }, "lideranca"),
    ).toMatchObject({
      itemId: "b",
      basis: "sugestao_editorial",
    });
    expect(recommendByTheme(items, null, "sst")).toBeNull();
  });
  test("sinal: só usa quando publicável, verificável e elegível; senão fallback identificado", () => {
    const signal: AuthorizedSignal = {
      origin: "recorte Q1 publicado",
      synthetic: true,
      publishable: true,
      eligibleRoles: ["rh"],
      theme: "plano",
      verifiableLink: "Q1→tema plano",
    };
    const ok = recommendFromSignal(items, signal, "rh", "em 1 dia");
    expect(ok).toMatchObject({ itemId: "b", basis: "sinal_autorizado" });
    expect(ok!.chain!.origin).toContain("sintético");
    expect(ok!.note).toContain("não prevê efeito");
    for (const bad of [
      null,
      { ...signal, publishable: false },
      { ...signal, verifiableLink: null },
      { ...signal, eligibleRoles: ["lideranca"] },
    ]) {
      const r = recommendFromSignal(items, bad, "rh", "x");
      expect(r!.basis).toBe("sugestao_editorial");
      expect(r!.chain).toBeNull();
      expect(r!.note).toContain("sugestão editorial");
    }
  });
});
