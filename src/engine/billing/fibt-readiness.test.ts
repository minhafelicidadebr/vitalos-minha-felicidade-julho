import { expect, test } from "bun:test";
import { fibtReadiness } from "./fibt-readiness";
test("o plano e os quatro requisitos são independentes", () => {
  const valid = { plan: "growth", contracted: true, q2: true, pilotEnabled: true, verified: true };
  expect(fibtReadiness(valid).status).toBe("configuração conferida");
  expect(fibtReadiness({ ...valid, plan: "pilot" }).status).toBe("bloqueado");
  expect(fibtReadiness({ ...valid, plan: "desconhecido" }).status).toBe("pendente");
  for (const key of ["contracted", "q2", "pilotEnabled", "verified"]) {
    expect(fibtReadiness({ ...valid, [key]: false }).status).toBe("bloqueado");
    expect(fibtReadiness({ ...valid, [key]: null }).status).toBe("pendente");
  }
});
