// PI-14 — resolvedor de leitura publicada: núcleo puro, ciclos e falhas. Todas as leituras são FICTÍCIAS.
// Os cenários de ponta a ponta (persistência, D9, isolamento) ficam em efficacy-protocol.server.test.ts
// e na prova de integração local (scripts/ivo-local-c8-proof.ts).
import { describe, expect, test } from "bun:test";
import {
  PUBLISHED_UNAVAILABLE_MESSAGE,
  createPublishedReadingResolver,
  isCycleAfter,
  listObservationCycles,
  resolveFromView,
  resolvePublishedReading,
} from "./published-reading.server";
import type { IvoQ2View } from "./ivo-views";

const view = (o: { group?: string; mean?: number; cycleKey?: string; inst?: string; calc?: string; key?: string } = {}): IvoQ2View =>
  ({
    cycleKey: o.cycleKey ?? "2027-T1",
    wave: { id: "w1" },
    methodology: { waveInstrumentVersion: o.inst ?? "1.0.0", calculationVersion: o.calc ?? "fibt-manifest/1.0.0" },
    sectors: [
      {
        key: o.key ?? "OPERACOES",
        group: o.group ?? "available",
        publishedAt: (o.group ?? "available") === "available" ? "2027-02-01T12:00:00.000Z" : null,
        factors: (o.group ?? "available") === "available" ? [{ id: "bem_estar", name: "Bem-Estar", mean: o.mean ?? 2.5 }] : null,
      },
    ],
  }) as unknown as IvoQ2View;
const req = { cohortKey: "operacoes", cycleKey: "2027-T1", instrumentVersion: "1.0.0", calculationVersion: "fibt-manifest/1.0.0", factorId: "bem_estar" };

describe("resolveFromView", () => {
  test("setor publicado devolve o valor do fator e a referência CANÔNICA (sem valor dentro dela)", () => {
    const r = resolveFromView(view(), req);
    expect(r).toMatchObject({ state: "resolved", value: 2.5, waveId: "w1", publishedAt: "2027-02-01T12:00:00.000Z" });
    if (r.state === "resolved") {
      expect(r.ref).toEqual({ cohortKey: "OPERACOES", cycleKey: "2027-T1", instrumentVersion: "1.0.0", calculationVersion: "fibt-manifest/1.0.0", publicationState: "published" });
      expect(JSON.stringify(r.ref)).not.toContain("2.5");
    }
  });

  test("compara o recorte sem diferenciar maiúsculas; outro recorte não existe", () => {
    expect(resolveFromView(view({ key: "Operacoes" }), req).state).toBe("resolved");
    expect(resolveFromView(view({ key: "atendimento" }), req)).toMatchObject({ state: "unavailable", reason: "cohort_not_found" });
  });

  const groups: Array<[string, string]> = [
    ["suppressed", "suppressed"],
    ["pending_publication", "not_published"],
    ["collecting", "collecting"],
    ["no_data", "no_data"],
    ["unavailable", "reading_unavailable"],
  ];
  for (const [group, reason] of groups) {
    test(`grupo "${group}" ⇒ indisponível (${reason}), nunca número`, () => {
      const r = resolveFromView(view({ group }), req);
      expect(r).toMatchObject({ state: "unavailable", reason, message: PUBLISHED_UNAVAILABLE_MESSAGE[reason as keyof typeof PUBLISHED_UNAVAILABLE_MESSAGE] });
      expect("value" in r).toBe(false);
    });
  }

  test("versões e ciclo precisam conferir; publicado não basta", () => {
    expect(resolveFromView(view({ inst: "2.0.0" }), req)).toMatchObject({ reason: "instrument_version_mismatch" });
    expect(resolveFromView(view({ calc: "fibt-manifest/9" }), req)).toMatchObject({ reason: "calculation_version_mismatch" });
    expect(resolveFromView(view({ cycleKey: "2027-T2" }), req)).toMatchObject({ reason: "source_wave_mismatch" });
    expect(resolveFromView(view({ mean: Number.NaN }), req)).toMatchObject({ reason: "factor_not_in_reading" });
  });

  test("mensagens de indisponibilidade não carregam número nem contagem", () => {
    for (const message of Object.values(PUBLISHED_UNAVAILABLE_MESSAGE)) expect(message).not.toMatch(/\d/);
  });
});

