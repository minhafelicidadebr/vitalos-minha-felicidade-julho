// Liga a referência de atividade de uma edição AFT de texto a uma experiência que já existe na Academia.
// Referência desconhecida → null: o destaque não abre nada em vez de inventar um destino.
/** Experiências existentes da Academia que uma edição AFT de texto pode referenciar. */
export function hrefForActivity(activityRef: string): string | null {
  const [kind, id] = activityRef.split(":");
  if (kind === "ciencia" && (id === "radar-atencao" || id === "plano-se-entao"))
    return `/academia/ciencia?estudo=${id}`;
  return null;
}
