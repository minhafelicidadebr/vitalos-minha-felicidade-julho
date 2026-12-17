import { describe, expect, test } from "bun:test";
import { labRoleForEffectiveRole } from "./effective-lab-role";

describe("papel efetivo → perfil dos casos da Academia", () => {
  test("mapeia os papéis conhecidos", () => {
    expect(labRoleForEffectiveRole("RH_ADMIN")).toBe("rh");
    expect(labRoleForEffectiveRole("SST_PROFISSIONAL")).toBe("sst");
    expect(labRoleForEffectiveRole("LIDER_EQUIPE")).toBe("lideranca");
    expect(labRoleForEffectiveRole("COLABORADOR")).toBe("colaborador");
    expect(labRoleForEffectiveRole("C_LEVEL")).toBe("gestor");
  });
  test("sem papel ou papel desconhecido: nada é presumido", () => {
    expect(labRoleForEffectiveRole(null)).toBeNull();
    expect(labRoleForEffectiveRole("")).toBeNull();
    expect(labRoleForEffectiveRole("INVENTADO")).toBeNull();
  });
});
