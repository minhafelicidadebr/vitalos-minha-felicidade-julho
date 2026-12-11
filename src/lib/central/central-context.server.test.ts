import { describe, expect, test } from "bun:test";
import type { GuideContextDeps } from "@/lib/guide/guide-context.server";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";
import { CENTRAL_DENIED_MESSAGE, isCentralRole } from "./central-access";
import { loadCentral } from "./central-context.server";
import { buildStations, STATION_CAPABILITY } from "./central-stations";

const deps = (role: string, calls: string[] = [], over: Partial<GuideContextDeps> = {}): GuideContextDeps => ({
  authorize: async () => {
    calls.push("authorize");
    return { ok: true, userId: "u-ficticio", orgId: "o-ficticia", role };
  },
  readModules: async () => {
    calls.push("modules");
    return [{ module: "Q1", enabled: true }, { module: "Q2", enabled: false }];
  },
  loadLoop: async () => {
    calls.push("loop");
    return { ok: false };
  },
  loadFeedback: async () => {
    calls.push("feedback");
    return { ok: false };
  },
  environment: () => "local",
  content: async () => ENTERPRISE_GUIDE,
  ...over,
});

describe("Central · acesso por papel", () => {
  test("RH_ADMIN, DGP_RH e CHRO entram; os demais papéis e a ausência de papel não", () => {
    for (const r of ["RH_ADMIN", "DGP_RH", "CHRO"]) expect(isCentralRole(r), r).toBe(true);
    for (const r of ["LIDER_EQUIPE", "SST_PROFISSIONAL", "DIRETOR", "COLABORADOR", "C_LEVEL", "PLATFORM_ADMIN", "", null, undefined])
      expect(isCentralRole(r as string | null | undefined), String(r)).toBe(false);
  });
});

describe("Central · contexto no servidor", () => {
  test("papel fora do RH é recusado ANTES de ler módulos, tarefas ou devolutiva", async () => {
    const calls: string[] = [];
    const r = await loadCentral({ accessToken: "token-ficticio" }, deps("LIDER_EQUIPE", calls));
    expect(r).toEqual({ ok: false, category: "forbidden", error: CENTRAL_DENIED_MESSAGE });
    expect(calls).toEqual(["authorize"]);
  });

  test("sem sessão válida: a recusa do servidor passa adiante, sem dado", async () => {
    const r = await loadCentral({}, { authorize: async () => ({ ok: false, category: "unauthenticated", error: "Sessão inválida ou expirada. Entre novamente." }) });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.category).toBe("unauthenticated");
    expect("context" in r).toBe(false);
  });

  test("RH: autoriza uma vez e devolve só o próprio contexto e o resumo editorial das etapas", async () => {
    const calls: string[] = [];
    const r = await loadCentral({ accessToken: "token-ficticio" }, deps("RH_ADMIN", calls));
    if (!r.ok) throw new Error("esperado ok");
    expect(calls.filter((c) => c === "authorize").length).toBe(1);
    expect(r.context.perspective).toBe("rh");
    expect(r.context.activeStage).toBe("Q1");
    expect(r.context.grantedCapabilities).toEqual(["q1.preparacao"]);
    expect(r.lenses.map((l) => l.lens)).toEqual(["Q1", "Q2", "Q3", "Q4", "Q5"]);
    expect(Object.keys(r.lenses[0]!).sort()).toEqual(["instrument", "lens", "question", "title"]);
    expect(r.lenses[0]!.question).toBe(ENTERPRISE_GUIDE.lenses[0]!.question);
    expect(Object.keys(r).sort()).toEqual(["context", "lenses", "ok", "perspectives"]);
  });
});

describe("Central · estações do mapa", () => {
  const lenses = ENTERPRISE_GUIDE.lenses.map((l) => ({ lens: l.lens, title: l.title, instrument: l.instrument, question: l.question }));

  test("toda capacidade principal existe no registro (selo nunca cai em desconhecida por erro de digitação)", async () => {
    const { availabilityEntry } = await import("@/lib/guide/guide-entry");
    for (const c of Object.values(STATION_CAPABILITY)) expect(availabilityEntry(c), c).toBeDefined();
  });

  test("pilha local: Q1 e Q2 disponíveis, Q3–Q5 exemplo educativo, coleta do Q1 em liberação", () => {
    const s = buildStations(lenses, "local", "Q1");
    expect(s.map((x) => x.seal)).toEqual(["Disponível", "Disponível", "Exemplo educativo", "Exemplo educativo", "Exemplo educativo"]);
    expect(s[0]!.extra).toEqual({ label: "Coleta oficial do COPSOQ II-Br", seal: "Em liberação" });
    expect(s.filter((x) => x.extra).length).toBe(1);
    expect(s.map((x) => x.active)).toEqual([true, false, false, false, false]);
  });

  test("produção: Q1 e Q2 em liberação, nada disponível", () => {
    const s = buildStations(lenses, "producao", null);
    expect(s.map((x) => x.seal)).toEqual(["Em liberação", "Em liberação", "Exemplo educativo", "Exemplo educativo", "Exemplo educativo"]);
    expect(s.some((x) => x.active)).toBe(false);
  });
});
