import { test, expect, afterEach } from "bun:test";
import { connectParticipation } from "./participation-session";
import { useParticipationLedger as ledger } from "@/engine/gamification/participation-store";
const event = (id: string) => ({
  id,
  sourceId: id,
  kind: "learning_module" as const,
  category: "learning" as const,
  xpAwarded: 10,
  capped: false,
  occurredOn: "2026-06-01",
});
afterEach(() => {
  ledger.getState().setSyncUserId(null);
  ledger.getState().reset();
});
test("troca de conta isola demonstração, rede indisponível e resposta atrasada", async () => {
  ledger.getState().hydrate([event("demo")]);
  let release!: (rows: ReturnType<typeof event>[]) => void;
  const a = connectParticipation(
    "alfa",
    () =>
      new Promise((resolve) => {
        release = resolve;
      }),
    () => {},
  );
  expect(ledger.getState().events).toEqual([]);
  ledger.getState().hydrate([event("privado")]);
  const phases: string[] = [];
  const b = connectParticipation(
    "beta",
    async () => {
      throw Error("offline");
    },
    (p) => phases.push(p),
  );
  release([event("atrasado")]);
  a();
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(ledger.getState().syncUserId).toBe("beta");
  expect(phases).toEqual(["loading", "unavailable"]);
  expect(ledger.getState().events).toEqual([]);
  b();
  expect(ledger.getState().events.map((e) => e.id)).toEqual(["demo"]);
});
test("conserva eventos da sessão durante a consulta e deduplica por id", async () => {
  const stop = connectParticipation(
    "alfa",
    async () => [event("um"), event("dois")],
    () => {},
  );
  ledger.getState().hydrate([event("dois"), event("novo")]);
  await Promise.resolve();
  expect(ledger.getState().events.map((e) => e.id)).toEqual(["um", "dois", "novo"]);
  stop();
});
