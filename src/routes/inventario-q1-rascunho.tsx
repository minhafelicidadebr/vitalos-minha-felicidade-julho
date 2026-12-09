import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AppShell } from "@/app/shell/AppShell";
import { Q1Onda1Workspace, type Onda1Data, type Onda1Status } from "@/components/nr1/Q1Onda1Workspace";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import { ONDA1_COPY } from "@/domain/nr1/q1-onda1-copy";
import {
  ONDA1_COVERAGE,
  ONDA1_DIMENSIONS,
  ONDA1_EVIDENCE,
  ONDA1_GROUPS,
  ONDA1_GROUP_LABEL,
  ONDA1_REVIEWS,
} from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { syntheticQ1FeedbackExamples } from "@/domain/survey/q1-synthetic-feedback";
import type { GroRole } from "@/domain/survey/q1-formative-feedback";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";

// Rascunho SINTÉTICO da Onda 1 NR-1 (E3 cobertura, E4 inventário e quadro, E5 devolutiva).
// Mock-first: nenhum dado real, nenhuma chamada de servidor. `cenario=vazio` mostra o estado
// vazio; `papel` escolhe o papel inicial da devolutiva.
export const Route = createFileRoute("/inventario-q1-rascunho")({
  validateSearch: z.object({
    cenario: z.enum(["sintetico", "vazio"]).optional(),
    papel: z.enum(["trabalhador", "lideranca", "sst"]).optional(),
  }),
  head: () => ({ meta: [{ title: "Inventário psicossocial · rascunho · VitalOS" }] }),
  component: InventoryDraftPage,
});

function buildData(empty: boolean): Onda1Data {
  return {
    inventory: {
      groups: empty ? [] : ONDA1_GROUPS,
      dimensionIds: ONDA1_DIMENSIONS,
      registry: NR1_CROSSWALK,
      evidence: ONDA1_EVIDENCE,
      reviews: ONDA1_REVIEWS,
      factors: MTE_FACTORS_DRAFT,
    },
    coverage: empty ? [] : ONDA1_COVERAGE,
    groupLabel: ONDA1_GROUP_LABEL,
    feedback: syntheticQ1FeedbackExamples.available,
  };
}

function InventoryDraftPage() {
  const search = Route.useSearch();
  const [status, setStatus] = useState<Onda1Status>("loading");
  const [data, setData] = useState<Onda1Data | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    try {
      setData(buildData(search.cenario === "vazio"));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [search.cenario, attempt]);
  return (
    <AppShell>
      <div className="mx-auto max-w-4xl min-w-0 space-y-5 px-4 py-6 sm:py-10">
        <Link to="/sst" className="inline-flex min-h-11 items-center rounded-md text-sm text-primary underline">
          Voltar ao SST
        </Link>
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Domínio B · rascunho sintético</p>
          <h1 className="font-serif text-3xl">{ONDA1_COPY.title}</h1>
          <p className="text-muted-foreground">{ONDA1_COPY.intro}</p>
        </header>
        <Q1Onda1Workspace
          status={status}
          data={data}
          role={(search.papel ?? "trabalhador") as GroRole}
          onRetry={() => {
            setStatus("loading");
            setAttempt((n) => n + 1);
          }}
        />
      </div>
    </AppShell>
  );
}
