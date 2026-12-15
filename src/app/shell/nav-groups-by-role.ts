// Navegação orientada à pessoa (alternativa C da auditoria de navegação do Colaborador).
// Muda SÓ a apresentação do menu por papel: rótulo dos grupos, agrupamento visual e rótulo
// exibido de alguns itens. As autorizações continuam vindo de `navForRole` sobre
// `pack.navigation`, e as rotas de `NAV_ROUTES`: nenhum item ganha ou perde acesso aqui.
export type NavGroupDef = {
  id: string;
  label: string;
  hint?: string;
  items: string[];
  /** Exibe os itens na ordem de `items` (senão, na ordem do pack). */
  ordered?: boolean;
};

/** Grupos do ciclo do produto (visão de gestão). Itens fora destes grupos caem em "Mais". */
export const NAV_GROUPS: NavGroupDef[] = [
  {
    id: "medir",
    label: "Medir",
    hint: "Onde a vitalidade está hoje",
    items: ["wave", "waves", "ivo", "q3_demo", "pulses", "espelho", "signals", "trend", "season"],
  },
  {
    id: "agir",
    label: "Agir",
    hint: "O que fazer a seguir",
    items: [
      "devolutiva",
      "priorities",
      "forecast",
      "action_plan",
      "synthesis",
      "copilot",
      "missions",
      "recognition",
      "vitrine",
    ],
  },
  {
    id: "provar",
    label: "Provar",
    hint: "Evidência e certificação",
    items: [
      "impact",
      "experiments",
      "reports",
      "esg_report",
      "certification",
      "cycle_close",
      "cycle_book",
    ],
  },
  {
    id: "estrategico",
    label: "Estratégico",
    hint: "Visão de board e portfólio",
    items: [
      "program",
      "sectors",
      "panorama",
      "benchmark",
      "lupa_da_escuta",
      "esg",
      "fibt",
      "viat",
      "domain_b",
      "matrix",
      "drivers",
    ],
  },
  {
    id: "comunidade",
    label: "Comunidade",
    hint: "Pessoas, forças e cultura",
    items: [
      "academy",
      "q1_technical",
      "review",
      "practice_journal",
      "weekly_loop",
      "expedition",
      "diploma",
      "ambassadorships",
      "lab",
      "ai",
    ],
  },
  {
    id: "confianca",
    label: "Confiança",
    hint: "Método, privacidade e governança",
    items: ["methodology", "privacy", "access", "data_pipeline"],
  },
];

const base = (id: string) => NAV_GROUPS.find((g) => g.id === id)!;
const EVOLUIR = ["season", "diploma", "viat"];

/**
 * Colaborador: o menu fala a língua da pessoa e segue a Matriz IFT
 * (Meu bem-estar ≈ Mensurar, Aprender ≈ Educar, Agir ≈ Transformar, Evoluir = Evoluir).
 */
const COLABORADOR_GROUPS: NavGroupDef[] = [
  {
    id: "medir",
    label: "Meu bem-estar",
    hint: "Como você e a comunidade estão",
    items: base("medir").items.filter((i) => !EVOLUIR.includes(i)),
  },
  {
    id: "agir",
    label: "Agir",
    hint: "Devolutiva, missões e reconhecimento",
    items: base("agir").items,
  },
  {
    id: "comunidade",
    label: "Aprender",
    hint: "Academia, prática e comunidade",
    items: base("comunidade").items.filter((i) => !EVOLUIR.includes(i)),
    ordered: true,
  },
  {
    id: "evoluir",
    label: "Evoluir",
    hint: "Seu percurso no ciclo",
    items: EVOLUIR,
    ordered: true,
  },
  // Sem itens visíveis ao Colaborador hoje; ficam para que nada caia em "Mais" se o pack mudar.
  base("provar"),
  { ...base("estrategico"), items: base("estrategico").items.filter((i) => !EVOLUIR.includes(i)) },
  base("confianca"),
];

const COLABORADOR_ITEM_LABELS: Record<string, string> = {
  expedition: "Desafios da equipe",
  ai: "FlorêncIA",
};

export function navGroupsForRole(roleId: string | null | undefined): NavGroupDef[] {
  return roleId === "COLABORADOR" ? COLABORADOR_GROUPS : NAV_GROUPS;
}

/** Itens visíveis do grupo, na ordem do grupo quando ele pede. Não filtra permissão. */
export function itemsOfGroup<T extends { id: string }>(group: NavGroupDef, visible: T[]): T[] {
  const inGroup = visible.filter((v) => group.items.includes(v.id));
  return group.ordered
    ? inGroup.sort((a, b) => group.items.indexOf(a.id) - group.items.indexOf(b.id))
    : inGroup;
}

/** Rótulo exibido do item para o papel; sem sobrescrita, vale o rótulo do pack. */
export function navItemLabel(roleId: string | null | undefined, id: string, packLabel: string) {
  return (roleId === "COLABORADOR" && COLABORADOR_ITEM_LABELS[id]) || packLabel;
}

/** Âncora da seção do Cine TED (Mapa de Descobertas) dentro da página da Academia. */
export const CINE_TED_ANCHOR = "cine-ted";

export type NavLinkItem = { id: string; label: string; to?: string; hash?: string };

/**
 * Atalhos de apresentação dentro de um grupo: apontam para uma seção de uma página que o
 * papel JÁ vê (âncora), nunca para rota nova. Hoje: "Cine TED" logo após a Academia, em
 * Aprender, só para o Colaborador e só se a Academia estiver visível para ele.
 */
export function withSectionLinks<T extends NavLinkItem>(
  roleId: string | null | undefined,
  groupId: string,
  items: T[],
): (NavLinkItem & { to: string })[] {
  const links = items.filter((i): i is T & { to: string } => Boolean(i.to));
  if (roleId !== "COLABORADOR" || groupId !== "comunidade") return links;
  const academy = links.findIndex((i) => i.id === "academy");
  if (academy < 0) return links;
  const cine = { id: "cine-ted", label: "Cine TED", to: links[academy]!.to, hash: CINE_TED_ANCHOR };
  return [...links.slice(0, academy + 1), cine, ...links.slice(academy + 1)];
}
