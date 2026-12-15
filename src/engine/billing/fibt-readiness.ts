import { checkInstrumentAllowed, PLAN_CATALOG } from "./plan-engine";
import { isFibtInstrumentGateOpen } from "@/lib/fibt/fibt-pilot-flag";

// Diagnóstico de configuração. Não concede acesso nem substitui as verificações da operação.
export function fibtReadiness(input: {
  plan: string;
  contracted: boolean | null;
  q2: boolean | null;
  pilotEnabled: boolean | null;
  verified: boolean | null;
}) {
  const checks = {
    "Oferta contratada": input.contracted,
    "Plano inclui FIB-T": Object.hasOwn(PLAN_CATALOG, input.plan)
      ? checkInstrumentAllowed(input.plan, "FIB_T").allowed
      : null,
    "Módulo Q2": input.q2,
    "Habilitação FIB-T":
      input.pilotEnabled === null ? null : isFibtInstrumentGateOpen("FIB_T", input.pilotEnabled),
    "Ambiente homologado": input.verified,
  };
  const values = Object.values(checks);
  return {
    checks,
    status: values.includes(false)
      ? "bloqueado"
      : values.every((v) => v === true)
        ? "configuração conferida"
        : "pendente",
  };
}
