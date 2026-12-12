import { reviewSignal } from "@/lib/guide/operation.server";
import { test, expect } from "bun:test";
import { render } from "@testing-library/react";
import { NextStepCard } from "@/features/central/NextStepCard";
import { MeteMapCard } from "@/app/dashboards/MeteMapCard";
import { syntheticCycle } from "./operation.fixture";
import type { GuideContextDeps } from "@/lib/guide/guide-context.server";
import { ID } from "@/lib/ivo/ivo-journey.fixture";

test("mesma sessão, dois cartões, uma decisão por publicação e escopo", async () => {
  const cycle = syntheticCycle();
  async function check(
    signal: import("@/lib/guide/next-operation").Signal,
    href: string | null,
    over: GuideContextDeps = {},
  ) {
    const rows = [];
    for (const screen of ["central", "map"]) {
      const r = await cycle.load(over);
      if (!r.ok || !r.context.operation) throw Error("sem decisão");
      const operation = r.context.operation;
      expect(operation.signal).toBe(signal);
      if (signal === "available") expect(r.context.activeStage).toBe("Q2");
      const ui = render(
        screen === "central" ? (
          <NextStepCard context={r.context} />
        ) : (
          <MeteMapCard
            role={
              r.context.perspective === "lideranca"
                ? "lideranca"
                : r.context.perspective === "sst"
                  ? "sst"
                  : "rh"
            }
            operation={operation}
          />
        ),
      );
      const card = ui.container.querySelector("[data-operation]")!;
      expect(card.querySelector("a")?.getAttribute("href") ?? null).toBe(href);
      expect(ui.container.textContent).not.toMatch(/Financeiro|Logística|2\.71875/);
      if (!href) expect(ui.container.querySelector('a[href="/ivo-integral/q2"]')).toBeNull();
      rows.push(card.textContent);
      ui.unmount();
    }
    expect(rows[0]).toBe(rows[1]);
  }
  await check("no_wave", null);
  const both = async () => [
    { module: "Q1", enabled: true },
    { module: "Q2", enabled: true },
  ];
  await check("no_wave", "/ivo-integral/preparar-q1", {
    readModules: both,
    preparationScope: async () => "org-alfa",
  });
  await check("no_wave", null, { readModules: both, preparationScope: async () => "org-beta" });
  cycle.start();
  await check("protected", null);
  await cycle.publish();
  await check("available", "/ivo-integral/q2");
  await check("available", "/ivo-integral/q2", { readModules: both, loadFeedback: async () => ({ ok: false, category: "forbidden" }) });
  await check("available", null, { environment: () => "producao" });
  await check("error", null, {
    readQ2: async () => {
      throw Error("offline");
    },
  });
  await check("disabled", null, { readModules: async () => [] });
  await check("denied", null, { loadLoop: async () => ({ ok: false, category: "forbidden" }) });
  const loop = (waveId: string): GuideContextDeps => ({
    loadLoop: async () => ({
      ok: true,
      plans: [
        {
          status: "active",
          actions: [
            {
              id: "a",
              title: "Medida",
              source: { waveId },
              status: "interrompida",
              dueOn: null,
              owner: null,
            },
          ],
        },
      ],
    }),
  });
  await check("interrupted", "/ivo-integral/acoes", loop(ID.waveAlfa));
  await check("available", "/ivo-integral/q2", loop(ID.waveBeta));
  const leader: GuideContextDeps = {
    authorize: async () => ({ ok: true, role: "LIDER_EQUIPE", orgId: "org-alfa", userId: "lider" }),
    readQ2: async () => {
      throw Error("liderança não deve consultar os fatores de RH");
    },
    loadLoop: async () => ({
      ok: true,
      viewerScope: "own_actions",
      plans: [
        {
          status: "active",
          actions: [
            {
              id: "lider-acao",
              title: "Medida",
              dueOn: null,
              status: "interrompida",
              owner: { isCurrentUser: true },
            },
          ],
        },
      ],
    }),
  };
  await check("interrupted", "/ivo-integral/acoes", leader);
  await check("idle", null, {
    ...leader,
    loadLoop: async () => ({ ok: true, viewerScope: "own_actions", plans: [] }),
  });
  const sst: GuideContextDeps = {
    authorize: async () => ({
      ok: true,
      role: "SST_PROFISSIONAL",
      orgId: "org-alfa",
      userId: "sst",
    }),
    readModules: async () => [{ module: "Q1", enabled: true }],
  };
  await check("review", "/ivo-integral/preparar-q1", { ...sst, review: async () => "review" });
  await check("idle", null, { ...sst, review: async () => "idle" });
});

test("só o designado com cópia vigente e sem devolução recebe revisão", () => {
  const pending = {
    status: "ready",
    reviewerId: "sst",
    submitted: true,
    snapshot: [{}],
    feedback: null,
  };
  expect(reviewSignal(pending, "sst")).toBe("review");
  for (const delta of [
    { reviewerId: "outro" },
    { submitted: false },
    { snapshot: null },
    { feedback: {} },
    { status: "forbidden" },
  ])
    expect(reviewSignal({ ...pending, ...delta }, "sst")).toBe("idle");
  expect(reviewSignal({ status: "unavailable" }, "sst")).toBe("error");
});