describe("ciclos", () => {
  test("isCycleAfter compara ano e trimestre; chave ilegível nunca é 'posterior'", () => {
    expect(isCycleAfter("2027-T1", "2026-T4")).toBe(true);
    expect(isCycleAfter("2026-T4", "2026-T4")).toBe(false);
    expect(isCycleAfter("2026-T3", "2026-T4")).toBe(false);
    expect(isCycleAfter("abc", "2026-T4")).toBe(false);
    expect(isCycleAfter("2027-T1", "temporada")).toBe(false);
  });

  test("listObservationCycles: só ciclos posteriores ao baseline, contados e em ordem", async () => {
    const waves = async () => [
      { id: "a", createdAt: "2026-10-10T12:00:00.000Z" }, // 2026-T4 (o do baseline: fora)
      { id: "b", createdAt: "2027-05-10T12:00:00.000Z" }, // 2027-T2
      { id: "c", createdAt: "2027-01-05T12:00:00.000Z" }, // 2027-T1
      { id: "d", createdAt: "2027-02-05T12:00:00.000Z" }, // 2027-T1 (segunda onda ⇒ 2)
      { id: "e", createdAt: "2026-04-05T12:00:00.000Z" }, // 2026-T2 (anterior: fora)
    ];
    expect(await listObservationCycles("org", "2026-T4", { waves })).toEqual([
      { cycleKey: "2027-T1", waves: 2 },
      { cycleKey: "2027-T2", waves: 1 },
    ]);
  });
});

describe("resolvePublishedReading / resolvedor com memória", () => {
  const okQ2 = (v: IvoQ2View) => async () => ({ ok: true as const, state: "ready" as const, view: v });

  test("sem onda no ciclo, onda ambígua e falha de infraestrutura ⇒ indisponível com motivo (nunca exceção)", async () => {
    const one = [{ id: "w1", createdAt: "2027-01-20T12:00:00.000Z" }];
    expect(await resolvePublishedReading({ orgId: "o", ...req, cycleKey: "2027-T2" }, { waves: async () => one, q2: okQ2(view()) })).toMatchObject({ reason: "cycle_without_wave" });
    const two = [...one, { id: "w2", createdAt: "2027-02-20T12:00:00.000Z" }];
    expect(await resolvePublishedReading({ orgId: "o", ...req }, { waves: async () => two, q2: okQ2(view()) })).toMatchObject({ reason: "cycle_ambiguous" });
    expect(await resolvePublishedReading({ orgId: "o", ...req }, { waves: async () => { throw new Error("rede"); }, q2: okQ2(view()) })).toMatchObject({ reason: "backend_error" });
    expect(await resolvePublishedReading({ orgId: "o", ...req, cycleKey: "amanha" }, { waves: async () => one, q2: okQ2(view()) })).toMatchObject({ reason: "cycle_without_wave" });
  });

  test("onda fixada (baseline) que não é da organização ⇒ wave_not_found; leitura fora do ar ⇒ reading_unavailable", async () => {
    const notMine = async () => ({ ok: false as const, category: "validation" as const, error: "x" });
    const down = async () => ({ ok: false as const, category: "backend" as const, error: "x" });
    expect(await resolvePublishedReading({ orgId: "o", ...req, waveId: "alheia" }, { q2: notMine })).toMatchObject({ reason: "wave_not_found" });
    expect(await resolvePublishedReading({ orgId: "o", ...req, waveId: "w1" }, { q2: down })).toMatchObject({ reason: "reading_unavailable" });
    expect(await resolvePublishedReading({ orgId: "o", ...req, waveId: "w1" }, { q2: async () => ({ ok: true as const, state: "no_wave" as const }) })).toMatchObject({ reason: "cycle_without_wave" });
  });

  test("a memória evita reler a mesma onda na mesma requisição", async () => {
    let q2Calls = 0;
    const resolve = createPublishedReadingResolver({
      waves: async () => [{ id: "w1", createdAt: "2027-01-20T12:00:00.000Z" }],
      q2: async () => {
        q2Calls += 1;
        return { ok: true as const, state: "ready" as const, view: view() };
      },
    });
    await Promise.all([resolve({ orgId: "o", ...req }), resolve({ orgId: "o", ...req }), resolve({ orgId: "o", ...req, cohortKey: "OPERACOES" })]);
    expect(q2Calls).toBe(1);
  });
});
