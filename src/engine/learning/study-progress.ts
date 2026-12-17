// Progresso, próxima ação e recomendação explicável para estudos da Academia.
// Puro e setor-agnóstico: não importa de src/domain. O conteúdo chega por parâmetro.
// O progresso é aprendizagem individual no navegador; nunca vira índice, XP ou avaliação de pessoa.

export const STUDY_PROGRESS_VERSION = 1 as const;

export interface ActivityProgress {
  step: number;
  choices: Record<string, string>;
  completedAt: string | null;
  reviewDueAt: string | null;
  transferOk: boolean | null;
  updatedAt: string;
}

export interface ProgressDoc {
  v: typeof STUDY_PROGRESS_VERSION;
  activities: Record<string, ActivityProgress>;
}

export type LoadNotice = "ok" | "empty" | "legacy" | "invalid" | "unavailable";

export const EMPTY_PROGRESS: ProgressDoc = { v: STUDY_PROGRESS_VERSION, activities: {} };

/** Chave por escopo (organização + papel, ou demonstração + papel) para não misturar perfis. */
export function progressKey(scope: string): string {
  const safe = scope.replace(/[^a-zA-Z0-9:_-]/g, "_").slice(0, 120);
  return `vitalos:academia:ciencia:v${STUDY_PROGRESS_VERSION}:${safe}`;
}

function isActivity(value: unknown): value is ActivityProgress {
  if (!value || typeof value !== "object") return false;
  const a = value as Record<string, unknown>;
  const isDateOrNull = (x: unknown) =>
    x === null || (typeof x === "string" && !Number.isNaN(Date.parse(x)));
  return (
    Number.isInteger(a.step) &&
    (a.step as number) >= 0 &&
    (a.step as number) < 50 &&
    !!a.choices &&
    typeof a.choices === "object" &&
    Object.values(a.choices as object).every((c) => typeof c === "string") &&
    isDateOrNull(a.completedAt) &&
    isDateOrNull(a.reviewDueAt) &&
    (a.transferOk === null || typeof a.transferOk === "boolean") &&
    typeof a.updatedAt === "string"
  );
}

/**
 * Lê o documento salvo. Registros de outra versão ou malformados não são aproveitados:
 * o progresso recomeça e o motivo volta em `notice` para a interface explicar.
 * Atividades desconhecidas (ids fora do catálogo atual) são descartadas.
 */
export function parseProgress(
  raw: string | null,
  knownIds: readonly string[],
): { doc: ProgressDoc; notice: LoadNotice } {
  if (raw === null || raw === "") return { doc: EMPTY_PROGRESS, notice: "empty" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { doc: EMPTY_PROGRESS, notice: "invalid" };
  }
  if (!parsed || typeof parsed !== "object") return { doc: EMPTY_PROGRESS, notice: "invalid" };
  const p = parsed as Record<string, unknown>;
  if (p.v !== STUDY_PROGRESS_VERSION) return { doc: EMPTY_PROGRESS, notice: "legacy" };
  if (!p.activities || typeof p.activities !== "object")
    return { doc: EMPTY_PROGRESS, notice: "invalid" };
  const activities: Record<string, ActivityProgress> = {};
  for (const id of knownIds) {
    const a = (p.activities as Record<string, unknown>)[id];
    if (a === undefined) continue;
    if (!isActivity(a)) return { doc: EMPTY_PROGRESS, notice: "invalid" };
    activities[id] = a;
  }
  return { doc: { v: STUDY_PROGRESS_VERSION, activities }, notice: "ok" };
}

export function updateActivity(
  doc: ProgressDoc,
  id: string,
  patch: Partial<Omit<ActivityProgress, "updatedAt">>,
  now: Date,
): ProgressDoc {
  const prev: ActivityProgress = doc.activities[id] ?? {
    step: 0,
    choices: {},
    completedAt: null,
    reviewDueAt: null,
    transferOk: null,
    updatedAt: now.toISOString(),
  };
  return {
    v: STUDY_PROGRESS_VERSION,
    activities: {
      ...doc.activities,
      [id]: {
        ...prev,
        ...patch,
        choices: { ...prev.choices, ...(patch.choices ?? {}) },
        updatedAt: now.toISOString(),
      },
    },
  };
}

/** Marca a atividade como concluída e agenda a revisão de transferência (padrão: 1 dia, como o SM-2 inicial). */
export function completeActivity(
  doc: ProgressDoc,
  id: string,
  now: Date,
  reviewAfterDays = 1,
): ProgressDoc {
  const due = new Date(now.getTime() + reviewAfterDays * 86_400_000).toISOString();
  return updateActivity(
    doc,
    id,
    { completedAt: now.toISOString(), reviewDueAt: due, transferOk: null },
    now,
  );
}

export type NextActionKind = "review_due" | "in_progress" | "revisit" | "suggestion";

export interface NextAction {
  kind: NextActionKind;
  activityId: string;
  step: number;
  label: string;
  scheduledReviewAt: string | null;
}

const KIND_LABEL: Record<NextActionKind, string> = {
  review_due: "Fazer a revisão",
  in_progress: "Retomar de onde parou",
  revisit: "Revisitar a prática",
  suggestion: "Começar",
};

/**
 * Uma ação principal, nesta ordem: revisão disponível → atividade iniciada → prática a revisitar
 * → sugestão inicial. Empates seguem a ordem do catálogo (estável).
 */
