export const demoOfferDraftKey = "vitalos:criativamente:demo-offer:v1";
export const demoOfferDraftHash = "#rascunho-criativamente";

export const benefitDestinations = [
  "Cuidar de mim",
  "Cuidar de alguém",
  "Cuidar de nós",
  "Cuidar da sociedade",
] as const;
export type OfferDestination = (typeof benefitDestinations)[number];

export interface DemoOfferDraft {
  title: string;
  description: string;
  audience: string;
  destination: OfferDestination;
}

export const demoOfferLimits = { title: 100, description: 350, audience: 120 } as const;

export function parseDemoOfferDraft(raw: string | null): DemoOfferDraft | null {
  if (raw === null || raw.length > 5000) return null;
  try {
    const draft: unknown = JSON.parse(raw);
    if (typeof draft !== "object" || draft === null) return null;
    const { title, description, audience, destination } = draft as Partial<DemoOfferDraft>;
    if (typeof title !== "string" || !title.trim() || title.length > demoOfferLimits.title)
      return null;
    if (
      typeof description !== "string" ||
      !description.trim() ||
      description.length > demoOfferLimits.description
    )
      return null;
    if (
      typeof audience !== "string" ||
      !audience.trim() ||
      audience.length > demoOfferLimits.audience
    )
      return null;
    if (!destination || !benefitDestinations.includes(destination)) return null;
    return { title, description, audience, destination };
  } catch {
    return null;
  }
}
