// Rodada de supressão: nenhuma superfície do Q1 revela quantos nem quais recortes foram suprimidos.
import { describe, expect, test } from "bun:test";
import { computeCoverage } from "@/engine/nr1/coverage-engine";
import { publishCoverage } from "@/engine/nr1/publication-projection";
import { operateHazardRegister } from "./hazard-register.server";
import { loadOnda1RoleView } from "./onda1-role-view.server";
import { authorizeQ1Access } from "./q1-access.server";
import { TOKEN, depsFor, memoryStore, newWorld, type World } from "./q1-access.test-support";

const CAUSE = /below_k|secondary|includesProtectedGroup|grupo protegido|"reason"|"protected"|withheld/;
const SUPPRESSED = /turno_b|equipe_c|Turno fictício B|Equipe fictícia C|below_k|secondary|includesProtectedGroup|grupo protegido/;

async function view(w: World, who: string, extra: { cycle?: string; scenario?: "base" | "diferenca" } = {}) {
  const out = await loadOnda1RoleView({ accessToken: TOKEN, cycle: "2027-T1", ...extra }, depsFor(w, who));
  if (!out.ok) throw new Error(out.error);
  return out.view;
}

async function proposeFor(w: World, groupIds: string[], label: string) {
  const a = await authorizeQ1Access({ accessToken: TOKEN, cycleKey: "2027-T1" }, depsFor(w, "sst"));
  if (!a.ok) throw new Error();
  const r = await operateHazardRegister(a, {
    kind: "propose",
    label,
    description: "Condição observada no posto de trabalho durante o turno.",
    possibleConsequence: "",
    groupIds,
    origin: "observacao_trabalho",
    evidenceRef: null,
  }, memoryStore(w));
  if (!r.ok) throw new Error(r.reason);
}

describe("superfícies · gestão (RH e liderança)", () => {
  test("nenhuma chave, rótulo ou motivo de recorte suprimido na resposta, mesmo com perigo só de grupo suprimido", async () => {
    const w = newWorld();
    await proposeFor(w, ["equipe_c"], "Perigo só do grupo pequeno");
    await proposeFor(w, ["turno_a", "turno_b"], "Perigo de dois turnos");
    for (const who of ["rh", "lider"]) {
      const v = await view(w, who);
      expect(JSON.stringify(v)).not.toMatch(CAUSE);
      const groups = Object.fromEntries(v.hazardsManagement!.map((h) => [h.label, h.groups]));
      // Regra N: o cadastro não é leitura; o perigo mostra os grupos declarados, sem marcar supressão.
      expect(groups).toEqual({ "Perigo só do grupo pequeno": ["equipe_c"], "Perigo de dois turnos": ["turno_a", "turno_b"] });
      expect(v.coverage!.recortes).toEqual([]);
    }
  });

  test("troca de filtro (cenário) não muda nada para a gestão", async () => {
    const w = newWorld();
    for (const who of ["rh", "lider"]) expect(await view(w, who, { scenario: "diferenca" })).toEqual(await view(w, who, { scenario: "base" }));
  });

  test("troca de ciclo: os dois ciclos publicam só recortes publicáveis, sem motivo", async () => {
    const w = newWorld();
    w.designations.set("org-alfa|2027-T2", "u-sst");
    for (const cycle of ["2027-T1", "2027-T2"]) {
      const v = await view(w, "rh", { cycle });
      expect(v.coverage!.recortes).toEqual([]);
      expect(JSON.stringify(v)).not.toMatch(CAUSE);
    }
  });
});

describe("superfícies · SST designado", () => {
  test("adesão e triagem sem chave nem motivo de recorte suprimido; inventário mantém o grupo (decisão S1)", async () => {
    const v = await view(newWorld(), "sst", { scenario: "diferenca" });
    expect(JSON.stringify(v.coverage)).not.toMatch(SUPPRESSED);
    expect(JSON.stringify(v.sentinel)).not.toMatch(/equipe_c|"protected"|below_k|secondary/);
    expect(v.inventory!.groups.map((g) => g.groupId)).toEqual(["turno_a", "turno_b", "equipe_c"]);
  });
});

describe("superfícies · zero, um ou vários recortes suprimidos", () => {
  test("a publicação não tem campo que conte ou sinalize supressão", () => {
    const none = publishCoverage(computeCoverage([{ key: "a", responses: 10, headcount: 10 }, { key: "b", responses: 9, headcount: 10 }]));
    const some = publishCoverage(computeCoverage([{ key: "a", responses: 10, headcount: 10 }, { key: "b", responses: 9, headcount: 10 }, { key: "c", responses: 2, headcount: 3 }]));
    expect(Object.keys(none).sort()).toEqual(Object.keys(some).sort());
    // Regra T: com supressão, o total também é retido. Isso sinaliza que há supressão, mas não
    // quantos nem quais recortes (a forma é a mesma com 1 ou vários suprimidos).
    expect(JSON.stringify(some)).not.toMatch(/"c"|suppress|hidden|reason|below_k|secondary/);
    expect(some.total).toEqual({ state: "indisponivel" });
  });
});

describe("guarda de regressão · filtros que isolam recortes (P-S-2)", () => {
  test("a visão publicada tem uma única partição, fixa no servidor; o cliente não escolhe filtro", async () => {
    const { ONDA1_SENTINEL_PARTITIONS } = await import("@/domain/nr1/q1-nr1-onda1.fixtures");
    const { onda1RoleViewSchema } = await import("@/lib/api/onda1-role-view.functions");
    expect(ONDA1_SENTINEL_PARTITIONS.map((p) => p.id)).toEqual(["grupo"]);
    for (const extra of [{ disclosurePartition: "turno" }, { partition: "turno" }, { filtro: "setor" }, { setor: "x" }, { turno: "noite" }])
      expect(onda1RoleViewSchema.safeParse({ accessToken: TOKEN, ...extra }).success).toBe(false);
  });
});

describe("S2 · SST designado na resposta real do servidor", () => {
  test("cadastro completo na ordem declarada e nenhuma leitura própria por grupo quando há supressão", async () => {
    for (const scenario of ["base", "diferenca"] as const) {
      const v = await view(newWorld(), "sst", { scenario });
      expect(v.groupPublication).toBe("retido");
      expect(v.inventory!.groups.map((g) => g.groupId)).toEqual(["turno_a", "turno_b", "equipe_c"]);
      expect(v.coverage!.recortes).toEqual([]);
      const r = v.sentinel!.result!;
      if (r.state !== "computed") throw new Error();
      expect(r.partitions[0]!.recortes).toEqual([]);
      const signalsByGroup = new Map<string, Set<string>>();
      for (const l of v.inventory!.draft.lines) signalsByGroup.set(l.groupId, (signalsByGroup.get(l.groupId) ?? new Set()).add(l.signal.state));
      expect([...signalsByGroup.values()].map((s) => [...s])).toEqual([["indisponivel"], ["indisponivel"], ["indisponivel"]]);
      expect(JSON.stringify(v)).not.toMatch(/"visible":(true|false)|below_k|secondary/);
    }
  });
});
