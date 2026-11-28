// 2.1 · supressão k ≥ 5 na projeção que a tela Q2 consome (projectIvoQ2View).
// Prova: grupo suprimido não leva média, escore, data de publicação nem contagem; a visão não tem
// total/participação agregada da onda; e as saídas serializadas (o que sairia por cópia/exportação)
// não contêm nenhum número de um grupo protegido. Não há endpoint de exportação do Q2 no código
// (varredura em 28/11/2026); se um for criado, deve consumir esta mesma projeção.
import { describe, expect, test } from "bun:test";
import type { ManagerAnalytics } from "@/lib/fibt/fibt-manager-control-center";
import type { FibtManagerSnapshot } from "@/lib/fibt/fibt-manager-control-center.server";
import { projectIvoQ2View } from "./ivo-q2-reading.server";

const available: ManagerAnalytics = {
  state: "available",
  countLabel: "7",
  n: 7,
  publishedAt: "2026-06-20T12:00:00.000Z",
  finalUpdateWithheld: false,
  result: {
    escoreBruto: 8.4,
    factors: [
      { id: "padrao_de_vida", name: "Padrao de Vida", mean: 2.6, domains: [] },
      { id: "bem_estar", name: "Bem-Estar", mean: 3.1, domains: [] },
      { id: "satisfacao_empresa", name: "Satisfacao com a Empresa", mean: 2.7, domains: [] },
    ],
    domains: [],
  },
};

const protectedStates: ManagerAnalytics[] = [
  { state: "insufficient_participants", countLabel: "<5", kMin: 5, message: "abaixo do limiar" },
  { state: "awaiting_batched_release", countLabel: "protegida", kMin: 5, message: "lote" },
  { state: "complementary_suppression", countLabel: "protegida", kMin: 5, message: "complementar" },
  { state: "awaiting_item_coverage", countLabel: "protegida", kMin: 5, message: "cobertura" },
  { state: "withheld_on_close", countLabel: "protegida", kMin: 5, message: "retida" },
];

function sector(key: string, analytics: ManagerAnalytics) {
  return {
    id: `cohort-${key}`,
    key,
    label: `Setor ${key}`,
    operationalState: "collecting" as const,
    participationState: analytics.state,
    participationLabel: analytics.countLabel,
    readingPublished: analytics.state === "available",
    analytics,
    links: [],
  };
}

function snapshot(sectors: ReturnType<typeof sector>[]): FibtManagerSnapshot {
  return {
    campaign: {
      waveId: "wave-demo",
      organizationName: "Organização Fictícia",
      label: "Onda sintética",
      instrument: "FIB_T",
      instrumentVersion: "1.0.0",
      status: "collecting",
      sealOutcome: null,
      createdAt: "2026-04-01T00:00:00.000Z",
      closesAt: null,
      environment: "application",
      hmlAttested: false,
    },
    participation: { countLabel: "protegida", publishedCohorts: 1, totalCohorts: sectors.length },
    waveAnalytics: { state: "wave_reading_unavailable", countLabel: "protegida", message: "por setor" },
    sectors,
    factorComparison: [],
    readiness: { state: "ready", operational: true, blockers: [], nextAction: "" },
    telemetry: [],
    privacy: { kMin: 5, individualResponsesExposed: false, rawTokensExposed: false },
  };
}

const NOW = new Date("2026-06-30T00:00:00.000Z");
const FORBIDDEN_KEYS = new Set(["n", "participation", "responseCount", "respondents", "total", "totalResponses", "waveAnalytics"]);

function keysOf(value: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((v) => keysOf(v, out));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) {
      out.add(k);
      keysOf(v, out);
    }
  return out;
}

describe("projectIvoQ2View · supressão k ≥ 5", () => {
  test.each(protectedStates.map((a) => [a.state, a] as const))(
    "grupo em '%s' não leva média, escore, publicação nem número de respondentes",
    (_state, analytics) => {
      const view = projectIvoQ2View(snapshot([sector("A", analytics)]), "org-demo", NOW);
      const s = view.sectors[0]!;
      expect(["suppressed", "pending_publication"]).toContain(s.group);
      expect(s.factors).toBeNull();
      expect(s.rawScore).toBeNull();
      expect(s.publishedAt).toBeNull();
      expect(["<5", "protegida"]).toContain(s.countLabel);
      expect(/\d/.test(s.countLabel.replace("<5", ""))).toBe(false);
    },
  );

  test("grupo suprimido ao lado de um publicado: o publicado aparece, o suprimido não vaza nada", () => {
    const view = projectIvoQ2View(snapshot([sector("A", available), sector("B", protectedStates[2]!)]), "org-demo", NOW);
    expect(view.overall).toBe("available");
    const [a, b] = view.sectors;
    expect(a!.factors).not.toBeNull();
    expect(b!.factors).toBeNull();
    expect(b!.rawScore).toBeNull();
    expect(b!.countLabel).toBe("protegida");
  });

  test("a visão não tem total, participação nem leitura da onda inteira", () => {
    const view = projectIvoQ2View(snapshot([sector("A", available), sector("B", protectedStates[0]!)]), "org-demo", NOW);
    const forbidden = [...keysOf(view)].filter((k) => FORBIDDEN_KEYS.has(k));
    expect(forbidden).toEqual([]);
    expect(view.privacy.waveLevelReading).toBe("unavailable");
    expect(view.privacy.individualResponsesExposed).toBe(false);
  });

  test("serialização (cópia/exportação) só com grupos protegidos não contém número de resultado", () => {
    const view = projectIvoQ2View(
      snapshot(protectedStates.map((a, i) => sector(String(i), a))),
      "org-demo",
      NOW,
    );
    const text = JSON.stringify(view);
    for (const leak of ["8.4", "2.6", "3.1", "2.7", "2026-06-20"]) expect(text.includes(`"${leak}"`) || text.includes(`:${leak}`)).toBe(false);
    expect(view.overall).toBe("protected");
    expect(view.sectors.every((s) => s.factors === null && s.rawScore === null)).toBe(true);
  });

  test("leitura normalizada (reading) segue a mesma regra: coorte protegida sem constructos", () => {
    const view = projectIvoQ2View(snapshot([sector("A", available), sector("B", protectedStates[1]!)]), "org-demo", NOW);
    const protectedCohort = view.reading.cohorts[1]!;
    expect(protectedCohort.publication).not.toBe("published");
    expect(protectedCohort.constructs ?? []).toEqual([]);
  });
});
