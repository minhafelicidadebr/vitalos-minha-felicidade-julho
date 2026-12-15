import { test, expect } from "bun:test";
import { editions, projectPractice } from "./practice.server";
import { exercises } from "./practice-cases.server";
import type { GuideServerContext } from "@/lib/guide/guide-entry";
const ctx: GuideServerContext = {
  perspective: "rh",
  roleLabel: "RH",
  availableLenses: ["Q2"],
  activeStage: "Q2",
  environment: "local",
  tasks: [],
  grantedCapabilities: [],
  operation: { signal: "idle", action: null, reason: "" },
};

test("a revisão local exige perfil, etapa habilitada e espera sem ação", async () => {
  for (const [role, keyword] of [
    ["rh", "recortes"],
    ["sst", "versão"],
    ["lideranca", "indicador"],
    ["colaborador", "escute"],
    ["direcao", "comparabilidade"],
  ] as const) {
    const scope = { ...ctx, perspective: role };
    expect((await projectPractice(scope))?.content.response).toContain(keyword);
    for (const signal of ["protected", "denied", "error", "disabled"] as const)
      expect(
        await projectPractice({ ...scope, operation: { signal, action: null, reason: "" } }),
      ).toBeNull();
  }
  for (const environment of ["hml_staging", "producao", "production", "demonstracao", "indefinido"])
    expect(await projectPractice({ ...ctx, environment })).toBeNull();
  for (const over of [
    { availableLenses: [] },
    { activeStage: null },
    { perspective: "plataforma" },
    { operation: undefined },
    { unavailable: "modules" },
    { operation: { signal: "no_wave", action: { label: "Abrir", href: "/" }, reason: "" } },
  ] as const)
    expect(
      await projectPractice({
        ...ctx,
        ...over,
        availableLenses: "availableLenses" in over ? [] : ctx.availableLenses,
      }),
    ).toBeNull();
});

test("alteração de pista suspende só o perfil afetado e preserva a cópia projetada", async () => {
  const original = exercises.rh.transfer.hints;
  const current = await projectPractice(ctx);
  expect(current?.version).toBe("1.0.0");
  try {
    Object.assign(exercises.rh.transfer, { hints: ["outra pista", "", ""] });
    expect(await projectPractice(ctx)).toBeNull();
    expect(await projectPractice({ ...ctx, perspective: "direcao" })).not.toBeNull();
    expect(current?.content.transfer.hints).toEqual(original);
  } finally {
    Object.assign(exercises.rh.transfer, { hints: original });
  }
});
test("edição ausente, retirada ou incompatível não entrega conteúdo", async () => {
  expect(await projectPractice(ctx, {})).toBeNull();
  const withdrawn = { ...editions, rh: { ...editions.rh, state: "withdrawn" as const } };
  expect(await projectPractice(ctx, withdrawn)).toBeNull();
  expect(await projectPractice({ ...ctx, perspective: "sst" }, withdrawn)).not.toBeNull();
  expect(await projectPractice(ctx, { rh: { ...editions.rh, version: "1.0.1" } })).toBeNull();
  expect(await projectPractice(ctx, { rh: editions.sst })).toBeNull();
});

import { loadCentral } from "./central-context.server";
import { ENTERPRISE_GUIDE } from "@/domain/guide/enterprise-guide";

test("Central envia só o ensaio local de colaborador sem aula e preserva a prioridade da aula", async () => {
  const read = async (version: string, environment = "local") => {
    const result = await loadCentral(
      { accessToken: "synthetic" },
      {
        authorize: async () => ({
          ok: true,
          userId: "synthetic",
          orgId: "synthetic",
          role: "COLABORADOR",
        }),
        readModules: async () => [
          { module: "Q1", enabled: true },
          { module: "Q2", enabled: true },
        ],
        loadFeedback: async () => ({ ok: true, plans: [] }),
        environment: () => environment,
        content: async () => ({ ...ENTERPRISE_GUIDE, version }),
      },
    );
    if (!result.ok) throw Error("Sessão indisponível");
    return result;
  };
  const standard = await read(ENTERPRISE_GUIDE.version);
  expect(standard.lesson).toBeTruthy();
  expect(standard.practice).toBeUndefined();
  const preview = await read("outra");
  expect(preview.lesson).toBeNull();
  expect(preview.practice?.role).toBe("colaborador");
  expect(preview.practice?.content).toEqual(exercises.colaborador);
  expect(JSON.stringify(preview)).not.toContain(exercises.rh.prompt);
  expect((await read("outra", "producao")).practice).toBeUndefined();
});
