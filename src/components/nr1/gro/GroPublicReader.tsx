import { GRO_AUDIENCE_LABEL, GRO_COPY, GRO_KIND_LABEL, GRO_SIGN_ROLE_LABEL } from "@/domain/nr1/gro-copy";
import type { GroKind, GroLinkAudience, GroPublicVersion } from "@/lib/nr1/gro-records.server";
import type { InventarioFig39 } from "@/engine/nr1/inventory-fig39-engine";
import { MARCA_RASCUNHO, versaoTransparenciaParaTexto, type VersaoTransparencia } from "@/engine/nr1/transparencia-engine";
import type { PgrPlan } from "@/engine/nr1/pgr-engine";
import { PRIORITY_LABEL, RISK_LABEL } from "@/engine/nr1/pgr-engine";
import { InventarioFig39Table } from "./InventarioFig39Table";
import { Seal, formatWhen } from "./GroWorkspace";

export type GroPublicState = { status: "loading" } | { status: "invalid" } | { status: "ready"; audience: GroLinkAudience; versions: GroPublicVersion[] };

const ORDEM: GroKind[] = ["transparencia", "inventario", "plano", "criterios"];

/** O texto gravado não traz assinatura: a situação vem do registro de assinaturas da versão. */
export function comAssinaturasDaVersao(t: VersaoTransparencia, v: GroPublicVersion): VersaoTransparencia {
  const assinado = v.status === "assinado";
  return {
    ...t,
    metadados: {
      ...t.metadados,
      assinaturas: v.signatures.map((s) => ({ papel: s.role, nome: s.name, data: s.signedAt.slice(0, 10) })),
      situacao: assinado ? "assinado" : "rascunho",
      marca: assinado ? null : MARCA_RASCUNHO,
    },
  };
}

function Conteudo({ v, grupos }: { v: GroPublicVersion; grupos: Map<string, string> }) {
  const c = (v.content ?? {}) as Record<string, unknown>;
  if (v.kind === "inventario" && c.inventario)
    return <InventarioFig39Table inv={c.inventario as InventarioFig39} caption={`${GRO_KIND_LABEL.inventario} · v${v.version}`} />;
  if (v.kind === "transparencia" && c.transparencia)
    return <pre className="whitespace-pre-wrap break-words font-sans text-sm">{versaoTransparenciaParaTexto(comAssinaturasDaVersao(c.transparencia as VersaoTransparencia, v))}</pre>;
  if (v.kind === "criterios" && typeof c.documento === "string")
    return <pre className="max-h-[32rem] overflow-auto whitespace-pre-wrap break-words font-sans text-sm">{c.documento}</pre>;
  if (v.kind === "plano" && Array.isArray(c.planos))
    return (
      <div className="space-y-3">
        {(c.planos as Array<{ groupId: string; plan: PgrPlan }>).map((p) => (
          <div key={p.groupId} className="rounded-lg border border-border p-3">
            <h4 className="font-medium">{grupos.get(p.groupId) ?? `Grupo ${p.groupId}`}</h4>
            <ul className="mt-1 space-y-1 text-sm">
              {p.plan.risks.map((r) => (
                <li key={r.driverId}>
                  {r.label} — {RISK_LABEL[r.riskLevel]} · {PRIORITY_LABEL[r.priority]} · {r.deadlineLabel}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    );
  return <p className="text-sm text-muted-foreground">Conteúdo indisponível nesta versão.</p>;
}

export function GroPublicReader({ state }: { state: GroPublicState }) {
  if (state.status === "loading")
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Carregando…
      </p>
    );
  if (state.status === "invalid")
    return (
      <p role="alert" className="rounded-xl border border-border bg-card p-4" data-public-invalid>
        {GRO_COPY.publicInvalid}
      </p>
    );
  const tipos = ORDEM.filter((k) => state.versions.some((v) => v.kind === k));
  // Nome dos grupos para o plano: vem do inventário da mesma leitura, quando o público o recebe.
  const grupos = new Map<string, string>();
  for (const v of state.versions)
    for (const l of ((v.content as { inventario?: InventarioFig39 } | null)?.inventario?.linhas ?? [])) grupos.set(l.groupId, l.grupo);
  return (
    <div className="min-w-0 space-y-6">
      <p className="text-sm text-muted-foreground">
        {GRO_COPY.publicIntro} Leitura para: <strong>{GRO_AUDIENCE_LABEL[state.audience]}</strong>.
      </p>
      {tipos.length === 0 && <p className="text-sm text-muted-foreground">Ainda não há documento emitido para esta leitura.</p>}
      {tipos.map((k) => {
        const lista = state.versions.filter((v) => v.kind === k).sort((a, b) => b.version - a.version);
        const vigente = lista[0]!;
        return (
          <section key={k} aria-labelledby={`pub-${k}`} className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={`pub-${k}`} className="font-serif text-xl">
                {GRO_KIND_LABEL[k]} · versão vigente v{vigente.version}
              </h2>
              <Seal status={vigente.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              Emitida em {formatWhen(vigente.emittedAt)} · critérios {vigente.criteriaId} · sha-256{" "}
              <code className="rounded bg-secondary px-1.5 text-xs">{vigente.contentSha256.slice(0, 12)}</code>
            </p>
            <ul className="text-sm">
              {(["organizacao", "rt"] as const).map((r) => {
                const s = vigente.signatures.find((x) => x.role === r);
                return (
                  <li key={r}>
                    {GRO_SIGN_ROLE_LABEL[r]}: {s ? `${s.name} · ${formatWhen(s.signedAt)}` : "não assinou"}
                  </li>
                );
              })}
            </ul>
            <Conteudo v={vigente} grupos={grupos} />
            {lista.length > 1 && (
              <details className="text-sm">
                <summary className="min-h-11 cursor-pointer py-2 font-medium">Histórico ({lista.length} versões)</summary>
                <ul>
                  {lista.map((v) => (
                    <li key={v.id} className="flex flex-wrap items-center gap-2 border-t border-border py-2">
                      v{v.version} <Seal status={v.status} /> {formatWhen(v.emittedAt)}
                      <code className="rounded bg-secondary px-1.5 text-xs">{v.contentSha256.slice(0, 12)}</code>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </section>
        );
      })}
      <p className="text-xs text-muted-foreground">{GRO_COPY.disclaimer}</p>
    </div>
  );
}
