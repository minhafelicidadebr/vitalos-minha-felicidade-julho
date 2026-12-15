import { expect, test } from "bun:test";
import { syntheticCycle } from "@/lib/central/operation.fixture";
import { readingPassport } from "./reading-passport";

async function fixture() {
  const c = syntheticCycle();
  c.start();
  await c.publish();
  const result = await c.read();
  if (!result.ok || result.state !== "ready") throw Error("fixture");
  return result.view;
}
test("publicação parcial não expõe identificadores, contagens ou recortes", async () => {
  const v = await fixture();
  const p = readingPassport(v);
  expect(p.scope).toContain("parcial");
  expect(p.measuredOn).toBeNull();
  for (const id of [
    v.wave.id,
    v.reading.organizationId,
    ...v.reading.cohorts.map((c) => c.cohortLabel),
  ])
    expect(JSON.stringify(p)).not.toContain(id);
});
test("proteção integral não sugere publicação", async () => {
  const v = await fixture();
  const p = readingPassport({
    ...v,
    overall: "protected",
    sectors: v.sectors.filter((s) => s.group !== "available"),
    reading: {
      ...v.reading,
      publicationStatus: "protected",
      cohorts: v.reading.cohorts.filter((c) => c.publication === "protected"),
    },
  });
  expect(p.scope).toContain("protegida");
});
test("vínculo, manifesto, cálculo, publicação e limiar divergentes exigem revisão", async () => {
  const v = await fixture();
  for (const change of [
    { reading: { ...v.reading, evidenceReferences: ["wave:outra"] } },
    { cycleKey: "2025-T1" },
    { methodology: { ...v.methodology, manifestVersion: "2" } },
    { reading: { ...v.reading, calculationVersion: "outra" } },
    { privacy: { ...v.privacy, kMin: 7 } },
    { overall: "protected" as const },
  ]) {
    expect(readingPassport({ ...v, ...change }).scope).toContain("Revisão");
  }
});
test("aceita somente dia civil entre abertura e consulta em São Paulo", async () => {
  const v = await fixture();
  const read = (measuredOn: string) =>
    readingPassport({
      ...v,
      reading: { ...v.reading, generatedAt: "2026-07-01T01:00:00Z", measuredOn },
    }).measuredOn;
  for (const day of ["2026-06-31", "2026-07-01", "2026-04-09"]) expect(read(day)).toBeNull();
  expect(read("2026-06-30")).toBe("2026-06-30");
});

test("publicação atribuída ao setor errado exige revisão", async () => {
  const v = await fixture();
  const cohorts = v.reading.cohorts.map((c, i, a) => ({
    ...c,
    cohortKey: a[(i + 1) % a.length]!.cohortKey,
  }));
  expect(readingPassport({ ...v, reading: { ...v.reading, cohorts } }).scope).toContain("Revisão");
});
