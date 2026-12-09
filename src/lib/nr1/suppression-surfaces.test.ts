// Rodada de supressão: nenhuma superfície do Q1 revela quantos nem quais recortes foram suprimidos.
import { describe, expect, test } from "bun:test";
import { computeCoverage } from "@/engine/nr1/coverage-engine";
import { publishCoverage } from "@/engine/nr1/publication-projection";
import { operateHazardRegister } from "./hazard-register.server";
import { loadOnda1RoleView } from "./onda1-role-view.server";
import { authorizeQ1Access } from "./q1-access.server";
import { TOKEN, depsFor, memoryStore, newWorld, type World } from "./q1-access.test-support";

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
      expect(JSON.stringify(v)).not.toMatch(SUPPRESSED);
      const groups = Object.fromEntries(v.hazardsManagement!.map((h) => [h.label, h.groups]));
      expect(groups).toEqual({ "Perigo só do grupo pequeno": [], "Perigo de dois turnos": ["turno_a"] });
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
      expect(v.coverage!.recortes.map((r) => r.key)).toEqual(["turno_a"]);
      expect(JSON.stringify(v)).not.toMatch(SUPPRESSED);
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
    expect(JSON.stringify(some)).not.toMatch(/"c"|protected|suppress|hidden/);
  });
});
