import type { IVOResult } from "@/engine/index/ivo-engine";

export function SimulationLimit({ cycles }: { cycles: IVOResult[] }) {
  return (
    <section
      className="min-w-0 space-y-4 rounded-2xl border bg-card p-5"
      aria-label="Cobertura da demonstração"
    >
      <p className="text-sm font-semibold text-primary">Demonstração · dados fictícios</p>
      <h2 className="font-serif text-2xl">Por que a pontuação está indisponível?</h2>
      <p>
        A base do exemplo está incompleta ou não permite comparação. Substituir uma lacuna pelo
        ponto médio da escala poderia alterar a classificação. Por isso, a nota e a tendência ficam
        ocultas.
      </p>
      {cycles.map((c, i) => (
        <div key={c.cycleId + i} className="space-y-2">
          <h3 className="font-semibold">Cobertura · {c.cycleId}</h3>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {c.lenses.map((l) => (
              <li key={l.lensId} className="min-w-0 rounded-xl border p-3 text-sm">
                <p className="font-medium">{l.lensName}</p>
                <p>
                  {l.pillars.filter((p) => p.visible).length} de {l.pillars.length} pilares visíveis
                </p>
                <div className="mt-2 flex gap-1" aria-hidden>
                  {l.pillars.map((p) => (
                    <span
                      key={p.pillarId}
                      className={
                        p.visible
                          ? "h-2 flex-1 rounded bg-primary"
                          : "h-2 flex-1 rounded border border-dashed border-muted-foreground"
                      }
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="text-sm">
        Na reunião, separe o que foi medido, o que foi executado e o que ainda precisa ser avaliado.
      </p>
      <a
        href="/ivo-integral"
        className="inline-flex min-h-11 items-center font-medium text-primary underline focus-visible:ring-2"
      >
        Consultar a cobertura da minha sessão
      </a>
    </section>
  );
}
