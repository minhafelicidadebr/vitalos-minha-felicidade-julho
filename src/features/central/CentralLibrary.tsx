// Biblioteca de guias: filtrável por etapa e perfil. Lista (não tabela) para caber em 320 px.
import { useId, useState } from "react";
import { filterLibrary, formatLibraryDate } from "@/domain/central/guide-library";
import type { GuideLens, GuidePerspective } from "@/domain/guide/guide-types";

const LENSES: GuideLens[] = ["Q1", "Q2", "Q3", "Q4", "Q5"];
const FIELD = "min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function CentralLibrary({
  perspectives,
  initialPerfil = null,
}: {
  perspectives: { id: GuidePerspective; label: string }[];
  initialPerfil?: GuidePerspective | null;
}) {
  const [etapa, setEtapa] = useState<GuideLens | "">("");
  const [perfil, setPerfil] = useState<GuidePerspective | "">(initialPerfil ?? "");
  const id = useId();
  const items = filterLibrary({ etapa: etapa || null, perfil: perfil || null });
  const label = (p: GuidePerspective) => perspectives.find((x) => x.id === p)?.label ?? p;

  return (
    <section aria-labelledby={`${id}-t`} className="space-y-3">
      <h2 id={`${id}-t`} className="font-serif text-xl">Biblioteca de guias</h2>
      <p className="text-sm text-muted-foreground">Base de implementação. Cada guia tem versão e fica ligado às etapas.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:max-w-lg">
        <div className="min-w-0 space-y-1">
          <label htmlFor={`${id}-etapa`} className="block text-sm font-medium">Etapa</label>
          <select id={`${id}-etapa`} value={etapa} onChange={(e) => setEtapa(e.target.value as GuideLens | "")} className={FIELD}>
            <option value="">Todas</option>
            {LENSES.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div className="min-w-0 space-y-1">
          <label htmlFor={`${id}-perfil`} className="block text-sm font-medium">Perfil</label>
          <select id={`${id}-perfil`} value={perfil} onChange={(e) => setPerfil(e.target.value as GuidePerspective | "")} className={FIELD}>
            <option value="">Todos</option>
            {perspectives.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {items.length === 0 ? "Nenhum guia com esse filtro." : `${items.length} ${items.length === 1 ? "guia" : "guias"} com esse filtro.`}
      </p>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" aria-label="Guias">
        {items.map((g) => {
          const date = formatLibraryDate(g.data);
          return (
            <li key={g.id} className="min-w-0 space-y-2 rounded-xl border border-border bg-card p-4">
              <h3 className="break-words font-medium">{g.titulo}</h3>
              <p className="break-words text-xs text-muted-foreground">
                Etapas {g.etapas.join(", ")} · {g.perfis.map(label).join(", ")}
              </p>
              {g.estado === "disponivel" ? (
                <p className="text-xs">
                  Versão {g.versao}{date ? ` · ${date}` : ""}{g.paginas ? ` · ${g.paginas} páginas` : ""}
                </p>
              ) : (
                <p className="text-xs">
                  <span className="inline-flex items-center rounded-full border border-accent/60 bg-accent/15 px-2.5 py-0.5 font-semibold">Em produção</span>
                </p>
              )}
              {g.rota ? (
                <a href={g.rota} className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Abrir o guia web<span className="sr-only">: {g.titulo}</span>
                </a>
              ) : g.arquivo ? (
                <a href={`/${g.arquivo}`} download className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Baixar o PDF<span className="sr-only">: {g.titulo}</span>
                </a>
              ) : g.estado === "disponivel" ? (
                <p className="text-xs text-muted-foreground">O PDF ainda não está publicado na Central.</p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
