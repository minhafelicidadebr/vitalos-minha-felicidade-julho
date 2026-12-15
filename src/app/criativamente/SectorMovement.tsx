import { ChartNoAxesCombined } from "lucide-react";

const sectors = [
  {
    name: "Atendimento · turno diurno",
    completed: 18,
    eligible: 24,
    opportunities: 3,
    delivered: 2,
  },
  {
    name: "Atendimento · turno noturno",
    completed: 8,
    eligible: 24,
    opportunities: 1,
    delivered: 1,
  },
];

export function SectorMovement() {
  return (
    <details className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <summary className="min-h-11 cursor-pointer font-serif text-xl focus-visible:outline-2 focus-visible:outline-primary">
        <ChartNoAxesCombined className="mr-2 inline text-primary" aria-hidden size={20} />
        Movimento por setor
      </summary>
      <p className="mb-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Demonstração · Ciclo fictício de quatro semanas. A taxa mostra quem concluiu pelo menos uma
        atividade entre as pessoas elegíveis.
      </p>
      <ul className="grid gap-3 md:grid-cols-2">
        {sectors.map((sector) => {
          const rate = Math.round((sector.completed / sector.eligible) * 100);
          return (
            <li
              key={sector.name}
              className="min-w-0 space-y-2 rounded-xl border border-border bg-background p-4"
            >
              <h3 className="font-semibold">{sector.name}</h3>
              <p className="text-sm">
                <strong>{rate}% de conclusão</strong> · {sector.completed} de {sector.eligible}{" "}
                pessoas elegíveis
              </p>
              <progress
                className="h-2 w-full accent-primary"
                aria-label={sector.name + " · taxa de conclusão"}
                value={rate}
                max={100}
              />
              <p className="text-sm text-muted-foreground">
                {sector.opportunities}{" "}
                {sector.opportunities === 1 ? "oportunidade oferecida" : "oportunidades oferecidas"}{" "}
                · {sector.delivered}{" "}
                {sector.delivered === 1 ? "entrega confirmada" : "entregas confirmadas"}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm">
        O turno noturno teve menos oportunidades. Confirme os horários disponíveis e as condições de
        acesso antes de interpretar a diferença de conclusão.
      </p>
    </details>
  );
}
