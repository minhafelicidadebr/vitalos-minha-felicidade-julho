// Entrada de "Ciência em prática" dentro da página da Academia.
import { useNavigate } from "@tanstack/react-router";
import { CienciaHub } from "./CienciaHub";
import { useStudyProgress, useStudyScope } from "./useStudyProgress";

export function CienciaEntry() {
  const scope = useStudyScope();
  const { doc, notice, loaded } = useStudyProgress(scope.scope);
  const navigate = useNavigate();
  if (!scope.ready || !loaded)
    return (
      <p
        role="status"
        className="rounded-xl border border-border p-4 text-sm text-muted-foreground"
      >
        Carregando Ciência em prática…
      </p>
    );
  return (
    <CienciaHub
      compact
      doc={doc}
      notice={notice}
      role={scope.role}
      theme={null}
      onTheme={(t) => void navigate({ to: "/academia/ciencia", search: { tema: t ?? undefined } })}
      now={new Date()}
      institutional={scope.institutional}
    />
  );
}
