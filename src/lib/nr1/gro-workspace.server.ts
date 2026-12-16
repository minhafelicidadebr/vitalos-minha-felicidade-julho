// Tela GRO (RH/SST) · orquestração no servidor sobre `gro-records.server`.
//
// O cliente nunca manda conteúdo de documento: escolhe só o TIPO a emitir. O conteúdo é montado
// aqui pelos motores (G2 inventário Fig. 39, plano PGR, G5 transparência, critérios) a partir da
// mesma base SINTÉTICA de exemplo que o rascunho da Onda 1 usa — rotulada como exemplo na tela.
// Nada aqui calcula risco novo nem lê resposta individual.

import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { PGR_MEASURES } from "@/mocks/pgr-nr1-mock";
import { MTE_FACTORS_DRAFT } from "@/domain/nr1/mte-factors.draft";
import { controlCatalog } from "@/domain/survey/q1-preparation";
import {
  ONDA1_DIMENSIONS,
  ONDA1_EVIDENCE,
  ONDA1_GROUPS,
  ONDA1_REVIEWS,
  ONDA2_CYCLE_KEY,
} from "@/domain/nr1/q1-nr1-onda1.fixtures";
import { buildInventoryDraft, type InventoryDraft } from "@/engine/nr1/inventory-draft-engine";
import { buildInventarioFig39, type Fig39Input, type InventarioFig39 } from "@/engine/nr1/inventory-fig39-engine";
import { buildPgrPlan, type PgrPlan } from "@/engine/nr1/pgr-engine";
import { lerFichaAbertura, type AvaliacaoFicha, type FichaAberturaGro } from "@/engine/nr1/gro-ficha-abertura";
import { authorizeQ1Access, type Q1AccessDeps, type Q1AccessRefusal } from "./q1-access.server";
import {
  createReadLink,
  emitDocumentVersion,
  readGroDocumentsByToken,
  readGroRecords,
  revokeReadLink,
  saveOpeningForm,
  signDocumentVersion,
  signRoleFor,
  type EmissionRequest,
  type GroAccess,
  type GroFailure,
  type GroKind,
  type GroLinkAudience,
  type GroPublicVersion,
  type GroRpcClient,
  type GroSignRole,
} from "./gro-records.server";

export const GRO_EXAMPLE_NOTICE =
  "Dados sintéticos de exemplo: os grupos, sinais e medidas desta tela vêm do ensaio da Onda 1, não de pessoas reais.";

export interface GroWorkspaceDeps extends Q1AccessDeps {
  client?: GroRpcClient;
  now?: () => Date;
  newToken?: () => string;
}

export interface GroFormRecord {
  id: string;
  establishment: string;
  version: number;
  payload: FichaAberturaGro;
  evaluation: AvaliacaoFicha;
  createdAt: string;
}

export interface GroVersionRecord {
  id: string;
  kind: GroKind;
  version: number;
  criteriaId: string;
  emittedAt: string;
  contentSha256: string;
  status: "assinado" | "rascunho";
  signatures: Array<{ role: GroSignRole; name: string; signedAt: string }>;
}

