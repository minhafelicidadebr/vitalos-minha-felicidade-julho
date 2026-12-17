// Q1 · Onda 1B · Registros do GRO — ponte SERVER-ONLY sobre as RPCs de 20261216120000.
//
// Organização, usuário e papel vêm de `authorizeQ1Access` (sessão, vínculo, módulo Q1 e, para o
// SST, designação no ciclo); o cliente nunca envia organização, autor nem papel. Os motores puros
// da Onda 1 decidem o conteúdo: a ficha passa por `lerFichaAbertura` e `avaliarFicha`; as versões
// emitidas são geradas por `buildInventarioFig39` e `buildVersaoTransparencia` (k = 5 e retenção
// de dado pessoal já aplicados) ou pelo contrato de critérios. O banco recusa de novo papel,
// organização e chave de resposta individual, e calcula o SHA-256 do conteúdo.
//
// Abrir a onda continua sendo decisão de `avaliarFicha`: a ficha é gravada mesmo com pendência,
// junto com a avaliação daquele momento.

import { createHash, randomBytes } from "node:crypto";
import { avaliarFicha, lerFichaAbertura, type AvaliacaoFicha } from "@/engine/nr1/gro-ficha-abertura";
import { buildInventarioFig39, type Fig39Input } from "@/engine/nr1/inventory-fig39-engine";
import type { InventoryDraft } from "@/engine/nr1/inventory-draft-engine";
import type { PgrPlan } from "@/engine/nr1/pgr-engine";
import { Q1_CRITERIA_V1 } from "@/engine/nr1/q1-criteria";
import { buildVersaoTransparencia, type TransparenciaInput } from "@/engine/nr1/transparencia-engine";
import { renderQ1CriteriaDocument } from "@/domain/nr1/q1-criteria-document";
import type { Q1Audience } from "@/domain/nr1/q1-onda1-audience";

export type GroKind = "inventario" | "plano" | "transparencia" | "criterios";
export type GroLinkAudience = "trabalhadores" | "sindicato" | "inspecao";
export type GroSignRole = "organizacao" | "rt";

/** Mesmo mapa de institutional.gro_kinds_for_audience (D3; revisável). Um teste compara os dois. */
export const GRO_KINDS_FOR_AUDIENCE: Readonly<Record<GroLinkAudience, readonly GroKind[]>> = {
  trabalhadores: ["transparencia"],
  sindicato: ["transparencia", "inventario", "plano"],
  inspecao: ["transparencia", "inventario", "plano", "criterios"],
};

export const GRO_LINK_MAX_DAYS = 365;

export interface GroAccess {
  orgId: string;
  userId: string;
  audience: Q1Audience;
}

export interface GroRpcClient {
  rpc(name: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: unknown }>;
}

async function defaultClient(): Promise<GroRpcClient> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as GroRpcClient;
}

type Reply = { status: string } & Record<string, unknown>;
export type GroFailure = { ok: false; reason: "forbidden" | "invalid" | "already_signed" | "not_found" | "backend" };

// Cada chamada escreve o nome da RPC por extenso (`c.rpc("gro_…")`), para as guardas de
// inventário de EXECUTE e de paridade de schema enxergarem todas.
async function call(
  client: GroRpcClient | undefined,
  invoke: (c: GroRpcClient) => PromiseLike<{ data: unknown; error: unknown }>,
): Promise<Reply | null> {
  try {
    const c = client ?? (await defaultClient());
    const { data, error } = await invoke(c);
    if (error || typeof data !== "object" || data === null) return null;
    return data as Reply;
  } catch {
    return null;
  }
}

function failure(r: Reply | null): GroFailure {
  if (!r) return { ok: false, reason: "backend" };
  const s = r.status;
  return { ok: false, reason: s === "forbidden" || s === "invalid" || s === "already_signed" || s === "not_found" ? s : "backend" };
}

const isRh = (a: GroAccess) => a.audience === "rh";

/** sha256 hex do token em UTF-8 — o mesmo que o banco calcula em get_gro_documents_by_token. */
export function hashGroToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

// ─── Ficha de abertura ──────────────────────────────────────────────────────────

export async function saveOpeningForm(
  access: GroAccess,
  input: unknown,
  client?: GroRpcClient,
): Promise<{ ok: true; id: string; version: number; avaliacao: AvaliacaoFicha } | GroFailure> {
  if (!isRh(access)) return { ok: false, reason: "forbidden" };
  const ficha = lerFichaAbertura(input);
  if (!ficha || ficha.estabelecimento.trim().length === 0) return { ok: false, reason: "invalid" };
  const avaliacao = avaliarFicha(ficha);
  const r = await call(client, (c) => c.rpc("gro_save_opening_form", {
    p_org: access.orgId,
    p_actor: access.userId,
    p_establishment: ficha.estabelecimento,
    p_payload: ficha,
    p_evaluation: avaliacao,
  }));
  if (r?.status !== "ready") return failure(r);
  return { ok: true, id: String(r.id), version: Number(r.version), avaliacao };
}

