import { describe, expect, test } from "bun:test";
import { hazardCommandSchema } from "@/lib/api/hazard-register.functions";
import { authorizeQ1Access } from "./q1-access.server";
import { operateHazardRegister, readHazardRegister, type HazardClientCommand, type HazardStore } from "./hazard-register.server";
import { loadOnda1RoleView } from "./onda1-role-view.server";
import { ORG_A, ORG_B, TOKEN, depsFor, memoryStore, newWorld, type World } from "./q1-access.test-support";

const C = "2027-T1";
const proposal: HazardClientCommand = {
  kind: "propose",
  label: "Calor excessivo na doca de carga",
  description: "No verão a doca passa de 35 graus à tarde e a fila não permite pausa.",
  possibleConsequence: "Fadiga",
  groupIds: ["turno_a", "equipe_c"],
  origin: "observacao_trabalho",
  evidenceRef: "registro:doca-fev",
};

let n = 0;
const ids = () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`;

async function act(w: World, who: string, cmd: HazardClientCommand, store: HazardStore = memoryStore(w)) {
  const a = await authorizeQ1Access({ accessToken: TOKEN, cycleKey: C }, depsFor(w, who));
  if (!a.ok) return { ok: false as const, reason: a.category };
  return operateHazardRegister(a, cmd, store, ids, () => new Date("2027-02-20T10:00:00Z"));
}
async function viewOf(w: World, who: string) {
  const out = await loadOnda1RoleView({ accessToken: TOKEN, cycle: C }, depsFor(w, who));
  if (!out.ok) throw new Error(out.error);
  return out.view;
}

describe("registro de perigos · servidor + store", () => {
  test("RH propõe; SST designado revisa e valida; RH vê sem autor, descrição nem grupo protegido nomeado", async () => {
    const w = newWorld();
    const p = await act(w, "rh", proposal);
    if (!p.ok) throw new Error(p.reason);
    const id = p.state.hazards[0]!.hazardId;
    expect(await act(w, "sst", { kind: "start_review", hazardId: id })).toMatchObject({ ok: true });
    expect(await act(w, "sst", { kind: "decide", hazardId: id, decision: "validado", rationale: "Confirmado em visita à doca." })).toMatchObject({ ok: true });

    const rh = await viewOf(w, "rh");
    expect(rh.hazardsManagement).toEqual([
      { hazardId: id, label: proposal.label, possibleConsequence: "Fadiga", state: "validado", version: 1, groups: ["turno_a"], includesProtectedGroup: true },
    ]);
    const json = JSON.stringify(rh);
    for (const s of ["u-rh", "u-sst", "Confirmado", "35 graus", "registro:doca", "proposedBy"]) expect(json).not.toContain(s);

    const sst = await viewOf(w, "sst");
    const h = sst.hazardsSst![0]!;
    expect(h.proposedBy).toBe("rh");
    expect(h.history.map((x) => x.to)).toEqual(["proposto", "em_revisao", "validado"]);
    expect(JSON.stringify(sst)).not.toMatch(/u-rh|u-sst/);
  });

  test("pendências do RH contam perigos (não pessoas) e refletem a designação", async () => {
    const w = newWorld();
    await act(w, "lider", proposal);
    let rh = await viewOf(w, "rh");
    expect(rh.hrCycle!.pending.find((p) => p.id === "perigos_aguardando_revisao")!.count).toBe(1);
    expect(rh.hrCycle!.pending.some((p) => p.id === "designar_sst")).toBe(false);
    w.designations.set(`${ORG_A}|${C}`, null);
    rh = await viewOf(w, "rh");
    expect(rh.hrCycle!.pending[0]).toMatchObject({ id: "designar_sst", level: "bloqueia" });
  });

  test("recusas: trabalhador, SST não designado, RH revisando, escuta coletiva fora do SST", async () => {
    const w = newWorld();
    expect(await act(w, "colab", proposal)).toEqual({ ok: false, reason: "role_not_allowed" });
    expect(await act(w, "sst2", proposal)).toEqual({ ok: false, reason: "not_designated" });
    expect(await act(w, "rh", { ...proposal, origin: "escuta_coletiva" } as HazardClientCommand)).toEqual({ ok: false, reason: "origin_not_allowed" });
    const p = await act(w, "rh", proposal);
    if (!p.ok) throw new Error();
    const id = p.state.hazards[0]!.hazardId;
    expect(await act(w, "rh", { kind: "start_review", hazardId: id })).toEqual({ ok: false, reason: "role_not_allowed" });
    expect(await act(w, "lider", { kind: "decide", hazardId: id, decision: "validado", rationale: "Liderança tentando validar." })).toEqual({ ok: false, reason: "role_not_allowed" });
    // Nada foi gravado pelas tentativas recusadas.
    expect(w.calls).toHaveLength(1);
  });

  test("escuta coletiva pelo SST designado: gravada sem autor no registro", async () => {
    const w = newWorld();
    const r = await act(w, "sst", { ...proposal, origin: "escuta_coletiva" } as HazardClientCommand);
    if (!r.ok) throw new Error(r.reason);
    expect(r.state.hazards[0]!.proposedBy).toBe("escuta_coletiva");
    expect(r.state.hazards[0]!.history[0]!.byRole).toBe("escuta_coletiva");
  });

  test("outra empresa: perigos da Alfa não aparecem para a Beta, e vice-versa", async () => {
    const w = newWorld();
    await act(w, "rh", proposal);
    const beta = await authorizeQ1Access({ accessToken: TOKEN, cycleKey: C }, depsFor(w, "rhBeta"));
    if (!beta.ok) throw new Error();
    expect(beta.orgId).toBe(ORG_B);
    const read = await readHazardRegister(beta, memoryStore(w));
    expect(read.ok && read.state.hazards).toEqual([]);
    const v = await viewOf(w, "rhBeta");
    expect(v.hazardsManagement).toEqual([]);
  });

  test("outro ciclo: o registro é separado por ciclo", async () => {
    const w = newWorld();
    await act(w, "rh", proposal);
    w.designations.set(`${ORG_A}|2027-T2`, "u-sst");
    const out = await loadOnda1RoleView({ accessToken: TOKEN, cycle: "2027-T2" }, depsFor(w, "sst"));
    expect(out.ok && out.view.hazardsSst).toEqual([]);
  });

  test("concorrência: base desatualizada não grava (stale)", async () => {
    const w = newWorld();
    const inner = memoryStore(w);
    let first = true;
    // Entre a leitura e a escrita, outro ator grava um evento.
    const racing: HazardStore = {
      async call(i) {
        if (i.command && first) {
          first = false;
          await inner.call({ ...i, base: i.base, command: { ...i.command, hazardId: "outro" } as never });
        }
        return inner.call(i);
      },
    };
    expect(await act(w, "rh", proposal, racing)).toEqual({ ok: false, reason: "stale" });
  });

  test("leitura corrompida ou indisponível nunca vira 'nenhum perigo'", async () => {
    const w = newWorld();
    const corrupt: HazardStore = {
      async call() {
        return { status: "ready", sequence: 2, events: [{ sequence: 2, actor: "rh", at: "t", command: { kind: "start_review", hazardId: "x" } }] };
      },
    };
    const d = { ...depsFor(w, "rh"), hazardStore: corrupt };
    expect(await loadOnda1RoleView({ accessToken: TOKEN, cycle: C }, d)).toMatchObject({ ok: false, category: "corrupted" });
    const down: HazardStore = { call: async () => Promise.reject(new Error("x")) };
    expect(await loadOnda1RoleView({ accessToken: TOKEN, cycle: C }, { ...d, hazardStore: down })).toMatchObject({ ok: false, category: "backend" });
    // Trabalhador não lê o registro: falha do registro não o afeta.
    expect(await loadOnda1RoleView({ accessToken: TOKEN, cycle: C }, { ...depsFor(w, "colab"), hazardStore: down })).toMatchObject({ ok: true });
  });

  test("esquema: proposta sem id/autor/papel; textos e campos extras recusados", () => {
    expect(hazardCommandSchema.safeParse(proposal).success).toBe(true);
    for (const extra of [{ hazardId: "00000000-0000-4000-8000-000000000001" }, { proposedBy: "rh" }, { actorId: "u" }, { orgId: ORG_A }])
      expect(hazardCommandSchema.safeParse({ ...proposal, ...extra }).success).toBe(false);
    expect(hazardCommandSchema.safeParse({ kind: "decide", hazardId: "nao-uuid", decision: "validado", rationale: "Justificativa ok." }).success).toBe(false);
    expect(hazardCommandSchema.safeParse({ kind: "delete", hazardId: "00000000-0000-4000-8000-000000000001" }).success).toBe(false);
  });
});
