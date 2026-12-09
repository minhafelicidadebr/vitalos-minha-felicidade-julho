// Onda 1 NR-1 · quem vê o quê no rascunho. O papel vem SEMPRE do servidor (perfil da sessão);
// o cliente não escolhe papel nem seção. Papel fora dos três do GRO não abre o rascunho.

import type { CoverageResult } from "@/engine/nr1/coverage-engine";
import type { InventoryDraft } from "@/engine/nr1/inventory-draft-engine";
import type { SentinelPublication, SentinelResult } from "@/engine/nr1/sentinel-triage-engine";
import type { GroRole, Q1Projection } from "@/domain/survey/q1-formative-feedback";

export type Onda1Section = "devolutiva" | "adesao" | "inventario" | "fatores" | "triagem" | "criterios";

/** Perfil da organização → papel do GRO nesta tela. RH_ADMIN fica fora até decisão (pendência P-E5-02). */
export const ONDA1_PROFILE_AUDIENCE: Readonly<Record<string, GroRole>> = {
  COLABORADOR: "trabalhador",
  LIDER_EQUIPE: "lideranca",
  SST_PROFISSIONAL: "sst",
};

export const ONDA1_SECTIONS: Readonly<Record<GroRole, readonly Onda1Section[]>> = {
  // Trabalhador: só a devolutiva do grupo e como participar. Nenhuma contagem, adesão ou inventário.
  trabalhador: ["devolutiva"],
  // Liderança: devolutiva e adesão por grupo (com supressão). Sem inventário, quadro ou triagem.
  lideranca: ["devolutiva", "adesao"],
  // SST: conduz o inventário; vê a triagem protegida sintética e os critérios.
  sst: ["devolutiva", "adesao", "inventario", "fatores", "triagem", "criterios"],
};

export function onda1AudienceFor(profileRole: string | null | undefined): GroRole | null {
  return (profileRole && ONDA1_PROFILE_AUDIENCE[profileRole]) || null;
}

/** Resposta do servidor: só as seções do papel, já agregadas e suprimidas. */
export interface Onda1RoleView {
  audience: GroRole;
  sections: Onda1Section[];
  feedback: Q1Projection;
  groupLabel?: Record<string, string>;
  coverage?: CoverageResult;
  inventory?: {
    draft: InventoryDraft;
    groups: Array<{ groupId: string; visible: boolean }>;
    dimensionLabel: Record<string, string>;
    driverLabel: Record<string, string>;
  };
  sentinel?: { scenario: "base" | "diferenca"; publication: SentinelPublication; result: SentinelResult | null };
}
