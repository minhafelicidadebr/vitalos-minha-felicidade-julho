export const partnerFronts = ["Mensurar", "Educar", "Transformar", "Evoluir"] as const;
export type PartnerFront = (typeof partnerFronts)[number];
export type PartnerKind = "PF" | "PJ";

export type PartnerOffer = {
  id: string;
  name: string;
  kind: PartnerKind;
  title: string;
  front: PartnerFront;
  modality: string;
  outcome: string;
  area: string;
};

export const referenceOffers: readonly PartnerOffer[] = [
  {
    id: "q1",
    name: "Núcleo de Prevenção",
    kind: "PJ",
    title: "Preparação técnica do Q1",
    front: "Mensurar",
    modality: "Híbrido",
    area: "SST e organização do trabalho",
    outcome: "Roteiro de observação do trabalho e plano de avaliação das condições de trabalho.",
  },
  {
    id: "education",
    name: "Facilitadora de aprendizagem",
    kind: "PF",
    title: "Oficina de escuta para lideranças",
    front: "Educar",
    modality: "Online",
    area: "PERMA-V · Relações",
    outcome: "Prática guiada com estudo de caso e roteiro de devolutiva.",
  },
  {
    id: "design",
    name: "Estúdio de Organização do Trabalho",
    kind: "PJ",
    title: "Redesenho de fluxos e prioridades",
    front: "Transformar",
    modality: "Híbrido",
    area: "Playbook · Desenho do trabalho",
    outcome: "Proposta de mudança com responsáveis, prazo e indicador de execução.",
  },
  {
    id: "review",
    name: "Facilitador de melhoria contínua",
    kind: "PF",
    title: "Revisão da execução com a equipe",
    front: "Evoluir",
    modality: "Presencial",
    area: "FIB · Governança e escuta",
    outcome: "Síntese da execução e próximos ajustes, validados com a organização.",
  },
];

export type PartnerApplication = {
  offer: PartnerOffer;
  requiresCredential: boolean;
  status: "submitted" | "changes" | "approved" | "published" | "suspended";
};

type ReviewAction = "request-changes" | "approve" | "publish" | "suspend";

export function reviewDemoApplication(
  application: PartnerApplication,
  action: ReviewAction,
  credentialConfirmed = false,
): PartnerApplication {
  const { status, requiresCredential } = application;
  if (status === "submitted" && action === "request-changes")
    return { ...application, status: "changes" };
  if (
    status === "submitted" &&
    action === "approve" &&
    (!requiresCredential || credentialConfirmed)
  ) {
    return { ...application, status: "approved" };
  }
  if (status === "approved" && action === "publish") return { ...application, status: "published" };
  if (status === "published" && action === "suspend")
    return { ...application, status: "suspended" };
  return application;
}
