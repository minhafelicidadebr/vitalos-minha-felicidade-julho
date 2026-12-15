import { describe, expect, test } from "bun:test";
import { METE_ORDER, buildMeteMap, meteRoleFor, type MeteRole } from "./mete-map";

const ROLES: MeteRole[] = ["rh", "lideranca", "sst", "colaborador"];
import { nextOperation } from "@/lib/guide/next-operation";
const PROGRESS = [
  null,
  nextOperation(null, "error"),
  nextOperation(null, "protected"),
  nextOperation(null, "disabled"),
  nextOperation(null, "idle"),
];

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

  test("sem operação confirmada, nenhum papel recebe uma tarefa ou link operacional", () => {
    for (const role of ROLES)
      for (const state of PROGRESS) {
        const map = buildMeteMap(role, state);
        expect(map.current).toBeNull();
        expect(map.steps.flatMap((s) => (s.task ? [s.task.to] : []))).toEqual([
          "/academia/ciencia",
        ]);
      }
  });

  test("papéis do pack empresarial; os demais ficam sem mapa", () => {
    expect(meteRoleFor("RH_ADMIN")).toBe("rh");
    expect(meteRoleFor("CHRO")).toBeNull();
    expect(meteRoleFor("CIPA_MEMBRO")).toBeNull();
    expect(meteRoleFor("DGP_RH")).toBe("rh");
    expect(meteRoleFor("SESMT_SAUDE")).toBe("sst");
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
