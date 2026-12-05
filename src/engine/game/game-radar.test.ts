import { expect, test } from "bun:test";
import {
  isStale,
  offersForMission,
  parseLojinhaSearch,
  radarProgress,
  type CampaignReading,
} from "./game-radar";

const base: CampaignReading = {
  id: "c",
  stage: "educar",
  missionId: "m",
  missionTitle: "Missão",
  benefitTitle: "Oficina",
  unit: "ft",
  current: 240,
  target: 300,
  group: "Equipes",
  period: "Ciclo",
  updatedAt: "2026-12-01T12:00:00.000Z",
  origin: "demonstracao",
  commitment: "meta_em_andamento",
};

test("FT: unidade, percentual e quanto falta ficam explícitos", () => {
  const p = radarProgress(base)!;
  expect(p.label).toBe("240 de 300 FT coletivos · 80%");
  expect(p.remainingLabel).toBe("Faltam 60 FT para alcançar a meta.");
  expect(p.reached).toBe(false);
});

test("participações preservam a unidade da campanha familiar", () => {
  const p = radarProgress({ ...base, unit: "participacoes", current: 76, target: 100 })!;
  expect(p.label).toBe("76 de 100 participações · 76%");
  expect(p.remainingLabel).toBe("Faltam 24 participações para alcançar a meta.");
});

test("arredonda para baixo e só anuncia 100% com a meta alcançada", () => {
  expect(radarProgress({ ...base, current: 299 })!.percent).toBe(99);
  const reached = radarProgress({ ...base, current: 320 })!;
  expect(reached.percent).toBe(100);
  expect(reached.remaining).toBe(0);
  expect(reached.remainingLabel).toContain("A entrega aparece aqui quando for confirmada");
});

test("meta zero, negativa ou número inválido não vira avanço", () => {
  expect(radarProgress({ ...base, target: 0 })).toBeNull();
  expect(radarProgress({ ...base, current: -1 })).toBeNull();
  expect(radarProgress({ ...base, current: Number.NaN })).toBeNull();
});

test("zero confirmado é avanço válido, diferente de ausência de dados", () => {
  expect(radarProgress({ ...base, current: 0 })!.label).toBe("0 de 300 FT coletivos · 0%");
});

test("leitura antiga ou com data inválida é marcada como último estado conhecido", () => {
  const now = new Date("2026-12-04T12:00:00.000Z");
  expect(isStale(base.updatedAt, now)).toBe(false);
  expect(isStale("2026-11-01T00:00:00.000Z", now)).toBe(true);
  expect(isStale("ontem", now)).toBe(true);
});

test("a URL da Lojinha aceita só identificadores publicáveis", () => {
  expect(parseLojinhaSearch({ etapa: "educar", missao: "oficina-musica", de: "academia" })).toEqual({
    etapa: "educar",
    missao: "oficina-musica",
    de: "academia",
  });
  expect(
    parseLojinhaSearch({ etapa: "admin", missao: "<script>", de: "outro", org: "x", userId: "u" }),
  ).toEqual({});
});

test("benefícios da missão: distintos, disponíveis e ligados à missão", () => {
  const offers = [
    { id: "a", title: "A", missions: ["m"], stages: ["educar"] as const, available: true },
    { id: "a", title: "A dup", missions: ["m"], stages: ["educar"] as const, available: true },
    { id: "b", title: "B", missions: ["m", "n"], stages: ["educar"] as const, available: true },
    { id: "c", title: "C", missions: ["m"], stages: ["educar"] as const, available: false },
    { id: "d", title: "D", missions: ["n"], stages: ["educar"] as const, available: true },
  ];
  expect(offersForMission(offers, "m").map((o) => o.id)).toEqual(["a", "b"]);
});

test("recompensa do gestor separa FT concedido, FT da meta e custo de resgate", () => {
  const { checkRewardConfig } = require("./game-radar") as typeof import("./game-radar");
  const r = checkRewardConfig({ grantedPerParticipation: 10, goal: 300, redemptionCost: 0 });
  expect(r.ok && r.participationsToGoal).toBe(30);
  expect(r.ok && r.lines[2]).toContain("ninguém gasta FT");
  expect(checkRewardConfig({ grantedPerParticipation: 0, goal: 300, redemptionCost: 0 }).ok).toBe(false);
  expect(checkRewardConfig({ grantedPerParticipation: 10, goal: 300, redemptionCost: -5 }).ok).toBe(false);
  expect(checkRewardConfig({ grantedPerParticipation: 1.5, goal: 300, redemptionCost: 0 }).ok).toBe(false);
});
