// W5 · Terceira lente da /matriz ("Importância na sua organização") e faixa dos 3 fatores do Mundo
// do Driver. Lê o ponto único de exposição (W3) e a camada empírica (W5); a prioridade mostra sempre
// os três fatores, a versão da matriz e o selo de confiança.
import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BarChart3, FlaskConical, Scale } from "lucide-react";
import { keepPainelSearch } from "@/components/nr1/painel/PainelShell";
import { PAINEL_MODULE_ROUTE } from "@/domain/nr1/painel-copy";
import { ExposicaoSelo } from "./ExposicaoSelo";
import { useExposicaoQ1 } from "./use-exposicao-q1";
import { useImportanciaQ1, type ImportanciaQ1State } from "./use-importancia-q1";
import { IMPORTANCIA_COPY as C } from "@/domain/nr1/importancia-copy";
import { driverPriorities, type DriverPriority } from "@/engine/nr1/importancia-empirica-engine";
import { exposuresDe } from "@/lib/nr1/exposicao-q1";
import { leituraDe, type ImportanciaQ1 } from "@/lib/nr1/importancia-q1";
import { NR1_CROSSWALK as R } from "@/mocks/nr1-crosswalk-mock";
import { cn } from "@/lib/utils";

const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);

export function usePrioridades() {
  const exposicao = useExposicaoQ1();
  const importancia = useImportanciaQ1();
  const exposures = useMemo(() => (exposicao.status === "ready" ? exposuresDe(exposicao.exposicao) : []), [exposicao]);
  const imp = importancia.status === "ready" ? importancia.importancia : null;
  const rows = useMemo(() => (imp ? driverPriorities(R, exposures, imp.leitura, imp.lacunas) : []), [imp, exposures]);
  return { exposicao, importancia, rows };
}

function SeloConfianca({ i }: { i: ImportanciaQ1 }) {
  const l = leituraDe(i);
  const demo = i.origem === "demo_sintetica";
  return (
    <div data-importancia-selo={l.selo} data-importancia-origem={i.origem} className="space-y-1.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs">
      <p className="flex flex-wrap items-center gap-2">
        {demo ? <FlaskConical className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> : <Scale className="h-3.5 w-3.5 text-primary" aria-hidden="true" />}
        <span className={cn("rounded px-1.5 py-0.5 font-bold", l.selo === "referencia" ? "bg-muted text-foreground" : "bg-primary text-primary-foreground")}>{C.selo[l.selo]}</span>
        <span className={demo ? "rounded bg-accent px-1.5 py-0.5 font-bold text-accent-foreground" : "font-semibold"}>
          {i.origem === "q1_empirico" ? C.origem.q1_empirico(i.onda, i.fechadaEm) : i.origem === "demo_sintetica" ? C.origem.demo_sintetica : C.origem.referencia}
        </span>
      </p>
      {i.origem === "referencia" && (
        <p className="text-muted-foreground" data-importancia-motivo={i.motivo}>
          {i.motivo === "n_insuficiente" ? C.motivo.n_insuficiente(i.n) : C.motivo[i.motivo]}
        </p>
      )}
      {l.n > 0 && (
        <p className="text-muted-foreground">
          {C.mistura(l.n, l.w)}
          {l.r2 !== null && ` · ${C.r2(l.r2)}`}
        </p>
      )}
      <p className="text-muted-foreground">{C.metodo(l.methodVersion, l.matrixVersion)}</p>
    </div>
  );
}

