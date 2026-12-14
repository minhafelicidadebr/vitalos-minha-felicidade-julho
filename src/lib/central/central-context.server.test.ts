import { describe, expect, test } from "bun:test";
import type { GuideContextDeps } from "@/lib/guide/guide-context.server";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";
import type { GuidePerspective } from "@/domain/guide/guide-types";
import { loadCentral } from "./central-context.server";
import { buildStations, STATION_CAPABILITY } from "./central-stations";

const deps = (role: string, over: Partial<GuideContextDeps> = {}): GuideContextDeps => ({
  authorize: async () => ({ ok: true, userId: "u-ficticio", orgId: "o-ficticia", role }),
  readModules: async () => [
    { module: "Q1", enabled: true },
    { module: "Q2", enabled: false },
  ],
  review: async () => "idle",
  preparationScope: async () => "o-ficticia",
  loadLoop: async () => ({ ok: false }),
  loadFeedback: async () => ({ ok: false }),
  environment: () => "local",
  content: async () => ENTERPRISE_GUIDE,
  ...over,
});

const ROLES: [string, GuidePerspective][] = [
  ["RH_ADMIN", "rh"],
  ["LIDER_EQUIPE", "lideranca"],
  ["SST_PROFISSIONAL", "sst"],
  ["DIRETOR", "direcao"],
  ["COLABORADOR", "colaborador"],
];

describe("Central · contexto no servidor, por perfil", () => {
  for (const [role, perspective] of ROLES) {
    test(`${role}: perspectiva ${perspective} e só a voz dela em cada etapa`, async () => {
      const r = await loadCentral({ accessToken: "token-ficticio" }, deps(role));
      if (!r.ok) throw new Error("esperado ok");
      expect(r.context.perspective).toBe(perspective);
      expect(r.lenses.map((l) => l.voice)).toEqual(
        ENTERPRISE_GUIDE.lenses.map((l) => l.voices[perspective]),
      );
      const json = JSON.stringify(r);
      for (const l of ENTERPRISE_GUIDE.lenses)
        for (const [other, voice] of Object.entries(l.voices))
          if (other !== perspective && voice && voice !== l.voices[perspective])
            expect(json.includes(voice), `${l.lens}/${other}`).toBe(false);
      expect(r.demoVoices).toBeUndefined();
    });
  }

  test("só a perspectiva 'plataforma' recebe as vozes de todos os perfis (para o 'Ver como…')", async () => {
    const r = await loadCentral({ accessToken: "token-ficticio" }, deps("PLATFORM_ADMIN"));
    if (!r.ok) throw new Error("esperado ok");
    expect(r.context.perspective).toBe("plataforma");
    expect(r.demoVoices!.Q2).toEqual(ENTERPRISE_GUIDE.lenses[1]!.voices);
  });

  test("sem sessão válida: a recusa do servidor passa adiante, sem dado nem leitura de módulos", async () => {
    let modules = false;
    const r = await loadCentral(
      {},
      {
        authorize: async () => ({
          ok: false,
          category: "unauthenticated",
          error: "Sessão inválida ou expirada. Entre novamente.",
        }),
        readModules: async () => {
          modules = true;
          return [];
        },
      },
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.category).toBe("unauthenticated");
    expect("context" in r).toBe(false);
    expect(modules).toBe(false);
  });

  test("RH: devolve só o próprio contexto e o resumo editorial das etapas", async () => {
    const r = await loadCentral({ accessToken: "token-ficticio" }, deps("RH_ADMIN"));
    if (!r.ok) throw new Error("esperado ok");
    expect(r.context.activeStage).toBe("Q1");
    expect(r.context.grantedCapabilities).toEqual(["q1.preparacao"]);
    expect(r.lenses.map((l) => l.lens)).toEqual(["Q1", "Q2", "Q3", "Q4", "Q5"]);
    expect(Object.keys(r.lenses[0]!).sort()).toEqual([
      "instrument",
      "lens",
      "question",
      "title",
      "voice",
    ]);
    expect(Object.keys(r).sort()).toEqual([
      "answer",
      "context",
      "lenses",
      "lesson",
      "ok",
      "perspectives",
    ]);
    expect(Object.keys(r.answer ?? {}).sort()).toEqual([
      "check",
      "fact",
      "kind",
      "limit",
      "perspective",
      "signal",
      "stage",
    ]);
    expect(r.answer?.perspective).toBe("rh");
    expect(r.answer?.stage).toBe("Q1");
  });
});

describe("Central · estações do mapa", () => {
  const lenses = ENTERPRISE_GUIDE.lenses.map((l) => ({
    lens: l.lens,
    title: l.title,
    instrument: l.instrument,
    question: l.question,
  }));

  test("toda capacidade principal existe no registro (selo nunca cai em desconhecida por erro de digitação)", async () => {
    const { availabilityEntry } = await import("@/lib/guide/guide-entry");
    for (const c of Object.values(STATION_CAPABILITY))
      expect(availabilityEntry(c), c).toBeDefined();
  });

  test("pilha local: Q1 e Q2 disponíveis, Q3–Q5 exemplo educativo, coleta do Q1 em liberação", () => {
    const s = buildStations(lenses, "local", "Q1");
    expect(s.map((x) => x.seal)).toEqual([
      "Disponível",
      "Disponível",
      "Exemplo educativo",
      "Exemplo educativo",
      "Exemplo educativo",
    ]);
    expect(s[0]!.extra).toEqual({ label: "Coleta oficial do COPSOQ II-Br", seal: "Em liberação" });
    expect(s.filter((x) => x.extra).length).toBe(1);
    expect(s.map((x) => x.active)).toEqual([true, false, false, false, false]);
  });

  test("produção: Q1 e Q2 em liberação, nada disponível", () => {
    const s = buildStations(lenses, "producao", null);
    expect(s.map((x) => x.seal)).toEqual([
      "Em liberação",
      "Em liberação",
      "Exemplo educativo",
      "Exemplo educativo",
      "Exemplo educativo",
    ]);
    expect(s.some((x) => x.active)).toBe(false);
  });
});

test("tutoria usa somente a edição fixada e a etapa da sessão", async () => {
  const read = async (content = ENTERPRISE_GUIDE) => {
    const result = await loadCentral(
      { accessToken: "synthetic" },
      deps("RH_ADMIN", { content: async () => content }),
    );
    if (!result.ok) throw Error("sessão indisponível");
    return result.lesson;
  };
  expect((await read())?.check.id).toBe("revisao-abre-coleta");
  expect(await read({ ...ENTERPRISE_GUIDE, version: "outra" })).toBeNull();
  expect(await read({ ...ENTERPRISE_GUIDE, checks: [] })).toBeNull();
});
