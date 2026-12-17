import { describe, expect, test } from "bun:test";
import {
  METE_ORDER,
  buildMeteMap,
  cycleProgressFromPlans,
  meteRoleFor,
  type CycleProgress,
  type MeteRole,
} from "./mete-map";

const ROLES: MeteRole[] = ["rh", "lideranca", "sst", "colaborador"];
const PROGRESS: CycleProgress[] = ["unknown", "none", "open", "done"];

describe("mapa Mensurar · Educar · Transformar · Evoluir", () => {
  test("sempre quatro passos, na ordem do ciclo, com rótulos em português", () => {
    for (const role of ROLES)
      for (const p of PROGRESS) {
        const m = buildMeteMap(role, p);
        expect(m.steps.map((s) => s.id)).toEqual([...METE_ORDER]);
        expect(m.steps.map((s) => s.label)).toEqual([
          "Mensurar",
          "Educar",
          "Transformar",
          "Evoluir",
        ]);
      }
  });

  test("RH: mensurar sem plano, transformar com ação em aberto, evoluir quando tudo concluído", () => {
    expect(buildMeteMap("rh", "none")).toMatchObject({
      current: "mensurar",
      next: { to: "/ivo-integral/q2", step: "mensurar" },
    });
    expect(buildMeteMap("rh", "open")).toMatchObject({
      current: "transformar",
      next: { to: "/ivo-integral/acoes" },
    });
    expect(buildMeteMap("rh", "done")).toMatchObject({
      current: "evoluir",
      next: { to: "/ivo-integral/sintese" },
    });
  });

  test("RH com plano: mensurar vira 'feito' (a leitura originou o plano); transformar concluído vira 'feito'", () => {
    const open = buildMeteMap("rh", "open").steps;
    expect(open.find((s) => s.id === "mensurar")!.state).toBe("feito");
    expect(open.find((s) => s.id === "transformar")!.state).toBe("agora");
    const done = buildMeteMap("rh", "done").steps;
    expect(done.find((s) => s.id === "transformar")!.state).toBe("feito");
    expect(done.find((s) => s.id === "evoluir")!.state).toBe("agora");
  });

  test("liderança: sem plano o ponto de partida é Educar; com ação, Registrar; nunca a coleta, que é do RH", () => {
    expect(buildMeteMap("lideranca", "none")).toMatchObject({
      current: "educar",
      next: { to: "/academia/ciencia" },
    });
    expect(buildMeteMap("lideranca", "open")).toMatchObject({
      current: "transformar",
      next: { to: "/ivo-integral/acoes" },
    });
    const m = buildMeteMap("lideranca", "none").steps.find((s) => s.id === "mensurar")!;
    expect(m.task).toBeNull();
    expect(m.summary).toContain("RH");
  });

  test("colaborador: Meu aprendizado é a entrada principal em qualquer progresso", () => {
    for (const p of PROGRESS) {
      expect(buildMeteMap("colaborador", p)).toMatchObject({
        current: "educar",
        next: { to: "/academia/ciencia", label: "Abrir Meu aprendizado" },
      });
    }
    const m = buildMeteMap("colaborador", "open");
    expect(m.steps.find((s) => s.id === "transformar")!.task!.to).toBe("/diario");
    expect(m.steps.find((s) => s.id === "evoluir")!.task!.to).toBe("/diario");
  });

  test("SST: mensurar (revisão técnica); a síntese do ciclo não é sua e não tem tarefa", () => {
    expect(buildMeteMap("sst", "open")).toMatchObject({
      current: "mensurar",
      next: { to: "/ivo-integral/preparar-q1" },
    });
    const ev = buildMeteMap("sst", "done").steps.find((s) => s.id === "evoluir")!;
    expect(ev.task).toBeNull();
    expect(ev.summary).toContain("RH e da liderança");
  });

  test("progresso desconhecido (carregando ou indisponível) não destaca passo nem inventa próxima tarefa para RH e liderança", () => {
    for (const role of ["rh", "lideranca"] as const) {
      const m = buildMeteMap(role, "unknown");
      expect(m.current).toBeNull();
      expect(m.next).toBeNull();
      expect(m.steps.every((s) => s.state === "disponivel")).toBe(true);
    }
  });

  test("progresso a partir dos planos autorizados", () => {
    expect(cycleProgressFromPlans(null)).toBe("unknown");
    expect(cycleProgressFromPlans(undefined)).toBe("unknown");
    expect(cycleProgressFromPlans([])).toBe("none");
    expect(cycleProgressFromPlans([{ status: "draft", actions: [{ status: "planejada" }] }])).toBe(
      "none",
    );
    expect(cycleProgressFromPlans([{ status: "closed", actions: [{ status: "planejada" }] }])).toBe(
      "none",
    );
    expect(
      cycleProgressFromPlans([
        { status: "active", actions: [{ status: "concluida" }, { status: "em_execucao" }] },
      ]),
    ).toBe("open");
    expect(
      cycleProgressFromPlans([
        { status: "active", actions: [{ status: "concluida" }, { status: "interrompida" }] },
      ]),
    ).toBe("done");
  });

  test("papéis do pack empresarial; os demais ficam sem mapa", () => {
    expect(meteRoleFor("RH_ADMIN")).toBe("rh");
    expect(meteRoleFor("CHRO")).toBe("rh");
    expect(meteRoleFor("LIDER_EQUIPE")).toBe("lideranca");
    expect(meteRoleFor("SST_PROFISSIONAL")).toBe("sst");
    expect(meteRoleFor("COLABORADOR")).toBe("colaborador");
    for (const r of ["C_LEVEL", "HOLDING_ADMIN", "DIRETOR", "", null, undefined, "constructor"])
      expect(meteRoleFor(r)).toBeNull();
  });

  test("nenhum texto promete efeito nem usa ranking ou pontuação", () => {
    const text = JSON.stringify(ROLES.flatMap((r) => PROGRESS.map((p) => buildMeteMap(r, p))));
    expect(text).not.toMatch(/garant|ranking|pontua|nota |melhora garantida/i);
  });
});
