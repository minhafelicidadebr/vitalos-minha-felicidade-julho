import { playbookDrivers, playbookEdition } from "@/app/academia/playbook-drivers";
import type { PartnerFront } from "./partner-network-demo";
import { CLAIM_REGISTRY, EVIDENCE_REGISTRY } from "@/domain/evidence/registries";
import { findClaimForContext } from "@/engine/evidence/passport-engine";

export const stages = [
  "Recebido",
  "Escopo esclarecido",
  "Opções selecionadas",
  "Disponibilidade confirmada",
  "Responsabilidades combinadas",
  "Formalizado no ensaio",
] as const;
export type Actor = "Cliente" | "Gestão IFT" | "Parceiro";
export type RequestData = {
  origin: "Cliente" | "Gestão IFT";
  scope: string;
  offers: string[];
  share: boolean;
  capacity?: string;
  owner?: string;
  availability?: string;
};
export type Ticket = RequestData & { history: string[] };
export function submit(queue: Ticket[], role: Actor, data: RequestData): Ticket[] {
  if (
    role !== data.origin ||
    !data.scope.trim() ||
    (role === "Gestão IFT" &&
      ![data.owner, data.capacity, data.availability].every((v) => v?.trim()))
  )
    return queue;
  const key = (item: RequestData) =>
    JSON.stringify([
      item.origin,
      item.scope,
      [...item.offers].sort(),
      item.share,
      item.owner,
      item.capacity,
      item.availability,
    ]);
  if (queue.some((existing) => key(existing) === key(data))) return queue;
  return [...queue, { ...data, history: [stages[0]] }];
}
export function advance(
  ticket: Ticket,
  role: Actor,
  availableIds: string[],
  available: boolean,
): Ticket {
  if (role !== "Gestão IFT" || ticket.history.at(-1) === stages.at(-1)) return ticket;
  const blocked = "Sem cobertura · rever opções";
  const index = ticket.history.filter((x) => x !== blocked).length;
  const next =
    !available || ticket.offers.some((id) => !availableIds.includes(id)) ? blocked : stages[index];
  return next && next !== ticket.history.at(-1)
    ? { ...ticket, history: [...ticket.history, next] }
    : ticket;
}

const lenses: Record<PartnerFront, [string, string]> = {
  Mensurar: ["workload-pressures", "FIB · Uso do tempo · ODS 8"],
  Educar: ["support", "PERMA-V · Relações · VIA · Inteligência social"],
  Transformar: ["operational-design", "ODS 8 · Trabalho decente"],
  Evoluir: ["trust", "FIB · Governança · VIA · Justiça"],
};
export function context(front: PartnerFront) {
  const [id, lens] = lenses[front];
  const driver = playbookDrivers.find((item) => item.id === id);
  return { source: playbookEdition.label, lens, driver: driver?.title, question: driver?.q1 };
}

// Educational passport for a synthetic HR reader. Never a recommendation based on scores.

export function educationalReference(offerId: string) {
  if (offerId !== "design" || !EVIDENCE_REGISTRY.frozen || !CLAIM_REGISTRY.frozen) return null;
  const study = EVIDENCE_REGISTRY.studies.find((s) => s.study_id === "MGT-005");
  if (!study) return null;
  const claim = findClaimForContext(EVIDENCE_REGISTRY, CLAIM_REGISTRY, study, {
    role: "rh",
    segment: "enterprise",
    intendedUse: "explain_mechanism",
    targetContext: "evidencia-passaporte",
  });
  return claim
    ? { id: claim.claim_id, text: claim.safe_claim, version: EVIDENCE_REGISTRY.version }
    : null;
}

export const categories = {
  general: "Serviço ou produto · revisar categoria e termo comercial",
  regulated: "Atividade regulada · analisar serviço efetivo e regras do conselho antes da proposta",
  psychology: "Encaminhamento em psicologia · excluído de qualquer remuneração",
} as const;