export interface GroLinkRecord {
  id: string;
  audience: GroLinkAudience;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export interface GroWorkspaceView {
  audience: "rh" | "sst_designado";
  canWrite: boolean;
  signRole: GroSignRole | null;
  forms: GroFormRecord[];
  versions: GroVersionRecord[];
  links: GroLinkRecord[];
  /** Inventário mostrado na tabela: a última versão emitida, ou a prévia sintética. */
  inventario: { origem: "emitido"; version: number } | { origem: "previa" };
  inventarioFig39: InventarioFig39;
  exampleNotice: string;
}

export type GroOutcome<T> = ({ ok: true } & T) | { ok: false; category: Q1AccessRefusal | GroFailure["reason"]; error: string };

const FAILURE_MESSAGES: Record<GroFailure["reason"], string> = {
  forbidden: "Esta ação não está disponível para o seu papel.",
  invalid: "Os dados enviados não foram aceitos. Revise os campos e tente de novo.",
  already_signed: "Esta versão já tem a assinatura deste papel.",
  not_found: "Registro não encontrado ou já encerrado.",
  backend: "Não foi possível concluir agora. Nada foi alterado.",
};

const fail = (f: GroFailure | { ok: false; reason: GroFailure["reason"] }) =>
  ({ ok: false, category: f.reason, error: FAILURE_MESSAGES[f.reason] }) as const;

type Authorized = { ok: true; access: GroAccess } | { ok: false; category: Q1AccessRefusal; error: string };

async function authorize(input: { accessToken?: string; cycle?: string }, deps: GroWorkspaceDeps): Promise<Authorized> {
  const a = await authorizeQ1Access({ accessToken: input.accessToken, cycleKey: input.cycle ?? ONDA2_CYCLE_KEY }, deps);
  if (!a.ok) return a;
  if (a.audience !== "rh" && a.audience !== "sst_designado")
    return { ok: false, category: "forbidden", error: "A tela do GRO é do RH e do SST designado." };
  return { ok: true, access: { orgId: a.orgId, userId: a.userId, audience: a.audience } };
}

// ─── Base sintética de exemplo ──────────────────────────────────────────────────

const EXEMPLO_GRUPOS = [
  { groupId: "turno_a", expostos: 32 },
  { groupId: "turno_b", expostos: 18 },
  { groupId: "equipe_c", expostos: 3 },
];
const EXEMPLO_ROTULOS = { turno_a: "Turno A", turno_b: "Turno B", equipe_c: "Equipe C" };
// Rótulos de tela vindos do domínio (o motor Fig. 39 recebe vocabulário por parâmetro).
const ROTULOS_DIMENSOES = Object.fromEntries(NR1_CROSSWALK.dimensions.map((d) => [d.id, d.label]));
const ROTULOS_DRIVERS = Object.fromEntries(NR1_CROSSWALK.drivers.map((d) => [d.id, d.label]));
const ROTULOS_CONTROLES = Object.fromEntries(controlCatalog.flatMap((g) => g.items.map(([k, l]) => [k, l] as [string, string])));

function exemplo(dataEmissao: string): { draft: InventoryDraft; planos: Array<{ groupId: string; plan: PgrPlan }> } {
  const draft = buildInventoryDraft({
    groups: ONDA1_GROUPS,
    dimensionIds: ONDA1_DIMENSIONS,
    registry: NR1_CROSSWALK,
    evidence: ONDA1_EVIDENCE,
    reviews: ONDA1_REVIEWS,
    factors: MTE_FACTORS_DRAFT,
  });
  // Plano só para grupo com recorte visível (k = 5); o protegido fica de fora já na origem.
  const visiveis = new Set(draft.lines.filter((l) => l.signal.state !== "protected").map((l) => l.groupId));
  const planos = ONDA1_GROUPS.filter((g) => visiveis.has(g.groupId)).map((g) => ({
    groupId: g.groupId,
    plan: buildPgrPlan({ registry: NR1_CROSSWALK, exposures: g.dimensions, measures: PGR_MEASURES, generatedAt: dataEmissao, topRisks: 50 }),
  }));
  return { draft, planos };
}

export function exampleFig39Input(ficha: Pick<FichaAberturaGro, "organizacao" | "estabelecimento"> | null, now: Date, versao: string): Fig39Input {
  const dataEmissao = now.toISOString().slice(0, 10);
  const { draft, planos } = exemplo(dataEmissao);
  return {
    identificacao: {
      organizacao: ficha?.organizacao.trim() || "Organização de exemplo",
      estabelecimento: ficha?.estabelecimento.trim() || "Estabelecimento de exemplo",
    },
    versao,
    dataEmissao,
    draft,
    planos,
    grupos: EXEMPLO_GRUPOS,
    rotulos: { grupos: EXEMPLO_ROTULOS, dimensoes: ROTULOS_DIMENSOES, drivers: ROTULOS_DRIVERS, controles: ROTULOS_CONTROLES },
  };
}

/** Pedido de emissão montado no servidor. Só o tipo (e o canal de resposta) vêm do cliente. */
export function buildExampleEmission(
  kind: GroKind,
  ficha: FichaAberturaGro,
  now: Date,
  nextVersion: number,
  opts: { canalResposta?: string } = {},
): EmissionRequest {
  const fig39 = exampleFig39Input(ficha, now, `${kind}.v${nextVersion}`);
  switch (kind) {
    case "inventario":
      return { kind, input: fig39 };
    case "plano":
      return { kind, planos: fig39.planos ?? [], draft: fig39.draft };
    case "criterios":
      return { kind };
    case "transparencia":
      return {
        kind,
        input: {
          inventario: buildInventarioFig39(fig39),
          planos: fig39.planos,
          versao: fig39.versao,
          dataEmissao: fig39.dataEmissao,
          // O conteúdo gravado é o texto sem assinatura; as assinaturas desta versão ficam no
          // registro próprio (data e papel) e a leitura as sobrepõe ao exibir.
          assinaturas: [],
          publico: "trabalhadores",
          canalResposta: opts.canalResposta?.trim() ?? "",
        },
      };
  }
}

// ─── Leitura da tela ────────────────────────────────────────────────────────────

const str = (v: unknown) => (typeof v === "string" ? v : "");

function toVersion(v: Record<string, unknown>): GroVersionRecord {
  return {
    id: str(v.id),
    kind: v.kind as GroKind,
    version: Number(v.version),
    criteriaId: str(v.criteriaId),
    emittedAt: str(v.emittedAt),
    contentSha256: str(v.contentSha256),
    status: v.status === "assinado" ? "assinado" : "rascunho",
    signatures: Array.isArray(v.signatures) ? (v.signatures as GroVersionRecord["signatures"]) : [],
  };
}

export async function loadGroWorkspace(
  input: { accessToken?: string; cycle?: string },
  deps: GroWorkspaceDeps = {},
): Promise<GroOutcome<{ view: GroWorkspaceView }>> {
  const auth = await authorize(input, deps);
  if (!auth.ok) return auth;
  const r = await readGroRecords(auth.access, deps.client);
  if (!r.ok) return fail(r);
  const raw = r.records;
  const forms = (Array.isArray(raw.forms) ? (raw.forms as Array<Record<string, unknown>>) : []).flatMap((f): GroFormRecord[] => {
    const payload = lerFichaAbertura(f.payload);
    if (!payload) return [];
    return [{ id: str(f.id), establishment: str(f.establishment), version: Number(f.version), payload, evaluation: f.evaluation as AvaliacaoFicha, createdAt: str(f.createdAt) }];
  });
  const rawVersions = Array.isArray(raw.versions) ? (raw.versions as Array<Record<string, unknown>>) : [];
  const versions = rawVersions.map(toVersion);
  const links = (Array.isArray(raw.links) ? (raw.links as Array<Record<string, unknown>>) : []).map((l) => ({
    id: str(l.id),
    audience: l.audience as GroLinkAudience,
    createdAt: str(l.createdAt),
    expiresAt: str(l.expiresAt),
    revokedAt: typeof l.revokedAt === "string" ? l.revokedAt : null,
  }));

  // Tabela: a última versão emitida do inventário, se houver; senão a prévia sintética.
  const ultimo = rawVersions
    .filter((v) => v.kind === "inventario")
    .sort((a, b) => Number(b.version) - Number(a.version))[0];
  const emitido = (ultimo?.content as { inventario?: InventarioFig39 } | undefined)?.inventario;
  const now = (deps.now ?? (() => new Date()))();
  const inventarioFig39 = emitido ?? buildInventarioFig39(exampleFig39Input(forms[0]?.payload ?? null, now, "prévia"));

  return {
    ok: true,
    view: {
      audience: auth.access.audience as GroWorkspaceView["audience"],
      canWrite: auth.access.audience === "rh",
      signRole: signRoleFor(auth.access.audience),
      forms,
      versions,
      links,
      inventario: emitido ? { origem: "emitido", version: Number(ultimo!.version) } : { origem: "previa" },
      inventarioFig39,
      exampleNotice: GRO_EXAMPLE_NOTICE,
    },
  };
}

// ─── Ações ──────────────────────────────────────────────────────────────────────

type Base = { accessToken?: string; cycle?: string };

export async function saveGroForm(input: Base & { ficha: unknown }, deps: GroWorkspaceDeps = {}) {
  const auth = await authorize(input, deps);
  if (!auth.ok) return auth;
  const r = await saveOpeningForm(auth.access, input.ficha, deps.client);
  return r.ok ? ({ ok: true, version: r.version, avaliacao: r.avaliacao } as const) : fail(r);
}

export async function emitGroDocument(input: Base & { kind: GroKind; canalResposta?: string }, deps: GroWorkspaceDeps = {}) {
  const auth = await authorize(input, deps);
  if (!auth.ok) return auth;
  if (auth.access.audience !== "rh") return fail({ ok: false, reason: "forbidden" });
  const lido = await loadGroWorkspace(input, deps);
  if (!lido.ok) return lido;
  const ficha = lido.view.forms[0]?.payload;
  if (!ficha) return { ok: false, category: "invalid", error: "Salve a ficha de abertura antes de emitir documentos." } as const;
  if (input.kind === "transparencia" && !input.canalResposta?.trim())
    return { ok: false, category: "invalid", error: "Informe o canal de resposta dos trabalhadores antes de emitir a transparência." } as const;
  const doTipo = lido.view.versions.filter((v) => v.kind === input.kind);
  const proxima = 1 + doTipo.reduce((m, v) => Math.max(m, v.version), 0);
  const now = (deps.now ?? (() => new Date()))();
  const req = buildExampleEmission(input.kind, ficha, now, proxima, { canalResposta: input.canalResposta });
  const r = await emitDocumentVersion(auth.access, req, deps.client);
  return r.ok ? ({ ok: true, version: r.version, contentSha256: r.contentSha256 } as const) : fail(r);
}

export async function signGroDocument(input: Base & { versionId: string; signerName: string }, deps: GroWorkspaceDeps = {}) {
  const auth = await authorize(input, deps);
  if (!auth.ok) return auth;
  const r = await signDocumentVersion(auth.access, input.versionId, input.signerName, deps.client);
  return r.ok ? ({ ok: true, role: r.role } as const) : fail(r);
}

export async function createGroLink(input: Base & { audience: GroLinkAudience; validDays: number }, deps: GroWorkspaceDeps = {}) {
  const auth = await authorize(input, deps);
  if (!auth.ok) return auth;
  const r = await createReadLink(auth.access, input.audience, input.validDays, deps.client, deps.now, deps.newToken);
  return r.ok ? ({ ok: true, id: r.id, token: r.token, expiresAt: r.expiresAt } as const) : fail(r);
}

export async function revokeGroLink(input: Base & { linkId: string }, deps: GroWorkspaceDeps = {}) {
  const auth = await authorize(input, deps);
  if (!auth.ok) return auth;
  const r = await revokeReadLink(auth.access, input.linkId, deps.client);
  return r.ok ? ({ ok: true } as const) : fail(r);
}

/** Leitura pública. Qualquer falha vira `null` — a tela mostra uma única mensagem neutra. */
export async function loadGroPublic(
  token: string,
  client?: GroRpcClient,
): Promise<{ audience: GroLinkAudience; versions: GroPublicVersion[] } | null> {
  return readGroDocumentsByToken(token, client);
}
