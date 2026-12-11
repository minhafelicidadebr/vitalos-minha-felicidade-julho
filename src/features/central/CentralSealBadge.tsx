import type { CentralSeal } from "@/lib/central/central-seal";

const STYLE: Record<CentralSeal, string> = {
  Disponível: "border-primary/40 bg-primary/10 text-primary",
  "Exemplo educativo": "border-dashed border-muted-foreground/60 bg-muted text-muted-foreground",
  "Em liberação": "border-accent/60 bg-accent/15 text-foreground",
};

/** Selo textual: a cor só reforça, o texto carrega o sentido. */
export function CentralSealBadge({ seal }: { seal: CentralSeal }) {
  return (
    <span className={`inline-flex max-w-full items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STYLE[seal]}`}>
      {seal}
    </span>
  );
}