export function nextAction(
  doc: ProgressDoc,
  orderedIds: readonly string[],
  now: Date,
  suggestionId: string | null,
): NextAction | null {
  const entries = orderedIds
    .map((id) => [id, doc.activities[id]] as const)
    .filter((e): e is readonly [string, ActivityProgress] => !!e[1]);
  const t = now.getTime();
  const pick = (kind: NextActionKind, id: string, step: number): NextAction => ({
    kind,
    activityId: id,
    step,
    label: KIND_LABEL[kind],
    scheduledReviewAt: upcomingReview(doc, orderedIds, now),
  });
  const due = entries.find(
    ([, a]) =>
      a.completedAt && a.transferOk === null && a.reviewDueAt && Date.parse(a.reviewDueAt) <= t,
  );
  if (due) return pick("review_due", due[0], due[1].step);
  const started = entries.find(([, a]) => !a.completedAt && a.step > 0);
  if (started) return pick("in_progress", started[0], started[1].step);
  const revisit = entries.find(([, a]) => a.completedAt && a.transferOk === false);
  if (revisit) return pick("revisit", revisit[0], revisit[1].step);
  const fresh =
    (suggestionId && !doc.activities[suggestionId]?.completedAt && suggestionId) ||
    orderedIds.find((id) => !doc.activities[id]?.completedAt) ||
    null;
  return fresh ? pick("suggestion", fresh, 0) : null;
}

/** Próxima revisão ainda não vencida (para dizer "Revisão em …" quando nada está pendente). */
export function upcomingReview(doc: ProgressDoc, ids: readonly string[], now: Date): string | null {
  const t = now.getTime();
  const dates = ids
    .map((id) => doc.activities[id])
    .filter(
      (a) =>
        a?.completedAt && a.transferOk === null && a.reviewDueAt && Date.parse(a.reviewDueAt) > t,
    )
    .map((a) => a!.reviewDueAt!)
    .sort();
  return dates[0] ?? null;
}

// ─── Recomendação explicável ────────────────────────────────────────────────
export interface RecommendableItem {
  id: string;
  title: string;
  theme: string;
  competency: string;
  audience: readonly string[];
}

export type RecommendationBasis = "tema_escolhido" | "sinal_autorizado" | "sugestao_editorial";

export interface StudyRecommendation {
  itemId: string;
  basis: RecommendationBasis;
  reasons: string[];
}

/**
 * Curadoria determinística por tema e papel. Elegível = público inclui o papel (ou papel desconhecido).
 * Ordem: relação editorial direta com o tema → adequação ao papel → ordem do catálogo.
 */
export function recommendByTheme(
  items: readonly RecommendableItem[],
  theme: { id: string; label: string; rationale: string } | null,
  role: string | null,
): StudyRecommendation | null {
  const eligible = items.filter((i) => !role || i.audience.includes(role));
  if (!eligible.length) return null;
  const scored = eligible
    .map((item, index) => ({
      item,
      index,
      themeHit: theme && item.theme === theme.id ? 1 : 0,
      roleHit: role && item.audience.includes(role) ? 1 : 0,
    }))
    .sort((a, b) => b.themeHit - a.themeHit || b.roleHit - a.roleHit || a.index - b.index);
  const top = scored[0]!;
  if (theme && top.themeHit) {
    return {
      itemId: top.item.id,
      basis: "tema_escolhido",
      reasons: [
        `Você escolheu “${theme.label}”. ${theme.rationale}`,
        `Competência: ${top.item.competency}.`,
      ],
    };
  }
  return {
    itemId: top.item.id,
    basis: "sugestao_editorial",
    reasons: ["Sugestão editorial para começar: o primeiro estudo do ciclo adequado ao seu papel."],
  };
}

// ─── Contrato futuro com mensuração (demonstrado com dados sintéticos) ──────
// origem autorizada → tema → competência → atividade → justificativa → revisão
export interface AuthorizedSignal {
  origin: string;
  synthetic: boolean;
  publishable: boolean;
  eligibleRoles: readonly string[];
  theme: string;
  verifiableLink: string | null;
}

export interface InstitutionalRecommendation extends StudyRecommendation {
  chain: {
    origin: string;
    theme: string;
    competency: string;
    activity: string;
    justification: string;
    review: string;
  } | null;
  note: string;
}

export function recommendFromSignal(
  items: readonly RecommendableItem[],
  signal: AuthorizedSignal | null,
  role: string | null,
  reviewHint: string,
): InstitutionalRecommendation | null {
  const usable =
    signal &&
    signal.publishable &&
    !!signal.verifiableLink &&
    !!role &&
    signal.eligibleRoles.includes(role) &&
    items.some((i) => i.theme === signal.theme && i.audience.includes(role));
  if (!usable) {
    const fallback = recommendByTheme(items, null, role);
    return fallback
      ? {
          ...fallback,
          chain: null,
          note: "Sem leitura autorizada utilizável para o seu papel: esta é uma sugestão editorial, não uma leitura da sua organização. Você pode explorar o catálogo livremente.",
        }
      : null;
  }
  const item = items.find((i) => i.theme === signal.theme && i.audience.includes(role))!;
  return {
    itemId: item.id,
    basis: "sinal_autorizado",
    reasons: [
      `Ligado a ${signal.origin}${signal.synthetic ? " (dado sintético de demonstração)" : ""}.`,
      `Competência: ${item.competency}.`,
    ],
    chain: {
      origin: signal.origin + (signal.synthetic ? " · sintético" : ""),
      theme: signal.theme,
      competency: item.competency,
      activity: item.title,
      justification: `O tema do recorte publicado tem vínculo verificável (${signal.verifiableLink}) com esta atividade.`,
      review: reviewHint,
    },
    note: "Recomendação educacional: não prevê efeito na equipe nem na organização.",
  };
}
