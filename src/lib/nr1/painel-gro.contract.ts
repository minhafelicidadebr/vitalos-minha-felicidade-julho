// Painel do Ciclo GRO · contrato ÚNICO da resposta do servidor (D2.1).
// Objetos estritos: campo fora do contrato = resposta bloqueada no servidor. O estado `protegido`
// não tem campo de valor (I1); adesão só sai em faixa ou percentual após o encerramento (I4).
import { z } from "zod";

const int = z.number().int().nonnegative();
const situacao = z.enum(["diferencial", "ja_fazemos", "parcial", "lacuna"]);

export const KpiValueSchema = z.union([
  z.object({ kind: z.literal("ciclo"), cycleKey: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/), coleta: z.enum(["bloqueada", "aberta", "encerrada"]) }).strict(),
  z.object({ kind: z.literal("contagem"), value: int, of: int.nullable() }).strict(),
  z.object({ kind: z.literal("faixa"), min: int.max(80), max: int.max(100) }).strict().refine((f) => f.max - f.min === 20 && f.min % 20 === 0, "faixa fora da régua de 20 pontos"),
  z.object({ kind: z.literal("percentual"), value: int.max(100) }).strict(),
  z.object({ kind: z.literal("estado"), estado: z.enum(["sem_coleta", "aguardando_rt", "criterio_desconhecido", "nao_emitido"]) }).strict(),
  z.object({ kind: z.literal("protegido") }).strict(),
]);

const semLastro = z.enum(["nao_emitido", "aguardando_rt", "criterio_desconhecido"]);
const riskLevel = z.enum(["baixo", "moderado", "alto", "critico"]);

export const MaturidadeSchema = z
  .object({
    ruleId: z.string(),
    ramos: z.array(z.object({ ramo: int, total: int, comEvidencia: int, parcial: int }).strict()),
    nivel: int.min(1).max(5),
    percentual: int.max(100),
    comeceFolha: z.string().nullable(),
  })
  .strict();

export const AuditEntrySchema = z
  .object({
    kind: z.enum(["inventario", "plano", "transparencia", "criterios"]),
    version: int,
    status: z.enum(["assinado", "rascunho"]),
    emittedAt: z.string().nullable(),
    sha: z.string().regex(/^[a-f0-9]{12}$/).nullable(),
    signatures: z.array(z.object({ role: z.enum(["organizacao", "rt"]), signedAt: z.string().nullable() }).strict()),
  })
  .strict();

// W6 · marca de eficácia: só o rótulo, o delta agregado em pontos e o motivo — nada por pessoa.
const Eficacia = z
  .object({
    marca: z.enum(["eficaz", "sem_efeito", "inconclusiva"]),
    delta: z.number().int().min(-100).max(100).nullable(),
    motivo: z.enum(["sem_ciclo_posterior", "sem_linha_de_base", "dimensao_protegida"]).nullable(),
  })
  .strict();

export const FrentesSchema = z.union([
  z.object({ estado: z.literal("ok"), itens: z.array(z.object({ dimensionId: z.string(), driverId: z.string(), riskLevel, grupo: z.string().max(120), acoes: int.min(0), eficacia: Eficacia.optional() }).strict()).max(3) }).strict(),
  z.object({ estado: semLastro }).strict(),
]);

export const DriverSchema = z.union([
  z.object({
    estado: z.literal("ok"),
    driverId: z.string(),
    topDimensionId: z.string().nullable(),
    prioritario: z.boolean(),
    matrixVersion: z.string(),
    eficacia: z.array(Eficacia.extend({ dimensionId: z.string() }).strict()).max(12).optional(),
  }).strict(),
  z.object({ estado: z.union([semLastro, z.literal("sem_exposicao")]) }).strict(),
]);

export const PainelGroViewSchema = z
  .object({
    modo: z.enum(["real", "demonstracao"]),
    audience: z.enum(["rh", "sst_designado", "executivo"]),
    /** Só RH e SST designado gravam, e só no caminho real. Executivo e demonstração: leitura. */
    podeGravar: z.boolean(),
    cycleKey: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/),
    referenceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    orgName: z.string().max(200).nullable(),
    /** Aviso de origem do conteúdo (ex.: documentos montados da base sintética da Onda 1). */
    notice: z.string().max(400).nullable(),
    kpis: z
      .object({ ciclo: KpiValueSchema, adesao: KpiValueSchema, fatores: KpiValueSchema, medidas: KpiValueSchema, documentos: KpiValueSchema })
      .strict(),
    journey: z.array(z.object({ id: z.string(), registro: z.enum(["feito", "pendente", "a_fazer"]), cobertura: situacao }).strict()).length(7),
    priority: z.discriminatedUnion("kind", [
      z.object({ kind: z.literal("registro"), stepId: z.string() }).strict(),
      z.object({ kind: z.literal("folha"), folha: z.string(), fatias: z.array(z.string()) }).strict(),
      z.object({ kind: z.literal("nenhuma") }).strict(),
    ]),
    maturidade: MaturidadeSchema,
    auditoria: z.array(AuditEntrySchema).max(12),
    frentes: FrentesSchema,
    driver: DriverSchema,
    safeguards: z
      .object({
        kMin: int.min(5),
        ids: z.array(z.enum(["k_anonimato", "dominios_separados", "sentinela_sem_numero", "rt_assina_risco"])),
      })
      .strict(),
  })
  .strict();

export type PainelGroView = z.infer<typeof PainelGroViewSchema>;
export type PainelKpiValue = z.infer<typeof KpiValueSchema>;
export type PainelFrentes = z.infer<typeof FrentesSchema>;
export type PainelDriver = z.infer<typeof DriverSchema>;

export type PainelGroOutcome =
  | { ok: true; view: PainelGroView }
  | { ok: false; category: "unavailable" | "unauthenticated" | "forbidden" | "module_disabled" | "not_designated" | "backend"; error: string };
