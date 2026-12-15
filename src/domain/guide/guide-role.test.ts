import { expect, test } from "bun:test";
import { meteRoleFor } from "@/engine/season/mete-map";
import { perspectiveForRole } from "./guide-role";

test("cada papel institucional com mapa usa a perspectiva da Central", () => {
  for (const role of [
    "RH_ADMIN",
    "DGP_RH",
    "LIDER_EQUIPE",
    "SST_PROFISSIONAL",
    "SESMT_SAUDE",
    "COLABORADOR",
    "EMBAIXADOR",
  ]) {
    expect(meteRoleFor(role) === perspectiveForRole(role)).toBe(true);
  }
});
test("papéis não confirmados e propriedades herdadas não recebem orientação de RH ou SST", () => {
  for (const role of [
    "CHRO",
    "CIPA_MEMBRO",
    "constructor",
    "__proto__",
    "toString",
    null,
    undefined,
  ]) {
    expect(meteRoleFor(role)).toBeNull();
    expect(perspectiveForRole(role)).toBe("colaborador");
  }
});