// ─── Emissão de versão ──────────────────────────────────────────────────────────

export type EmissionRequest =
  | { kind: "inventario"; input: Fig39Input }
  | { kind: "plano"; planos: Array<{ groupId: string; plan: PgrPlan }>; draft: InventoryDraft }
  | { kind: "transparencia"; input: TransparenciaInput }
  | { kind: "criterios" };

/** Conteúdo agregado a gravar, sempre produzido pelos motores. Puro. */
export function buildEmissionContent(req: EmissionRequest): { content: Record<string, unknown>; criteriaId: string } {
  switch (req.kind) {
    case "inventario": {
      const inv = buildInventarioFig39(req.input);
      return { content: { inventario: inv }, criteriaId: inv.criteriaId };
    }
    case "plano": {
      // k = 5: só sai plano de grupo cujo recorte é visível no inventário; recorte protegido ou
      // grupo desconhecido fica de fora, mesmo que o chamador o envie.
      const visiveis = new Set(req.draft.lines.filter((l) => l.signal.state !== "protected").map((l) => l.groupId));
      const protegidos = new Set(req.draft.lines.filter((l) => l.signal.state === "protected").map((l) => l.groupId));
      const planos = req.planos.filter((p) => visiveis.has(p.groupId) && !protegidos.has(p.groupId));
      const ids = new Set([req.draft.criteriaId, ...planos.map((p) => p.plan.criteriaId)]);
      if (planos.length === 0 || ids.size !== 1) throw new Error("[gro] nenhum plano publicável ou versões de critério divergentes");
      return { content: { planos }, criteriaId: req.draft.criteriaId };
    }
    case "transparencia": {
      const v = buildVersaoTransparencia(req.input);
      return { content: { transparencia: v }, criteriaId: v.metadados.criteriaId };
    }
    case "criterios":
      return {
        content: { criterios: Q1_CRITERIA_V1, documento: renderQ1CriteriaDocument(Q1_CRITERIA_V1) },
        criteriaId: Q1_CRITERIA_V1.id,
      };
  }
}