function Bar({ v }: { v: number | null }) {
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden="true">
      <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.round((v ?? 0) * 100)}%` }} />
    </span>
  );
}

function StateNote({ s }: { s: ImportanciaQ1State }) {
  if (s.status === "loading") return <p role="status" className="text-xs text-muted-foreground">{C.loading}</p>;
  if (s.status !== "ready") return <p role="alert" className="rounded-xl border border-border bg-card px-3 py-2 text-xs text-muted-foreground">{s.message}</p>;
  return null;
}

/** Terceira lente da /matriz. */
export function ImportanciaPainel() {
  const { exposicao, importancia, rows } = usePrioridades();
  const label = new Map(R.drivers.map((d) => [d.id, d.label]));
  const leitura = importancia.status === "ready" ? leituraDe(importancia.importancia) : null;
  const ic = new Map(leitura?.drivers.map((d) => [d.driverId, d.ic]) ?? []);
  const H = C.colunas;
  return (
    <section aria-labelledby="importancia-titulo" className="space-y-3" data-lente-importancia>
      <div>
        <h2 id="importancia-titulo" className="flex items-center gap-2 font-serif text-lg font-semibold">
          <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
          {C.titulo}
        </h2>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted-foreground">{C.sub}</p>
      </div>
      <ExposicaoSelo state={exposicao} />
      <StateNote s={importancia} />
      {importancia.status === "ready" && (
        <>
          <SeloConfianca i={importancia.importancia} />
          <div className="overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[40rem] text-left text-xs">
              <caption className="sr-only">{C.titulo}</caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-3 py-2 font-semibold">{H.driver}</th>
                  <th scope="col" className="px-3 py-2 font-semibold">{H.exposicao}</th>
                  <th scope="col" className="px-3 py-2 font-semibold">{H.importancia}</th>
                  <th scope="col" className="px-3 py-2 font-semibold">{H.lacuna}</th>
                  <th scope="col" className="px-3 py-2 font-semibold">{H.prioridade}</th>
                  <th scope="col" className="px-3 py-2 font-semibold">{H.ic}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const i = ic.get(r.driverId);
                  return (
                    <tr key={r.driverId} data-prioridade-driver={r.driverId} className="border-b border-border/60 align-middle">
                      <th scope="row" className="px-3 py-2 font-semibold">{label.get(r.driverId)}</th>
                      <td className="w-28 px-3 py-2"><Fator v={r.exposicao} vazio={C.semExposicao} /></td>
                      <td className="w-28 px-3 py-2"><Fator v={r.importancia} /></td>
                      <td className="w-28 px-3 py-2"><Fator v={r.lacuna} /></td>
                      <td className="px-3 py-2 font-mono text-sm font-bold tabular-nums">{r.prioridade ?? "—"}</td>
                      <td className="px-3 py-2 font-mono tabular-nums text-muted-foreground">{i ? `${pct(i[0])}–${pct(i[1])}` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground">{C.formula} · {C.lacunaNota}</p>
        </>
      )}
    </section>
  );
}

function Fator({ v, vazio }: { v: number | null; vazio?: string }) {
  if (v === null) return <span className="text-muted-foreground">{vazio ?? "—"}</span>;
  return (
    <span className="flex flex-col gap-1">
      <span className="font-mono tabular-nums">{pct(v)}</span>
      <Bar v={v} />
    </span>
  );
}

/** Faixa dos 3 fatores de um driver (Mundo do Driver). */
export function DriverFatores({ driverId }: { driverId: string }) {
  const { importancia, rows } = usePrioridades();
  const row: DriverPriority | undefined = rows.find((r) => r.driverId === driverId);
  const pos = rows.findIndex((r) => r.driverId === driverId) + 1;
  return (
    <div className="space-y-2" data-driver-fatores={driverId}>
      <p className="text-xs font-semibold">{C.fatores} · {C.formula}</p>
      <StateNote s={importancia} />
      {importancia.status === "ready" && row && (
        <>
          <div className="grid gap-2 sm:grid-cols-4">
            <FatorCard titulo={C.colunas.exposicao} v={row.exposicao} vazio={C.semExposicao} />
            <FatorCard titulo={C.colunas.importancia} v={row.importancia} />
            <FatorCard titulo={C.colunas.lacuna} v={row.lacuna} />
            <div className="rounded-xl border border-primary/40 bg-primary/5 p-3" data-prioridade={row.prioridade ?? ""}>
              <p className="text-[11px] font-semibold text-muted-foreground">{C.colunas.prioridade}</p>
              <p className="font-mono text-xl font-bold tabular-nums">{row.prioridade ?? "—"}</p>
              {row.prioridade !== null && <p className="text-[11px] text-muted-foreground">#{pos} / {rows.length}</p>}
            </div>
          </div>
          <SeloConfianca i={importancia.importancia} />
          <Link
            to={PAINEL_MODULE_ROUTE}
            params={{ modulo: "matriz" }}
            search={((p: Record<string, unknown>) => ({ ...keepPainelSearch(p), lente: "importancia" })) as never}
            data-ver-lente
            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {C.verLente}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </>
      )}
    </div>
  );
}

function FatorCard({ titulo, v, vazio }: { titulo: string; v: number | null; vazio?: string }) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <p className="text-[11px] font-semibold text-muted-foreground">{titulo}</p>
      <div className="mt-1"><Fator v={v} vazio={vazio} /></div>
    </div>
  );
}
