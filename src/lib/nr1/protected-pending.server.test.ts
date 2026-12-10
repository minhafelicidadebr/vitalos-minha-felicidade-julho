// Rodada N · pendência protegida do SST designado: quem OPERA e quem VÊ, provados separadamente.
import { describe, expect, test } from "bun:test";
import { forwardPending, openPending } from "@/engine/nr1/protected-pending-engine";
import { loadOnda1RoleView } from "./onda1-role-view.server";
import { newPendingStore, operateProtectedPending, type PendingStore } from "./protected-pending.server";
import { authorizeQ1Access } from "./q1-access.server";
import { TOKEN, depsFor, newWorld, type World } from "./q1-access.test-support";

async function forward(w: World, who: string, store: PendingStore, cycle = "2027-T1", destination = "escuta_coletiva") {
  const access = await authorizeQ1Access({ accessToken: TOKEN, cycleKey: cycle }, depsFor(w, who));
  if (!access.ok) return { ok: false as const, reason: access.category };
  return operateProtectedPending(access, destination, store);
}
async function viewOf(w: World, who: string, store: PendingStore, cycle = "2027-T1", scenario: "base" | "diferenca" | "completo" | "varios" = "base") {
  const out = await loadOnda1RoleView({ accessToken: TOKEN, cycle, scenario }, { ...depsFor(w, who), pendingStore: store });
  return out.ok ? out.view : null;
}

describe("pendência protegida · motor", () => {
  test("só o SST designado encaminha; fluxo real recusado; destino fora da lista recusado; uma vez só", () => {
    const p = openPending("2027-T1");
    expect(forwardPending(p, { actor: "outro", destination: "escuta_coletiva", dataOrigin: "synthetic" })).toEqual({ ok: false, reason: "role_not_allowed" });
    expect(forwardPending(p, { actor: "sst_designado", destination: "escuta_coletiva", dataOrigin: "real" })).toEqual({ ok: false, reason: "fluxo_real_desativado" });
    expect(forwardPending(p, { actor: "sst_designado", destination: "rh", dataOrigin: "synthetic" })).toEqual({ ok: false, reason: "invalid_destination" });
    const ok = forwardPending(p, { actor: "sst_designado", destination: "escuta_coletiva", dataOrigin: "synthetic" });
    if (!ok.ok) throw new Error();
    expect(forwardPending(ok.next, { actor: "sst_designado", destination: "escuta_coletiva", dataOrigin: "synthetic" })).toEqual({ ok: false, reason: "already_forwarded" });
    expect(Object.keys(ok.next).sort()).toEqual(["destination", "kind", "pendingId", "status"]);
  });
});

describe("pendência protegida · quem OPERA", () => {
  test("SST designado do ciclo encaminha", async () => {
    const store = newPendingStore();
    expect(await forward(newWorld(), "sst", store)).toEqual({ ok: true });
  });

  test("papel incorreto: RH, liderança, trabalhador e CIPA não operam", async () => {
    const store = newPendingStore();
    const w = newWorld();
    for (const who of ["rh", "lider", "colab"]) expect(await forward(w, who, store)).toEqual({ ok: false, reason: "role_not_allowed" });
    expect((await forward(w, "cipa", store)).ok).toBe(false);
    expect((await viewOf(w, "sst", store))!.protectedPending!.status).toBe("aberta");
  });

  test("SST sem designação no ciclo não opera", async () => {
    expect(await forward(newWorld(), "sst2", newPendingStore())).toEqual({ ok: false, reason: "not_designated" });
  });

  test("outro ciclo: designação de T1 não vale em T2; pendências de ciclos diferentes são separadas", async () => {
    const w = newWorld();
    const store = newPendingStore();
    expect(await forward(w, "sst", store, "2027-T2")).toEqual({ ok: false, reason: "not_designated" });
    w.designations.set("org-alfa|2027-T2", "u-sst");
    expect(await forward(w, "sst", store, "2027-T2")).toEqual({ ok: true });
    expect((await viewOf(w, "sst", store, "2027-T1"))!.protectedPending!.status).toBe("aberta");
    expect((await viewOf(w, "sst", store, "2027-T2"))!.protectedPending!.status).toBe("encaminhada");
  });

  test("outra organização: o SST designado de B não altera a pendência de A", async () => {
    const w = newWorld();
    w.designations.set("org-beta|2027-T1", "u-sst-b");
    const store = newPendingStore();
    expect(await forward(w, "sstBeta", store)).toEqual({ ok: true });
    expect((await viewOf(w, "sst", store))!.protectedPending!.status).toBe("aberta");
  });
});

describe("pendência protegida · quem VÊ", () => {
  test("só o SST designado recebe a pendência; demais papéis não recebem a chave", async () => {
    const w = newWorld();
    const store = newPendingStore();
    expect((await viewOf(w, "sst", store))!.protectedPending).toEqual(openPending("2027-T1"));
    for (const who of ["rh", "lider", "colab"]) expect(await viewOf(w, who, store)).not.toHaveProperty("protectedPending");
    expect(await viewOf(w, "sst2", store)).toBeNull();
    expect(await viewOf(w, "cipa", store)).toBeNull();
  });

  test("a pendência é a mesma com ou sem relato e com 0, 1 ou vários recortes suprimidos", async () => {
    const w = newWorld();
    const store = newPendingStore();
    const outs = await Promise.all((["base", "diferenca", "completo", "varios"] as const).map(async (s) => JSON.stringify((await viewOf(w, "sst", store, "2027-T1", s))!.protectedPending)));
    expect(new Set(outs).size).toBe(1);
    expect(outs[0]).not.toMatch(/turno|equipe|grupo|relato|count/);
  });
});
