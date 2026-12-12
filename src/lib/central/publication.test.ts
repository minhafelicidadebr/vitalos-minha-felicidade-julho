import { expect, test } from "bun:test";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";
import { canPublish, publications } from "@/engine/florencia/publication";
import { projectLesson } from "./lesson.server";
import { transfer } from "./transfer";

const read = (activeStage: "Q1" | "Q2") =>
  projectLesson(ENTERPRISE_GUIDE, {
    activeStage,
    availableLenses: [activeStage],
    environment: "local",
    perspective: "sst",
    operation: { signal: "idle", reason: "", action: null },
  });

test("retirada de edição prevalece sobre competência disponível", () => {
  expect(canPublish(undefined)).toBe(false);
  for (const entry of Object.values(publications)) {
    const ids = entry.requiredSkill ? [entry.requiredSkill] : [];
    expect(canPublish(entry, ids, ids)).toBe(true);
    expect(canPublish({ ...entry, state: "withdrawn" }, ids, ids)).toBe(false);
  }
});

test("alterar gabarito Q1 suspende apenas Q1 até restauro", async () => {
  const correct = transfer.Q1.correct;
  try {
    transfer.Q1.correct = 0;
    expect(await read("Q1")).toBeNull();
    expect(await read("Q2")).not.toBeNull();
  } finally {
    transfer.Q1.correct = correct;
  }
  expect((await read("Q1"))?.role).toContain("sem tarefa atribuída");
});

test("a integridade cobre a pista do desafio e preserva a outra lente", async () => {
  const exercise = transfer.Q2.independent;
  const original = exercise.hint;
  try {
    exercise.hint = "pista divergente";
    expect(await read("Q2")).toBeNull();
    expect(await read("Q1")).not.toBeNull();
  } finally {
    exercise.hint = original;
  }
  expect((await read("Q2"))?.exerciseVersion).toMatch(/^[0-9a-f]{12}$/);
});
