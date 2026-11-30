// Papel efetivo (sessão institucional ou persona de demonstração) → perfil dos casos da Academia.
// Puro: não concede acesso, só escolhe o ponto de partida do estudo. Sem papel resolvido, nada é presumido.
import type { LabRole } from "./DecisionLab";

const MAP: Record<string, LabRole> = {
  RH_ADMIN: "rh",
  CHRO: "rh",
  SST_PROFISSIONAL: "sst",
  CIPA_MEMBRO: "sst",
  LIDER_EQUIPE: "lideranca",
  COLABORADOR: "colaborador",
  EMBAIXADOR: "colaborador",
  C_LEVEL: "gestor",
  HOLDING_ADMIN: "gestor",
  GESTOR_CARTEIRA: "gestor",
};

export function labRoleForEffectiveRole(roleId: string | null | undefined): LabRole | null {
  return (roleId && MAP[roleId]) || null;
}
