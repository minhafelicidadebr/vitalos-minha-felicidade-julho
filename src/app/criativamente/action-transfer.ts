import { themes, type DecisionDocument, type ThemeId } from "./decision";

export const demoPlanKey = "vitalos:criativamente:demo-plan:v1";
export const demoPlanHash = "#plano-criativamente";

const limits = {
  title: 120,
  description: 650,
  audience: 120,
  owner: 120,
  timing: 120,
  measure: 650,
  resources: 120,
  caution: 120,
} as const;

type ActionDraft = { [K in keyof typeof limits]: string } & { theme?: ThemeId };

export function actionDraftFromDecision({ proposal, theme }: DecisionDocument): ActionDraft | null {
  if (proposal.kind !== "action") return null;
  return parseActionDraft(JSON.stringify({ ...proposal, theme }));
}

export function parseActionDraft(raw: string | null): ActionDraft | null {
  if (!raw || raw.length > 6000) return null;
  try {
    const input: unknown = JSON.parse(raw);
    if (typeof input !== "object" || input === null) return null;
    const data = input as Partial<ActionDraft>;
    for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
      const value = data[key];
      if (typeof value !== "string" || !value.trim() || value.length > limits[key]) return null;
    }
    const { title, description, audience, owner, timing, measure, resources, caution } =
      data as ActionDraft;
    const theme =
      typeof data.theme === "string" && Object.hasOwn(themes, data.theme) ? data.theme : undefined;
    return {
      title,
      description,
      audience,
      owner,
      timing,
      measure,
      resources,
      caution,
      ...(theme && { theme }),
    };
  } catch {
    return null;
  }
}

export interface ReviewFields {
  owner: string;
  reviewDate: string;
  execution: string;
  outcome: string;
  adjustment: string;
}

export const reviewFields = [
  { key: "owner", label: "Função responsável", prompt: "Exemplo de função. Liderança do turno." },
  {
    key: "reviewDate",
    label: "Data da revisão",
    prompt: "Quando a equipe vai conferir o que aconteceu?",
  },
  {
    key: "execution",
    label: "O que comprova a execução?",
    prompt: "Exemplo. Conferir se os retornos ocorreram no prazo combinado.",
  },
  {
    key: "outcome",
    label: "O que a equipe espera observar?",
    prompt:
      "Exemplo. Em uma nova conversa, verificar se a equipe sabe como e quando receberá retorno.",
  },
  {
    key: "adjustment",
    label: "Quando ajustar ou interromper?",
    prompt: "Exemplo. Rever o canal se parte da equipe continuar sem acesso.",
  },
] as const;

export function displayReviewValue(key: keyof ReviewFields, value: string) {
  if (key !== "reviewDate" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return value.split("-").reverse().join("/");
}

export function actionPlanText(draft: ActionDraft, fields: ReviewFields) {
  const decisions = reviewFields
    .map(({ key, label }) => label + "\n" + displayReviewValue(key, fields[key]))
    .join("\n\n");
  return [
    "VitalOS · Agir · Ficha demonstrativa",
    draft.title,
    "Hipótese para testar\n" + draft.description,
    "Público\n" + draft.audience,
    "Recursos\n" + draft.resources,
    "Cuidado antes de agir\n" + draft.caution,
    decisions,
    "Origem: proposta demonstrativa do Criativamente. Campos de execução e resultado são critérios para uma revisão futura.",
  ].join("\n\n");
}
