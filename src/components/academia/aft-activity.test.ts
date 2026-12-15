import { expect, test } from "bun:test";
import { hrefForActivity } from "./aft-activity";

test("só abre experiências existentes; referência desconhecida não vira destino", () => {
  expect(hrefForActivity("ciencia:radar-atencao")).toBe("/academia/ciencia?estudo=radar-atencao");
  expect(hrefForActivity("ciencia:plano-se-entao")).toBe("/academia/ciencia?estudo=plano-se-entao");
  for (const ref of [
    "ciencia:outro",
    "interno:turno",
    "https://x.test",
    "ciencia:radar-atencao&x=1",
    "",
  ])
    expect(hrefForActivity(ref)).toBeNull();
});
