import React from "react";
import { createRoot } from "react-dom/client";
import "/src/styles.css";
import { AcademyMasthead } from "/src/app/academia/AcademyEditorialHeader.tsx";
import { KindnessCatalogLinkProvider } from "/src/app/academia/NextKindness.tsx";
import { AcademyLearningCases } from "/src/app/academia/Q2LearningCase.tsx";
import { WellbeingTv } from "/src/app/academia/WellbeingTv.tsx";
import { VitrineEditorial } from "/src/app/academia/VitrineEditorial.tsx";
import { gameScienceId } from "/src/app/game/game-science.ts";
import { ChallengePanel } from "/src/app/game/ChallengePanel.tsx";
import { RadarFelicidade } from "/src/app/game/RadarFelicidade.tsx";
import { offers } from "/src/app/academia/lojinha-offers.ts";
import { offersForMission, parseLojinhaSearch } from "/src/engine/game/game-radar.ts";
import { gameCampaignDemo } from "/src/mocks/game-campaign-demo.ts";
import { Criativamente } from "/src/app/criativamente/Criativamente.tsx";
import { CriativamenteActionPlan } from "/src/app/criativamente/CriativamenteActionPlan.tsx";
import { CriativamenteFollowUp } from "/src/app/criativamente/CriativamenteFollowUp.tsx";
import { CriativamenteListening } from "/src/app/criativamente/CriativamenteListening.tsx";
import { wellbeingTvPrototypeReferences } from "/src/app/academia/wellbeing-tv-prototype-catalog.ts";

function AcademyPreview() {
  const search = new URLSearchParams(window.location.search);
  if (search.get("view") === "criativamente") {
    return <>
      <a href="?" className="mb-4 inline-flex min-h-11 items-center text-sm text-primary underline">Voltar à Academia</a>
      <Criativamente vitrineHref="?view=vitrine" actionHref="?view=agir" />
    </>;
  }
  if (search.get("view") === "agir") {
    return <CriativamenteActionPlan returnHref="?view=criativamente" evolutionHref="?view=evoluir" standalone />;
  }
  if (search.get("view") === "evoluir") {
    return <CriativamenteFollowUp returnHref="?view=agir#plano-criativamente" listeningHref="?view=mensurar" standalone />;
  }
  if (search.get("view") === "mensurar") {
    return <CriativamenteListening returnHref="?view=evoluir#revisao-criativamente" standalone />;
  }
  if (search.get("view") === "vitrine") {
    return <>
      <a href="?" className="mb-4 inline-flex min-h-11 items-center text-sm text-primary underline">Voltar à Academia</a>
      <VitrineEditorial context={parseLojinhaSearch(Object.fromEntries(search))} previewCatalogHref="?view=vitrine#vitrine-catalogo" openCare={<aside className="rounded-2xl border border-border bg-card p-4"><h2 className="font-serif text-xl">Porta Aberta</h2><p className="text-sm text-muted-foreground">Os canais essenciais de apoio da organização têm acesso próprio. Nesta prévia, o catálogo e a campanha usam exemplos fictícios.</p></aside>} />
    </>;
  }
  if (search.get("view") === "bem-estar-tv") {
    return <>
      <a href="?" className="mb-4 inline-flex min-h-11 items-center text-sm text-primary underline">Voltar à Academia</a>
      <WellbeingTvPreview />
    </>;
  }
  return <AcademyTrailPreview initialDriver={search.get("driver") ?? undefined} />;
}

function WellbeingTvPreview() {
  const readEpisode = () => new URLSearchParams(window.location.search).get("episodio") ?? undefined;
  const [episodeId, setEpisodeId] = React.useState(readEpisode);

  React.useEffect(() => {
    const sync = () => setEpisodeId(readEpisode());
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  function changeEpisode(id) {
    const url = new URL(window.location.href);
    const openedFromLibrary = window.history.state?.wellbeingTvRoom === true;
    if (!id && openedFromLibrary) {
      window.history.back();
      return;
    }
    if (id) url.searchParams.set("episodio", id);
    else url.searchParams.delete("episodio");
    if (id && !episodeId) window.history.pushState({ wellbeingTvRoom: true }, "", url);
    else window.history.replaceState(window.history.state, "", url);
    setEpisodeId(id);
  }

  return <WellbeingTv showTedReferences prototypeReferences={wellbeingTvPrototypeReferences} episodeId={episodeId} onEpisodeChange={changeEpisode} driverPracticeHref={(driver) => `?driver=${encodeURIComponent(driver)}`} />;
}

function AcademyTrailPreview({ initialDriver }) {
  const [availability, setAvailability] = React.useState("available");

  return (
    <>
      <AcademyMasthead>
        <a href="?view=bem-estar-tv" className="inline-flex min-h-11 items-center rounded-xl border border-primary/40 px-3 text-sm font-semibold text-primary hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Explorar Bem-Estar TV</a>
        <a href="?view=criativamente" className="inline-flex min-h-11 items-center rounded-xl border border-primary/40 px-3 text-sm font-semibold text-primary hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">Abrir Criativamente</a>
      </AcademyMasthead>
      <ChallengePanel stage="educar" scienceHref={`?view=vitrine#${gameScienceId}`} />
      <RadarFelicidade
        state={{ kind: "ready", reading: gameCampaignDemo }}
        benefitCount={offersForMission(offers, gameCampaignDemo.missionId).length}
        previewHref={`?view=vitrine&etapa=${gameCampaignDemo.stage}&missao=${encodeURIComponent(gameCampaignDemo.missionId)}#vitrine-catalogo`}
      />
      <label className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        Simular estado da recomendação de Q1 e Q2
        <select value={availability} onChange={(event) => setAvailability(event.target.value)} className="min-h-11 max-w-full rounded-xl border border-border bg-card px-3 text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
          <option value="available">Leitura e referência disponíveis</option>
          <option value="insufficient-reading">Leitura insuficiente</option>
          <option value="source-unavailable">Referência indisponível</option>
          <option value="under-review">Conteúdo em revisão</option>
        </select>
      </label>
      <AcademyLearningCases recommendationAvailability={availability} showDriverCatalog initialDriver={initialDriver} />
    </>
  );
}

if (new URLSearchParams(window.location.search).get("view") === "criativamente") {
  document.title = "Criativamente · Laboratório VitalOS";
}
if (new URLSearchParams(window.location.search).get("view") === "agir") {
  document.title = "Agir · Ficha demonstrativa VitalOS";
}
if (new URLSearchParams(window.location.search).get("view") === "evoluir") {
  document.title = "Evoluir · Devolutiva demonstrativa VitalOS";
}
if (new URLSearchParams(window.location.search).get("view") === "mensurar") {
  document.title = "Mensurar · Próxima escuta VitalOS";
}
createRoot(document.getElementById("academia-preview")).render(
  <KindnessCatalogLinkProvider href="?view=vitrine&etapa=educar#vitrine-catalogo">
    <AcademyPreview />
  </KindnessCatalogLinkProvider>,
);