export async function emitDocumentVersion(
  access: GroAccess,
  req: EmissionRequest,
  client?: GroRpcClient,
): Promise<{ ok: true; id: string; version: number; contentSha256: string } | GroFailure> {
  if (!isRh(access)) return { ok: false, reason: "forbidden" };
  let built: ReturnType<typeof buildEmissionContent>;
  try {
    built = buildEmissionContent(req);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  const r = await call(client, (c) => c.rpc("gro_emit_document_version", {
    p_org: access.orgId,
    p_actor: access.userId,
    p_kind: req.kind,
    p_criteria_id: built.criteriaId,
    p_content: built.content,
  }));
  if (r?.status !== "ready") return failure(r);
  return { ok: true, id: String(r.id), version: Number(r.version), contentSha256: String(r.contentSha256) };
}

// ─── Assinatura (D2) ────────────────────────────────────────────────────────────

/** RH assina pela organização; o SST designado no ciclo assina como RT. Nenhum outro papel assina. */
export function signRoleFor(audience: Q1Audience): GroSignRole | null {
  return audience === "rh" ? "organizacao" : audience === "sst_designado" ? "rt" : null;
}

export async function signDocumentVersion(
  access: GroAccess,
  versionId: string,
  signerName: string,
  client?: GroRpcClient,
): Promise<{ ok: true; role: GroSignRole } | GroFailure> {
  const role = signRoleFor(access.audience);
  if (!role) return { ok: false, reason: "forbidden" };
  const name = signerName.trim();
  if (name.length < 3 || name.length > 160) return { ok: false, reason: "invalid" };
  const r = await call(client, (c) => c.rpc("gro_sign_document_version", {
    p_org: access.orgId,
    p_actor: access.userId,
    p_version: versionId,
    p_role: role,
    p_signer_name: name,
  }));
  if (r?.status !== "ready") return failure(r);
  return { ok: true, role };
}

// ─── Links de leitura (D3) ──────────────────────────────────────────────────────

/** Cria o link e devolve o token UMA vez; o banco guarda só o hash. */
export async function createReadLink(
  access: GroAccess,
  audience: GroLinkAudience,
  validDays: number,
  client?: GroRpcClient,
  now: () => Date = () => new Date(),
  newToken: () => string = () => randomBytes(32).toString("base64url"),
): Promise<{ ok: true; id: string; token: string; expiresAt: string } | GroFailure> {
  if (!isRh(access)) return { ok: false, reason: "forbidden" };
  if (!(audience in GRO_KINDS_FOR_AUDIENCE) || !Number.isInteger(validDays) || validDays < 1 || validDays > GRO_LINK_MAX_DAYS)
    return { ok: false, reason: "invalid" };
  const token = newToken();
  const expiresAt = new Date(now().getTime() + validDays * 86_400_000).toISOString();
  const r = await call(client, (c) => c.rpc("gro_create_read_link", {
    p_org: access.orgId,
    p_actor: access.userId,
    p_audience: audience,
    p_token_hash: hashGroToken(token),
    p_expires_at: expiresAt,
  }));
  if (r?.status !== "ready") return failure(r);
  return { ok: true, id: String(r.id), token, expiresAt };
}

export async function revokeReadLink(access: GroAccess, linkId: string, client?: GroRpcClient): Promise<{ ok: true } | GroFailure> {
  if (!isRh(access)) return { ok: false, reason: "forbidden" };
  const r = await call(client, (c) => c.rpc("gro_revoke_read_link", { p_org: access.orgId, p_actor: access.userId, p_link: linkId }));
  return r?.status === "ready" ? { ok: true } : failure(r);
}

// ─── Leituras ───────────────────────────────────────────────────────────────────

export async function readGroRecords(access: GroAccess, client?: GroRpcClient): Promise<{ ok: true; records: Reply } | GroFailure> {
  if (access.audience !== "rh" && access.audience !== "sst_designado") return { ok: false, reason: "forbidden" };
  const r = await call(client, (c) => c.rpc("gro_read_records", { p_org: access.orgId, p_actor: access.userId }));
  return r?.status === "ready" ? { ok: true, records: r } : failure(r);
}

// ─── Painel do Ciclo GRO (20261217120000 / 20261217130000) ─────────────────────

export interface GroPanelAccess {
  orgId: string;
  userId: string;
  audience: "rh" | "sst_designado" | "executivo";
}

/** Leitura mínima do painel: o banco aceita RH, SST, CHRO e C-level e não devolve nome de signatário. */
export async function readGroPanel(access: GroPanelAccess, client?: GroRpcClient): Promise<{ ok: true; records: Reply } | GroFailure> {
  const r = await call(client, (c) => c.rpc("gro_read_panel", { p_org: access.orgId, p_actor: access.userId }));
  return r?.status === "ready" ? { ok: true, records: r } : failure(r);
}

export interface GroRiskActionRequest {
  versionId: string;
  dimensionId: string;
  driverId: string;
  riskLevel: "baixo" | "moderado" | "alto" | "critico";
  criteriaId: string;
  matrixVersion: string;
  deadline: { kind: "imediato" | "teto_meses" | "continuo"; months: number | null };
  measures: ReadonlyArray<{ tier: string; action: string; responsible: string }>;
}

/** Grava as medidas de uma frente. Leitura executiva nunca grava (o banco recusa de novo). */
export async function createGroRiskActions(
  access: GroPanelAccess,
  req: GroRiskActionRequest,
  client?: GroRpcClient,
): Promise<{ ok: true; created: number; total: number } | GroFailure> {
  if (access.audience !== "rh" && access.audience !== "sst_designado") return { ok: false, reason: "forbidden" };
  const r = await call(client, (c) =>
    c.rpc("gro_create_risk_actions", {
      p_org: access.orgId,
      p_actor: access.userId,
      p_version: req.versionId,
      p_dimension: req.dimensionId,
      p_driver: req.driverId,
      p_risk_level: req.riskLevel,
      p_matrix_version: req.matrixVersion,
      p_deadline_kind: req.deadline.kind,
      p_deadline_months: req.deadline.kind === "teto_meses" ? req.deadline.months : null,
      p_criteria_id: req.criteriaId,
      p_measures: req.measures.map((m) => ({ tier: m.tier, action: m.action, responsible: m.responsible })),
    }),
  );
  return r?.status === "ready" ? { ok: true, created: Number(r.created) || 0, total: Number(r.total) || 0 } : failure(r);
}

export interface GroPublicVersion {
  id: string;
  kind: GroKind;
  version: number;
  criteriaId: string;
  emittedAt: string;
  contentSha256: string;
  content: unknown;
  status: "assinado" | "rascunho";
  signatures: Array<{ role: GroSignRole; name: string; signedAt: string }>;
}

/**
 * Leitura pública pelo link. Token inválido, expirado, revogado ou falha de backend dão a MESMA
 * resposta vazia: quem tenta adivinhar não aprende o motivo.
 */
export async function readGroDocumentsByToken(
  token: string,
  client?: GroRpcClient,
): Promise<{ audience: GroLinkAudience; versions: GroPublicVersion[] } | null> {
  if (typeof token !== "string" || token.length < 32 || token.length > 256) return null;
  try {
    const c = client ?? (await defaultClient());
    const { data, error } = await c.rpc("get_gro_documents_by_token", { p_token: token });
    const d = data as { audience?: GroLinkAudience; versions?: GroPublicVersion[] } | null;
    if (error || !d?.audience || !Array.isArray(d.versions)) return null;
    const allowed = new Set(GRO_KINDS_FOR_AUDIENCE[d.audience] ?? []);
    // Defesa em profundidade: nada fora dos tipos da audiência atravessa, mesmo se o banco errar.
    return { audience: d.audience, versions: d.versions.filter((v) => allowed.has(v.kind)) };
  } catch {
    return null;
  }
}
