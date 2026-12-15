// Prévia independente do Game da Felicidade e da CriativaMENTE para a demonstração.
// Isolada de propósito: não altera Academia, Central nem dashboards. Só dados fictícios,
// sem conteúdo de famílias (ambientes empresarial e familiar ficam separados).
import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/app/shell/AppShell";
import { ChallengePanel } from "@/app/game/ChallengePanel";
import { RadarFelicidade } from "@/app/game/RadarFelicidade";
import { Criativamente } from "@/app/criativamente/Criativamente";
import { offers } from "@/app/academia/lojinha-offers";
import { offersForMission } from "@/engine/game/game-radar";
import { gameCampaignDemo } from "@/mocks/game-campaign-demo";

export const Route = createFileRoute("/previa/experiencias")({
  head: () => ({ meta: [{ title: "Prévia · Game da Felicidade e CriativaMENTE · VitalOS" }] }),
  component: PreviaExperiencias,
});

function PreviaExperiencias() {
  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Prévia · dados fictícios
          </p>
          <h1 className="font-serif text-3xl text-foreground">Game da Felicidade e CriativaMENTE</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Experiências em desenvolvimento, apresentadas separadamente da jornada principal. Nenhuma
            participação aqui é registrada nem ligada a desempenho.
          </p>
        </header>
        <section aria-label="Game da Felicidade" className="space-y-6">
          <ChallengePanel stage="educar" />
          <RadarFelicidade
            state={{ kind: "ready", reading: gameCampaignDemo }}
            benefitCount={offersForMission(offers, gameCampaignDemo.missionId).length}
            from="academia"
          />
        </section>
        <section aria-label="CriativaMENTE">
          <Criativamente />
        </section>
      </div>
    </AppShell>
  );
}
