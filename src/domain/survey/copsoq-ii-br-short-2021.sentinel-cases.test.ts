import { describe, expect, test } from "bun:test";
import fixture from "./copsoq-ii-br-short-2021.sentinel-cases.json";
import {
  SENTINEL_CONFIG_REAL_V1,
  SENTINEL_CONFIG_SYNTHETIC_V1,
  computeSentinelTriage,
  sentinelPublicationDecision,
  type SentinelConfig,
  type SentinelPartition,
  type SentinelRespondent,
  type SentinelResult,
} from "@/engine/nr1/sentinel-triage-engine";

type Group = { count: number; recortes: Record<string, string>; answers: Record<string, number | null> };
const config = fixture.syntheticConfig as SentinelConfig;

function expand(groups: Group[]): SentinelRespondent[] {
  return groups.flatMap((g) => Array.from({ length: g.count }, () => ({ recortes: { ...g.recortes }, answers: { ...g.answers } })));
}

function flatten(r: SentinelResult) {
  if (r.status !== "computed") return r.status;
  const recortes: Record<string, string> = {};
  for (const p of r.partitions) for (const x of p.recortes) recortes[`${p.partitionId}:${x.key}`] = x.disclosure.state;
  return { total: r.total.state, recortes };
}

function hasNumber(v: unknown): boolean {
  if (typeof v === "number") return true;
  if (Array.isArray(v)) return v.some(hasNumber);
  if (v && typeof v === "object") return Object.values(v).some(hasNumber);
  return false;
}

describe("E1 · sentinela — casos sintéticos versionados", () => {
  for (const c of fixture.cases)
    test(c.id, () => {
      const result = computeSentinelTriage({ dataOrigin: "synthetic", 
        config,
        respondents: expand(c.groups as Group[]),
        partitions: c.partitions as SentinelPartition[],
        disclosurePartition: (c as { disclosurePartition?: string }).disclosurePartition,
      });
      expect(flatten(result)).toEqual(c.expected as never);
      expect(hasNumber(result)).toBe(false); // nenhuma contagem, percentual ou escore
    });
});

describe("E1 · sentinela — gatilho sintético aprovado (qualquer sim), real desligado", () => {
  test("o caso sintético versionado usa exatamente o contrato sintético do motor", () => {
    expect(config).toEqual(SENTINEL_CONFIG_SYNTHETIC_V1);
    expect(SENTINEL_CONFIG_SYNTHETIC_V1.rules.map((r) => [r.itemId, r.trigger])).toEqual([
      ["20", "sim"], ["21", "sim"], ["22", "sim"], ["23", "sim"],
    ]);
  });
  test("sem regra de frequência: a regra só conhece 'sim' ou inativa", () => {
    for (const c of [SENTINEL_CONFIG_SYNTHETIC_V1, SENTINEL_CONFIG_REAL_V1])
      for (const r of c.rules) expect(Object.keys(r).sort()).toEqual(["category", "itemId", "trigger"]);
  });
  test("contrato sintético recusa dados reais", () => {
    const r = computeSentinelTriage({ dataOrigin: "real", config: SENTINEL_CONFIG_SYNTHETIC_V1, respondents: expand([{ count: 6, recortes: {}, answers: { "20": 1 } }]), partitions: [] });
    expect(r).toEqual({ status: "disabled", configId: SENTINEL_CONFIG_SYNTHETIC_V1.id, reason: "synthetic_only" });
  });
});

describe("E1 · sentinela — contrato real desligado", () => {
  const respondents = expand([{ count: 6, recortes: {}, answers: { "20": 1 } }]);
  test("contrato padrão vem desligado e não calcula nada", () => {
    expect(SENTINEL_CONFIG_REAL_V1.enabled).toBe(false);
    expect(SENTINEL_CONFIG_REAL_V1.calibration).toBe("pendente");
    expect(SENTINEL_CONFIG_REAL_V1.rules.every((r) => r.trigger === null)).toBe(true);
    expect(computeSentinelTriage({ dataOrigin: "synthetic",  config: SENTINEL_CONFIG_REAL_V1, respondents, partitions: [] })).toEqual({
      status: "disabled",
      configId: SENTINEL_CONFIG_REAL_V1.id,
      reason: "config_disabled",
    });
  });
  test("ligar sem calibrar continua recusado", () => {
    const r = computeSentinelTriage({ dataOrigin: "synthetic",  config: { ...SENTINEL_CONFIG_REAL_V1, enabled: true }, respondents, partitions: [] });
    expect(r).toMatchObject({ status: "disabled", reason: "calibration_pending" });
  });
  test("calibração declarada sem limiar em nenhum item não roda", () => {
    const r = computeSentinelTriage({ dataOrigin: "synthetic",  config: { ...SENTINEL_CONFIG_REAL_V1, enabled: true, calibration: "sintetica" }, respondents, partitions: [] });
    expect(r).toMatchObject({ status: "disabled", reason: "no_active_rule" });
  });
  test("k configurado abaixo de 5 é elevado a 5", () => {
    const r = computeSentinelTriage({ dataOrigin: "synthetic",  config: { ...config, k: 2 }, respondents: respondents.slice(0, 4), partitions: [] });
    expect(flatten(r)).toEqual({ total: "protected", recortes: {} });
  });
});

