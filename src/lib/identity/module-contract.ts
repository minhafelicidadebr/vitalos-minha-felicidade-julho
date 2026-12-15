import { z } from "zod";
export const moduleSchema = z.enum(["Q1", "Q2"]);
export type EnterpriseModule = z.infer<typeof moduleSchema>;
// Licenças que a plataforma concede pelo painel de módulos. AFT (Academia Felicidade para Todos)
// não é instrumento de medição: não entra em moduleSchema nem nos gates de onda (checkInstrument).
// O banco só aceita 'AFT' depois da migration 20261215120000_aft_curation; antes dela, o pedido
// falha fechado com MODULE_MESSAGES.aft_pending.
export const licenseModuleSchema = z.enum(["Q1", "Q2", "AFT"]);
export type LicenseModule = z.infer<typeof licenseModuleSchema>;
export const PANEL_MODULES: readonly LicenseModule[] = ["Q1", "Q2", "AFT"];
export const MODULE_LABELS: Record<LicenseModule, string> = {
  Q1: "Q1 · COPSOQ",
  Q2: "Q2 · FIB-T",
  AFT: "AFT · Academia Felicidade para Todos",
};
export const moduleSchemas = {
  list: z.object({ accessToken: z.string().min(10) }).strict(),
  change: z
    .object({
      accessToken: z.string().min(10),
      organizationId: z.string().uuid(),
      module: licenseModuleSchema,
      enabled: z.boolean(),
      expectedRevision: z.number().int().min(0),
      requestId: z.string().uuid(),
    })
    .strict(),
};
export interface ModuleState {
  module: LicenseModule;
  enabled: boolean;
  revision: number;
  updated_at?: string;
  updated_by?: string;
}
export const MODULE_MESSAGES = {
  disabled: "Módulo não habilitado para esta empresa. Contate a plataforma.",
  unavailable:
    "Não foi possível verificar a habilitação. Nenhum dado foi liberado. Tente novamente.",
  method_pending:
    "Q1 habilitado. Versão brasileira aprovada; falta comprovar a correspondência com o instrumento servido. Coleta e resultados bloqueados.",
  forbidden: "Esta operação exige autoridade da plataforma.",
  revision_conflict: "A habilitação mudou em outra sessão. Atualize antes de tentar novamente.",
  request_conflict: "Este pedido já foi usado com outro conteúdo.",
  aft_pending:
    "Este ambiente ainda não aceita a licença AFT: a estrutura da curadoria não foi aplicada aqui. Nada foi alterado.",
};
