// Central de Implementação · selo de uma capacidade no ambiente atual.
// Sem regra própria de disponibilidade: deriva de `effectiveLevel` (registro do guia).
import { effectiveLevel } from "@/lib/guide/guide-entry";

export type CentralSeal = "Disponível" | "Exemplo educativo" | "Em liberação";

/**
 * "Disponível" só quando o fluxo foi verificado NESTE ambiente; nível demonstrativo é
 * "Exemplo educativo"; todo o resto, inclusive capacidade desconhecida, é "Em liberação".
 */
export function centralSeal(capabilityId: string, environment: string): CentralSeal {
  const level = effectiveLevel(capabilityId, environment);
  if (level === "ambiente") return "Disponível";
  if (level === "demonstrativo") return "Exemplo educativo";
  return "Em liberação";
}
