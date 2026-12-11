// Central de Implementação · quem pode abrir a Central nesta fase (perfil RH primeiro).
// Função pura, a mesma no cliente (só para não pedir dados à toa) e no servidor (fronteira).
import { perspectiveForRole } from "@/domain/guide/guide-role";

/**
 * RH pelo mesmo mapa do guia (RH_ADMIN, DGP_RH) e CHRO, que o app trata como papel de
 * registro organizacional (`academia-context`). Qualquer outro papel fica de fora.
 */
export function isCentralRole(role: string | null | undefined): boolean {
  if (!role) return false;
  return perspectiveForRole(role) === "rh" || role === "CHRO";
}

export const CENTRAL_DENIED_MESSAGE =
  "Nesta fase, a Central de Implementação está liberada só para o perfil RH. Nenhum dado foi carregado.";
