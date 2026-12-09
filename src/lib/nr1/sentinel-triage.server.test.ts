import { describe, expect, test } from "bun:test";
import fixture from "@/domain/survey/copsoq-ii-br-short-2021.sentinel-cases.json";
import { SENTINEL_CONFIG_REAL_V1, type SentinelConfig, type SentinelRespondent } from "@/engine/nr1/sentinel-triage-engine";
import { runSentinelTriage } from "./sentinel-triage.server";

const synthetic = fixture.syntheticConfig as SentinelConfig;
const people = (n: number, relato = 0): SentinelRespondent[] =>
  Array.from({ length: n }, (_, i) => ({ recortes: { area: i % 2 ? "A" : "B" }, answers: { "20": i === 0 ? relato : 0 } }));

describe("E1 · ponte server-only da sentinela", () => {
  test("sem configuração explícita, usa o contrato desligado", async () => {
    const r = await runSentinelTriage({ dataOrigin: "synthetic", 
      loadRespondents: async () => people(12, 1),
      partitions: [],
      recordedConfigId: SENTINEL_CONFIG_REAL_V1.id,
      lastPublishedN: null,
    });
    expect(r).toEqual({ ok: true, publication: "publish", result: { status: "disabled", configId: SENTINEL_CONFIG_REAL_V1.id, reason: "config_disabled" } });
  });

  test("troca de versão no ciclo é recusada antes de ler respostas", async () => {
    let read = false;
    const r = await runSentinelTriage({ dataOrigin: "synthetic", 
      loadRespondents: async () => ((read = true), people(12)),
      partitions: [],
      config: synthetic,
      recordedConfigId: SENTINEL_CONFIG_REAL_V1.id,
      lastPublishedN: null,
    });
    expect(r).toEqual({ ok: false, reason: "version_mismatch" });
    expect(read).toBe(false);
  });

  test("a saída nunca carrega respostas, recortes de pessoas nem números", async () => {
    const r = await runSentinelTriage({ dataOrigin: "synthetic", 
      loadRespondents: async () => people(12, 1),
      partitions: [{ id: "area", keys: ["A", "B"] }],
      disclosurePartition: "area",
      config: synthetic,
      recordedConfigId: synthetic.id,
      lastPublishedN: null,
    });
    const text = JSON.stringify(r);
    expect(text).not.toContain("answers");
    expect(text).not.toMatch(/:\s*-?\d/); // nenhum valor numérico
    expect(r).toMatchObject({ ok: true, publication: "publish", result: { status: "computed" } });
  });

  test("revogação com tela aberta: n cai de 10 para 9 → retira, não recalcula", async () => {
    const r = await runSentinelTriage({ dataOrigin: "synthetic", 
      loadRespondents: async () => people(9, 1),
      partitions: [],
      config: synthetic,
      recordedConfigId: synthetic.id,
      lastPublishedN: 10,
    });
    expect(r).toEqual({ ok: true, publication: "withdraw", result: null });
  });

  test("falha de leitura vira estado de erro, sem detalhe", async () => {
    const r = await runSentinelTriage({ dataOrigin: "synthetic", 
      loadRespondents: async () => { throw new Error("boom: linha 7"); },
      partitions: [],
      recordedConfigId: SENTINEL_CONFIG_REAL_V1.id,
      lastPublishedN: null,
    });
    expect(r).toEqual({ ok: false, reason: "load_error" });
  });
});
