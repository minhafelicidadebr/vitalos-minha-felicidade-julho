// Apoio de TESTE (não importado pelo app): as RPCs do GRO em memória, com a mesma forma de
// resposta da migration 20261216120000 (status, versões sem user_id, links só para o RH).
import { createHash } from "node:crypto";
import type { GroRpcClient } from "./gro-records.server";

type Row = Record<string, unknown>;
const KINDS: Record<string, string[]> = {
  trabalhadores: ["transparencia"],
  sindicato: ["transparencia", "inventario", "plano"],
  inspecao: ["transparencia", "inventario", "plano", "criterios"],
};

export function memoryGroDb(roles: Record<string, { orgId: string; role: string }>, clock: () => Date = () => new Date("2026-12-16T15:00:00Z")) {
  const forms: Row[] = [];
  const versions: Row[] = [];
  const signatures: Row[] = [];
  const links: Row[] = [];
  const actions: Row[] = [];
  let seq = 0;
  const uuid = () => `00000000-0000-4000-8000-${String(++seq).padStart(12, "0")}`;
  const role = (org: unknown, actor: unknown) => {
    const r = roles[String(actor)];
    return r && r.orgId === org ? r.role : null;
  };
  const versionsJson = (org: unknown, kinds: string[]) =>
    versions
      .filter((v) => v.org === org && kinds.includes(String(v.kind)))
      .sort((a, b) => String(a.kind).localeCompare(String(b.kind)) || Number(b.version) - Number(a.version))
      .map((v) => {
        const sigs = signatures.filter((s) => s.versionId === v.id);
        return {
          id: v.id,
          kind: v.kind,
          version: v.version,
          criteriaId: v.criteriaId,
          emittedAt: v.emittedAt,
          contentSha256: v.contentSha256,
          content: v.content,
          status: sigs.some((s) => s.role === "organizacao") ? "assinado" : "rascunho",
          signatures: sigs.map((s) => ({ role: s.role, name: s.name, signedAt: s.signedAt })),
        };
      });

  const handlers: Record<string, (a: Row) => Row> = {
    gro_save_opening_form(a) {
      if (role(a.p_org, a.p_actor) !== "RH_ADMIN") return { status: "forbidden" };
      const version = 1 + forms.filter((f) => f.org === a.p_org && f.establishment === a.p_establishment).length;
      const id = uuid();
      forms.push({ id, org: a.p_org, establishment: a.p_establishment, version, payload: a.p_payload, evaluation: a.p_evaluation, createdAt: clock().toISOString() });
      return { status: "ready", id, version };
    },
    gro_emit_document_version(a) {
      if (role(a.p_org, a.p_actor) !== "RH_ADMIN") return { status: "forbidden" };
      const version = 1 + versions.filter((v) => v.org === a.p_org && v.kind === a.p_kind).length;
      const id = uuid();
      const contentSha256 = createHash("sha256").update(JSON.stringify(a.p_content)).digest("hex");
      versions.push({ id, org: a.p_org, kind: a.p_kind, version, criteriaId: a.p_criteria_id, content: a.p_content, contentSha256, emittedAt: clock().toISOString() });
      return { status: "ready", id, version, contentSha256 };
    },
    gro_sign_document_version(a) {
      const r = role(a.p_org, a.p_actor);
      if (!(a.p_role === "organizacao" ? r === "RH_ADMIN" : r === "SST_PROFISSIONAL")) return { status: "forbidden" };
      if (!versions.some((v) => v.id === a.p_version && v.org === a.p_org)) return { status: "forbidden" };
      if (signatures.some((s) => s.versionId === a.p_version && s.role === a.p_role)) return { status: "already_signed" };
      signatures.push({ versionId: a.p_version, role: a.p_role, name: a.p_signer_name, signedAt: clock().toISOString() });
      return { status: "ready" };
    },
    gro_create_read_link(a) {
      if (role(a.p_org, a.p_actor) !== "RH_ADMIN") return { status: "forbidden" };
      const id = uuid();
      links.push({ id, org: a.p_org, audience: a.p_audience, tokenHash: a.p_token_hash, createdAt: clock().toISOString(), expiresAt: a.p_expires_at, revokedAt: null });
      return { status: "ready", id };
    },
    gro_revoke_read_link(a) {
      if (role(a.p_org, a.p_actor) !== "RH_ADMIN") return { status: "forbidden" };
      const l = links.find((x) => x.id === a.p_link && x.org === a.p_org && x.revokedAt === null);
      if (!l) return { status: "not_found" };
      l.revokedAt = clock().toISOString();
      return { status: "ready" };
    },
    gro_read_records(a) {
      const r = role(a.p_org, a.p_actor);
      if (r !== "RH_ADMIN" && r !== "SST_PROFISSIONAL") return { status: "forbidden" };
      return {
        status: "ready",
        forms: forms
          .filter((f) => f.org === a.p_org)
          .sort((x, y) => String(x.establishment).localeCompare(String(y.establishment)) || Number(y.version) - Number(x.version))
          .map(({ org: _o, ...f }) => f),
        versions: versionsJson(a.p_org, ["inventario", "plano", "transparencia", "criterios"]),
        links: r === "RH_ADMIN" ? links.filter((l) => l.org === a.p_org).map(({ org: _o, tokenHash: _t, ...l }) => l).reverse() : null,
      };
    },
    // 20261217130000 · leitura mínima do painel (sem nome de signatário, sem id/hash de link).
    gro_read_panel(a) {
      const r = role(a.p_org, a.p_actor);
      if (!r || !["RH_ADMIN", "SST_PROFISSIONAL", "CHRO", "C_LEVEL"].includes(r)) return { status: "forbidden" };
      const ultima = forms.filter((f) => f.org === a.p_org).at(-1);
      const counts = new Map<string, Row>();
      // Mesmo agrupamento da migration 20261217130000 (W5/W6): versão, dimensão, driver e nível,
      // com a data (UTC) da primeira medida.
      for (const x of actions.filter((y) => y.org === a.p_org)) {
        const k = `${x.versionId}|${x.dimensionId}|${x.driverId}|${x.tier}`;
        const c = counts.get(k) ?? { versionId: x.versionId, dimensionId: x.dimensionId, driverId: x.driverId, tier: x.tier, count: 0, since: x.since };
        c.count = Number(c.count) + 1;
        if (String(x.since) < String(c.since)) c.since = x.since;
        counts.set(k, c);
      }
      return {
        status: "ready",
        role: r,
        forms: ultima ? [{ payload: { organizacao: (ultima.payload as { organizacao?: unknown }).organizacao } }] : [],
        versions: versionsJson(a.p_org, ["inventario", "plano", "transparencia", "criterios"]).map((v) => ({
          ...v,
          signatures: v.signatures.map((x) => ({ role: x.role, signedAt: x.signedAt })),
        })),
        links: links.filter((l) => l.org === a.p_org).reverse().map((l) => ({ audience: l.audience, expiresAt: l.expiresAt, revokedAt: l.revokedAt })),
        actions: [...counts.values()],
      };
    },
    // 20261217120000 · mesmas recusas da RPC (papel, inventário assinado pelo RT, linha visível).
    gro_create_risk_actions(a) {
      const r = role(a.p_org, a.p_actor);
      if (r !== "RH_ADMIN" && r !== "SST_PROFISSIONAL") return { status: "forbidden" };
      const v = versions.find((x) => x.id === a.p_version && x.org === a.p_org && x.kind === "inventario");
      if (!v) return { status: "not_found" };
      if (!signatures.some((x) => x.versionId === v.id && x.role === "rt")) return { status: "invalid" };
      if (v.criteriaId !== a.p_criteria_id || ["burnout", "offensive_behaviors"].includes(String(a.p_dimension))) return { status: "invalid" };
      type Linha = { dimensionId?: string; celulas?: { nivel?: { estado?: string } }; origemClassificacao?: { driverId?: string } };
      const linhas = (v.content as { inventario?: { linhas?: Linha[] } }).inventario?.linhas ?? [];
      const linha = linhas.find((l) => l.dimensionId === a.p_dimension && l.celulas?.nivel?.estado !== "protegido" && l.origemClassificacao?.driverId === a.p_driver);
      if (!linha) return { status: "invalid" };
      const ms = a.p_measures as Array<{ tier: string; action: string; responsible: string }>;
      const tiers = ["eliminacao", "organizacao", "administrativa", "monitoramento"];
      if (!Array.isArray(ms) || ms.length < 1 || ms.length > 12 || ms.some((m) => !tiers.includes(m.tier))) return { status: "invalid" };
      let created = 0;
      for (const m of ms) {
        if (actions.some((x) => x.versionId === v.id && x.dimensionId === a.p_dimension && x.tier === m.tier && x.action === m.action)) continue;
        actions.push({ id: uuid(), org: a.p_org, versionId: v.id, dimensionId: a.p_dimension, driverId: a.p_driver, tier: m.tier, action: m.action, riskLevel: a.p_risk_level, since: clock().toISOString().slice(0, 10) });
        created++;
      }
      return { status: "ready", created, total: actions.filter((x) => x.versionId === v.id && x.dimensionId === a.p_dimension).length };
    },
    get_gro_documents_by_token(a) {
      const h = createHash("sha256").update(String(a.p_token), "utf8").digest("hex");
      const l = links.find((x) => x.tokenHash === h && x.revokedAt === null && Date.parse(String(x.expiresAt)) > clock().getTime());
      if (!l) return null as unknown as Row;
      return { audience: l.audience, kinds: KINDS[String(l.audience)], versions: versionsJson(l.org, KINDS[String(l.audience)]!) };
    },
  };

  const client: GroRpcClient = {
    rpc: async (name, args) => {
      const h = handlers[name];
      if (!h) return { data: null, error: { message: `rpc desconhecida ${name}` } };
      return { data: h(args), error: null };
    },
  };
  return { client, forms, versions, signatures, links, actions };
}
