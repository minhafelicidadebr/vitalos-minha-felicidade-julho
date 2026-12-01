import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/app/shell/AppShell";
import { CienciaHub } from "@/app/academia/ciencia/CienciaHub";
import { RadarStudy } from "@/app/academia/ciencia/RadarStudy";
import { SeEntaoStudy } from "@/app/academia/ciencia/SeEntaoStudy";
import { useStudyProgress, useStudyScope } from "@/app/academia/ciencia/useStudyProgress";
import { updateActivity } from "@/engine/learning/study-progress";
import type { StudyId, ThemeId } from "@/domain/academia/ciencia-em-pratica";

interface Search {
  estudo?: StudyId;
  modo?: "revisao";
  tema?: ThemeId;
  refazer?: 1;
}

const STUDIES: readonly StudyId[] = ["radar-atencao", "plano-se-entao"];
const THEME_IDS: readonly ThemeId[] = ["organizar-foco", "tirar-prioridade-do-papel"];

export const Route = createFileRoute("/academia_/ciencia")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    estudo: STUDIES.includes(s.estudo as StudyId) ? (s.estudo as StudyId) : undefined,
    modo: s.modo === "revisao" ? "revisao" : undefined,
    tema: THEME_IDS.includes(s.tema as ThemeId) ? (s.tema as ThemeId) : undefined,
    refazer: s.refazer === 1 || s.refazer === "1" ? 1 : undefined,
  }),
  head: () => ({ meta: [{ title: "Ciência em prática · Academia — 4 Lentes VitalOS™" }] }),
  component: CienciaPage,
});

function CienciaPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/academia/ciencia" });
  const scope = useStudyScope();
  const { doc, notice, loaded, save } = useStudyProgress(scope.scope);
  const now = () => new Date();

  // "Revisitar a prática": recomeça o estudo a partir da primeira etapa, mantendo o histórico de conclusão.
  useEffect(() => {
    if (!loaded || !search.estudo || !search.refazer) return;
    save(
      updateActivity(
        doc,
        search.estudo,
        { step: 1, transferOk: null, completedAt: null, reviewDueAt: null },
        new Date(),
      ),
    );
    void navigate({ search: { estudo: search.estudo }, replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, search.estudo, search.refazer]);

  const exit = () => {
    const id = search.estudo;
    void navigate({ search: { tema: search.tema } }).then(() => {
      if (id) document.querySelector<HTMLElement>(`#estudo-${id} a`)?.focus();
    });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-5 px-4 pb-28 pt-6 sm:px-6">
        <Link
          to={search.estudo ? "/academia/ciencia" : "/academia"}
          search={search.estudo ? { tema: search.tema } : undefined}
          className="inline-flex min-h-11 items-center gap-2 text-sm text-primary underline underline-offset-4"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />{" "}
          {search.estudo ? "Ciência em prática" : "Academia"}
        </Link>

        {!scope.ready || !loaded ? (
          <p
            role="status"
            className="rounded-xl border border-border p-4 text-sm text-muted-foreground"
          >
            Verificando sua sessão para abrir o progresso certo…
          </p>
        ) : search.estudo === "radar-atencao" ? (
          <RadarStudy
            doc={doc}
            save={save}
            role={scope.role}
            now={now}
            mode={search.modo === "revisao" ? "review" : "study"}
            onExit={exit}
          />
        ) : search.estudo === "plano-se-entao" ? (
          <SeEntaoStudy
            doc={doc}
            save={save}
            role={scope.role}
            now={now}
            mode={search.modo === "revisao" ? "review" : "study"}
            onExit={exit}
          />
        ) : (
          <CienciaHub
            doc={doc}
            notice={notice}
            role={scope.role}
            theme={search.tema ?? null}
            onTheme={(t) => void navigate({ search: { tema: t ?? undefined }, replace: true })}
            now={new Date()}
            institutional={scope.institutional}
          />
        )}
      </div>
    </AppShell>
  );
}