// ─── Supressão por diferença: mundos que só diferem DENTRO de recortes protegidos ────────
// precisam produzir publicações idênticas. É a definição operacional de "não divulgar nem
// por inferência" (totais × recortes, recortes complementares).

function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

describe("E1 · sentinela — indistinguibilidade de recortes protegidos", () => {
  test("300 populações aleatórias: mudar o relato de quem está em recorte protegido não muda nada publicado", () => {
    const rand = rng(20261209);
    let checked = 0;
    for (let iter = 0; iter < 300; iter++) {
      const keys = ["A", "B", "C", "D"];
      const shifts = ["manha", "noite"];
      const respondents: SentinelRespondent[] = [];
      const sizes = keys.map(() => Math.floor(rand() * 9)); // 0..8 por área
      keys.forEach((k, i) => {
        for (let j = 0; j < sizes[i]!; j++)
          respondents.push({
            recortes: { area: k, turno: shifts[Math.floor(rand() * 2)]! },
            answers: { "20": rand() < 0.1 ? 1 : 0, "21": rand() < 0.05 ? 1 : null },
          });
      });
      const partitions = [{ id: "area", keys }, { id: "turno", keys: shifts }];
      const base = computeSentinelTriage({ dataOrigin: "synthetic",  config, respondents, partitions, disclosurePartition: "area" });
      keys.forEach((k, i) => {
        if (sizes[i]! === 0 || sizes[i]! >= 5) return;
        // Mundo alternativo 1: ninguém do recorte protegido relata. Mundo 2: todos relatam.
        for (const value of [0, 1]) {
          const alt = respondents.map((r) =>
            r.recortes.area === k ? { ...r, answers: { "20": value, "21": null } } : r,
          );
          const other = computeSentinelTriage({ dataOrigin: "synthetic",  config, respondents: alt, partitions, disclosurePartition: "area" });
          expect(other).toEqual(base);
          checked++;
        }
      });
    }
    expect(checked).toBeGreaterThan(100);
  });

  test("total × recorte: o total nunca difere entre 'relato no recorte protegido' e 'nenhum relato'", () => {
    const mk = (relato: boolean) =>
      computeSentinelTriage({ dataOrigin: "synthetic", 
        config,
        partitions: [{ id: "area", keys: ["A", "B"] }],
        disclosurePartition: "area",
        respondents: expand([
          { count: 7, recortes: { area: "A" }, answers: { "20": 0 } },
          { count: 4, recortes: { area: "B" }, answers: { "20": relato ? 1 : 0 } },
        ]),
      });
    expect(mk(true)).toEqual(mk(false));
  });
});

describe("E1 · sentinela — ciclos consecutivos e revogação (republicação)", () => {
  test("primeira publicação só com n ≥ 5", () => {
    expect(sentinelPublicationDecision(null, 4)).toBe("hold");
    expect(sentinelPublicationDecision(null, 5)).toBe("publish");
  });
  test("crescimento menor que k mantém a publicação anterior; ≥ k republica", () => {
    expect(sentinelPublicationDecision(5, 9)).toBe("keep");
    expect(sentinelPublicationDecision(5, 10)).toBe("publish");
  });
  test("revogação com tela aberta: queda pequena retira a publicação, nunca republica com delta 1", () => {
    expect(sentinelPublicationDecision(10, 9)).toBe("withdraw");
    expect(sentinelPublicationDecision(5, 4)).toBe("withdraw");
    expect(sentinelPublicationDecision(15, 10)).toBe("publish");
  });
  test("recorte que some entre ciclos: no ciclo seguinte fica protegido e o total não o denuncia", () => {
    const partitions = [{ id: "area", keys: ["A", "B"] }];
    const c1 = computeSentinelTriage({ dataOrigin: "synthetic", 
      config, partitions, disclosurePartition: "area",
      respondents: expand([
        { count: 6, recortes: { area: "A" }, answers: { "20": 0 } },
        { count: 6, recortes: { area: "B" }, answers: { "20": 0 } },
      ]),
    });
    const c2 = (relato: number) => computeSentinelTriage({ dataOrigin: "synthetic", 
      config, partitions, disclosurePartition: "area",
      respondents: expand([
        { count: 6, recortes: { area: "A" }, answers: { "20": 0 } },
        { count: 3, recortes: { area: "B" }, answers: { "20": relato } },
      ]),
    });
    expect(flatten(c1)).toEqual({ total: "no_triage_signal", recortes: { "area:A": "no_triage_signal", "area:B": "no_triage_signal" } });
    expect(c2(1)).toEqual(c2(0));
    expect(flatten(c2(1))).toEqual({ total: "withheld", recortes: { "area:A": "no_triage_signal", "area:B": "protected" } });
  });
});
