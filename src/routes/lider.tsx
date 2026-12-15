import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/app/shell/AppShell";
import { CentralProfileCta } from "@/features/central/CentralProfileCta";
import { Q2DemoWalkthrough, parseQ2DemoSearch } from "@/features/guide/Q2DemoWalkthrough";
import { LiderEntry } from "@/app/dashboards/lider/LiderEntry";

export const Route = createFileRoute("/lider")({
  validateSearch: parseQ2DemoSearch,
  head: () => ({
    meta: [{ title: "Dashboard do Líder — 4 Lentes VitalOS™" }],
  }),
  component: LiderPage,
});

function LiderPage() {
  return (
    <AppShell>
      <CentralProfileCta />
      <Q2DemoWalkthrough step="lider" search={Route.useSearch()} />
      <LiderEntry />
    </AppShell>
  );
}
