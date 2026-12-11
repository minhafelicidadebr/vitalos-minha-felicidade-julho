const sections = {
  preparation: "planejar",
  review: "avaliar",
} as const;

export function Q1ManualLink({ context }: { context: keyof typeof sections }) {
  return (
    <a
      href={`/manuais/nr1-q1-v1.html#${sections[context]}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-4"
    >
      O que a NR-1 pede nesta etapa?
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}
