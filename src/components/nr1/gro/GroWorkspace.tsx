import { useMemo, useState, type ReactNode } from "react";
import { Copy, FileSignature, FileText, Link2, ClipboardList, Map as MapIcon, Table2 } from "lucide-react";
import { avaliarFicha, type FichaAberturaGro, type FuncaoResponsavel } from "@/engine/nr1/gro-ficha-abertura";
import {
  GRO_AUDIENCE_LABEL,
  GRO_COPY,
  GRO_FOLHA_LABEL,
  GRO_INSTRUMENT_STATUS_LABEL,
  GRO_KIND_LABEL,
  GRO_MODE_LABEL,
  GRO_SIGN_ROLE_LABEL,
  GRO_STRATEGY_LABEL,
} from "@/domain/nr1/gro-copy";
import type { GroWorkspaceView, GroVersionRecord } from "@/lib/nr1/gro-workspace.server";
import type { GroKind, GroLinkAudience } from "@/lib/nr1/gro-records.server";
import { InventarioFig39Table } from "./InventarioFig39Table";
import { ArvoreGroMap } from "./ArvoreGroMap";

export type GroStatus = "loading" | "ready" | "denied" | "error";
export type GroActionResult = { ok: true } | { ok: false; error: string };

export interface GroActions {
  saveForm(ficha: FichaAberturaGro): Promise<GroActionResult>;
  emit(kind: GroKind, canalResposta?: string): Promise<GroActionResult>;
  sign(versionId: string, signerName: string): Promise<GroActionResult>;
  createLink(audience: GroLinkAudience, validDays: number): Promise<({ ok: true; token: string; expiresAt: string }) | { ok: false; error: string }>;
  revoke(linkId: string): Promise<GroActionResult>;
}

const KINDS: GroKind[] = ["inventario", "plano", "transparencia", "criterios"];
const AUDIENCES: GroLinkAudience[] = ["trabalhadores", "sindicato", "inspecao"];

export const formatWhen = (iso: string) =>
  iso ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(iso)) : "";

export function Seal({ status }: { status: "assinado" | "rascunho" }) {
  return status === "assinado" ? (
    <span className="inline-flex rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground" data-seal="assinado">
      {GRO_COPY.sealSigned}
    </span>
  ) : (
    <span className="inline-flex rounded-md border border-accent px-2 py-0.5 text-xs font-semibold tracking-wide" data-seal="rascunho">
      {GRO_COPY.sealDraft}
    </span>
  );
}

function Card({ id, icon, title, children }: { id: string; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <h2 id={id} className="flex items-center gap-2 font-serif text-xl">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

const inputCls =
  "mt-1 block min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const btnCls =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";
const btn2Cls =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {children}
    </label>
  );
}

function Feedback({ msg }: { msg: { tone: "ok" | "err"; text: string } | null }) {
  if (!msg) return null;
  return (
    <p role={msg.tone === "err" ? "alert" : "status"} className={msg.tone === "err" ? "text-sm text-destructive" : "text-sm text-primary"}>
      {msg.text}
    </p>
  );
}

// ─── Ficha de abertura (G1) ─────────────────────────────────────────────────────

type Resp = { nome: string; papel: string; qualificacao: string };
const FUNCOES: Array<[FuncaoResponsavel, string]> = [
  ["elaboracao", "Elaboração"],
  ["aplicacao", "Aplicação"],
  ["aprovacao", "Aprovação"],
];

const VAZIA: FichaAberturaGro = {
  organizacao: "",
  estabelecimento: "",
  decisaoDirecao: { texto: "", aprovadoPor: "", data: "" },
  escopo: "",
  estrategiaConducao: "questionario",
  justificativaPorPorte: { porte: "", numeroTrabalhadores: 0, texto: "" },
  responsaveis: [],
  instrumento: { nome: "", versao: "", status: "demonstrativo", fonteValidacao: "" },
  data: "",
};

/** Ficha preenchida com valores FICTÍCIOS, para demonstração. */
export const FICHA_EXEMPLO: FichaAberturaGro = {
  organizacao: "Empresa Exemplo (fictícia)",
  estabelecimento: "Unidade Centro (exemplo)",
  decisaoDirecao: { texto: "Avaliar os fatores de risco psicossociais da unidade e agir sobre o que for encontrado.", aprovadoPor: "Diretoria (exemplo)", data: "2026-12-01" },
  escopo: "Todos os setores da Unidade Centro",
  estrategiaConducao: "questionario",
  justificativaPorPorte: { porte: "médio", numeroTrabalhadores: 120, texto: "Grupos com 18 a 32 pessoas permitem questionário com anonimato (k ≥ 5)." },
  responsaveis: [
    { nome: "Ana Exemplo", papel: "Analista de RH", qualificacao: "Pós em gestão de pessoas", funcao: "elaboracao" },
    { nome: "Bruno Exemplo", papel: "Psicólogo do trabalho", qualificacao: "CRP ativo (exemplo)", funcao: "aplicacao" },
    { nome: "Carla Exemplo", papel: "Diretora", qualificacao: "Diretoria executiva", funcao: "aprovacao" },
  ],
  instrumento: { nome: "Questionário de demonstração", versao: "v1", status: "demonstrativo", fonteValidacao: "" },
  data: "2026-12-02",
};

function respOf(f: FichaAberturaGro, funcao: FuncaoResponsavel): Resp {
  const r = f.responsaveis.find((x) => x.funcao === funcao);
  return { nome: r?.nome ?? "", papel: r?.papel ?? "", qualificacao: r?.qualificacao ?? "" };
}

function FichaCard({ view, actions, onChanged }: { view: GroWorkspaceView; actions: GroActions; onChanged: () => void }) {
  const salva = view.forms[0];
  const [f, setF] = useState<FichaAberturaGro>(salva?.payload ?? VAZIA);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const av = useMemo(() => avaliarFicha(f), [f]);
  const set = (patch: Partial<FichaAberturaGro>) => setF((cur) => ({ ...cur, ...patch }));
  const setResp = (funcao: FuncaoResponsavel, patch: Partial<Resp>) =>
    setF((cur) => {
      const atual = { ...respOf(cur, funcao), ...patch };
      const outros = cur.responsaveis.filter((r) => r.funcao !== funcao);
      const vazio = !atual.nome.trim() && !atual.papel.trim() && !atual.qualificacao.trim();
      return { ...cur, responsaveis: vazio ? outros : [...outros, { ...atual, funcao }] };
    });
  const ro = !view.canWrite;

  async function salvar() {
    setBusy(true);
    setMsg(null);
    const r = await actions.saveForm(f);
    setBusy(false);
    if (r.ok) {
      setMsg({ tone: "ok", text: "Ficha salva como nova versão." });
      onChanged();
    } else setMsg({ tone: "err", text: r.error });
  }

  const porFolha = (Object.keys(GRO_FOLHA_LABEL) as Array<keyof typeof GRO_FOLHA_LABEL>).map((folha) => ({
    folha,
    itens: av.pendencias.filter((p) => p.folha === folha),
  }));

  return (
    <Card id="gro-ficha" icon={<ClipboardList aria-hidden className="size-5 text-primary" />} title="Ficha de abertura">
      <div className="rounded-lg border border-border bg-secondary/40 p-3 text-sm" data-testid="ficha-resultado">
        <p className="font-medium">
          Resultado:{" "}
          {av.modo ? (
            <span data-mode={av.modo}>{GRO_MODE_LABEL[av.modo]}</span>
          ) : (
            <span data-mode="bloqueada">onda ainda não pode abrir</span>
          )}
          {salva && <span className="font-normal text-muted-foreground"> · última versão salva: v{salva.version} em {formatWhen(salva.createdAt)}</span>}
        </p>
        {av.avisosObrigatorios.map((a) => (
          <p key={a} className="mt-1">{a}</p>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {porFolha.map(({ folha, itens }) => (
          <div key={folha} className="rounded-lg border border-border p-3" data-folha={folha}>
            <h3 className="text-sm font-semibold">{GRO_FOLHA_LABEL[folha]}</h3>
            {itens.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sem pendências.</p>
            ) : (
              <ul className="mt-1 space-y-1 text-sm">
                {itens.map((p) => (
                  <li key={p.codigo}>
                    <span className={p.severidade === "bloqueia" ? "font-semibold text-destructive" : "font-semibold"}>
                      {p.severidade === "bloqueia" ? "Bloqueia" : "Aviso"}:
                    </span>{" "}
                    {p.mensagem}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void salvar();
        }}
      >
        <fieldset disabled={ro || busy} className="space-y-3">
          <legend className="sr-only">Campos da ficha</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Organização"><input className={inputCls} value={f.organizacao} onChange={(e) => set({ organizacao: e.target.value })} /></Field>
            <Field label="Estabelecimento"><input className={inputCls} value={f.estabelecimento} onChange={(e) => set({ estabelecimento: e.target.value })} /></Field>
            <Field label="Decisão da direção"><input className={inputCls} value={f.decisaoDirecao.texto} onChange={(e) => set({ decisaoDirecao: { ...f.decisaoDirecao, texto: e.target.value } })} /></Field>
            <Field label="Aprovada por"><input className={inputCls} value={f.decisaoDirecao.aprovadoPor} onChange={(e) => set({ decisaoDirecao: { ...f.decisaoDirecao, aprovadoPor: e.target.value } })} /></Field>
            <Field label="Data da decisão"><input type="date" className={inputCls} value={f.decisaoDirecao.data} onChange={(e) => set({ decisaoDirecao: { ...f.decisaoDirecao, data: e.target.value } })} /></Field>
            <Field label="Escopo"><input className={inputCls} value={f.escopo} onChange={(e) => set({ escopo: e.target.value })} /></Field>
            <Field label="Estratégia de condução">
              <select className={inputCls} value={f.estrategiaConducao} onChange={(e) => set({ estrategiaConducao: e.target.value as FichaAberturaGro["estrategiaConducao"] })}>
                {Object.entries(GRO_STRATEGY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Porte"><input className={inputCls} value={f.justificativaPorPorte.porte} onChange={(e) => set({ justificativaPorPorte: { ...f.justificativaPorPorte, porte: e.target.value } })} /></Field>
            <Field label="Nº de trabalhadores">
              <input type="number" min={0} className={inputCls} value={f.justificativaPorPorte.numeroTrabalhadores || ""} onChange={(e) => set({ justificativaPorPorte: { ...f.justificativaPorPorte, numeroTrabalhadores: Number(e.target.value) || 0 } })} />
            </Field>
            <Field label="Justificativa por porte"><input className={inputCls} value={f.justificativaPorPorte.texto} onChange={(e) => set({ justificativaPorPorte: { ...f.justificativaPorPorte, texto: e.target.value } })} /></Field>
          </div>
          {FUNCOES.map(([funcao, rotulo]) => {
            const r = respOf(f, funcao);
            return (
              <fieldset key={funcao} className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-3">
                <legend className="px-1 text-sm font-semibold">Responsável · {rotulo}</legend>
                <Field label="Nome"><input className={inputCls} value={r.nome} onChange={(e) => setResp(funcao, { nome: e.target.value })} /></Field>
                <Field label="Papel"><input className={inputCls} value={r.papel} onChange={(e) => setResp(funcao, { papel: e.target.value })} /></Field>
                <Field label="Qualificação"><input className={inputCls} value={r.qualificacao} onChange={(e) => setResp(funcao, { qualificacao: e.target.value })} /></Field>
              </fieldset>
            );
          })}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Instrumento"><input className={inputCls} value={f.instrumento.nome} onChange={(e) => set({ instrumento: { ...f.instrumento, nome: e.target.value } })} /></Field>
            <Field label="Versão do instrumento"><input className={inputCls} value={f.instrumento.versao} onChange={(e) => set({ instrumento: { ...f.instrumento, versao: e.target.value } })} /></Field>
            <Field label="Situação do instrumento">
              <select className={inputCls} value={f.instrumento.status} onChange={(e) => set({ instrumento: { ...f.instrumento, status: e.target.value as FichaAberturaGro["instrumento"]["status"] } })}>
                {Object.entries(GRO_INSTRUMENT_STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Fonte da validação"><input className={inputCls} value={f.instrumento.fonteValidacao ?? ""} onChange={(e) => set({ instrumento: { ...f.instrumento, fonteValidacao: e.target.value } })} /></Field>
            <Field label="Data da ficha"><input type="date" className={inputCls} value={f.data} onChange={(e) => set({ data: e.target.value })} /></Field>
          </div>
        </fieldset>
        {view.canWrite ? (
          <div className="flex flex-wrap gap-2">
            <button type="submit" className={btnCls} disabled={busy}>{busy ? "Salvando…" : "Salvar ficha"}</button>
            <button type="button" className={btn2Cls} disabled={busy} onClick={() => setF(FICHA_EXEMPLO)}>Preencher com exemplo fictício</button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Somente o RH edita a ficha. Você vê a última versão salva.</p>
        )}
        <Feedback msg={msg} />
      </form>
    </Card>
  );
}

// ─── Documentos ─────────────────────────────────────────────────────────────────

function VersionRow({ v }: { v: GroVersionRecord }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border py-2 text-sm first:border-t-0" data-version={`${v.kind}:${v.version}`}>
      <span className="font-medium">{GRO_KIND_LABEL[v.kind]} · v{v.version}</span>
      <Seal status={v.status} />
      <span className="text-muted-foreground">{formatWhen(v.emittedAt)}</span>
      <code className="rounded bg-secondary px-1.5 text-xs" title={`sha-256 ${v.contentSha256}`}>{v.contentSha256.slice(0, 12)}</code>
    </li>
  );
}

function DocumentosCard({ view, actions, onChanged }: { view: GroWorkspaceView; actions: GroActions; onChanged: () => void }) {
  const [canal, setCanal] = useState("");
  const [busy, setBusy] = useState<GroKind | null>(null);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  async function emitir(kind: GroKind) {
    setBusy(kind);
    setMsg(null);
    const r = await actions.emit(kind, kind === "transparencia" ? canal : undefined);
    setBusy(null);
    if (r.ok) {
      setMsg({ tone: "ok", text: `${GRO_KIND_LABEL[kind]}: nova versão emitida como rascunho.` });
      onChanged();
    } else setMsg({ tone: "err", text: r.error });
  }
  return (
    <Card id="gro-docs" icon={<FileText aria-hidden className="size-5 text-primary" />} title="Documentos">
      {view.canWrite && (
        <div className="space-y-3">
          <Field label="Canal de resposta dos trabalhadores (para a versão de transparência)">
            <input className={inputCls} value={canal} onChange={(e) => setCanal(e.target.value)} placeholder="Ex.: CIPA e canal anônimo da empresa" />
          </Field>
          <div className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button key={k} type="button" className={btn2Cls} disabled={busy !== null} onClick={() => void emitir(k)}>
                {busy === k ? "Emitindo…" : `Emitir ${GRO_KIND_LABEL[k].toLowerCase()}`}
              </button>
            ))}
          </div>
          <Feedback msg={msg} />
        </div>
      )}
      {view.versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma versão emitida ainda.</p>
      ) : (
        <ul aria-label="Versões emitidas">{view.versions.map((v) => <VersionRow key={v.id} v={v} />)}</ul>
      )}
    </Card>
  );
}

// ─── Assinaturas ────────────────────────────────────────────────────────────────

function AssinaturasCard({ view, actions, onChanged }: { view: GroWorkspaceView; actions: GroActions; onChanged: () => void }) {
  const [nome, setNome] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const role = view.signRole;
  async function assinar(id: string) {
    setBusy(id);
    setMsg(null);
    const r = await actions.sign(id, nome);
    setBusy(null);
    if (r.ok) {
      setMsg({ tone: "ok", text: "Assinatura registrada." });
      onChanged();
    } else setMsg({ tone: "err", text: r.error });
  }
  return (
    <Card id="gro-assinaturas" icon={<FileSignature aria-hidden className="size-5 text-primary" />} title="Assinaturas">
      <p className="text-sm text-muted-foreground">
        O RH assina pela organização; o SST designado no ciclo assina como responsável técnico. Uma versão sai do rascunho quando a organização assina.
      </p>
      {role && (
        <Field label={`Seu nome, como ${role === "rt" ? "responsável técnico (SST)" : "organização"}`}>
          <input className={inputCls} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" />
        </Field>
      )}
      {view.versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">Emita um documento para poder assiná-lo.</p>
      ) : (
        <ul className="space-y-2" aria-label="Assinaturas por versão">
          {view.versions.map((v) => {
            const jaAssinou = role ? v.signatures.some((s) => s.role === role) : true;
            return (
              <li key={v.id} className="rounded-lg border border-border p-3 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{GRO_KIND_LABEL[v.kind]} · v{v.version}</span>
                  <Seal status={v.status} />
                </div>
                <ul className="mt-1 text-muted-foreground">
                  {(["organizacao", "rt"] as const).map((r) => {
                    const s = v.signatures.find((x) => x.role === r);
                    return (
                      <li key={r}>
                        {GRO_SIGN_ROLE_LABEL[r]}: {s ? `${s.name} · ${formatWhen(s.signedAt)}` : "não assinou"}
                      </li>
                    );
                  })}
                </ul>
                {role && !jaAssinou && (
                  <button type="button" className={`${btnCls} mt-2`} disabled={busy !== null || nome.trim().length < 3} onClick={() => void assinar(v.id)}>
                    {busy === v.id ? "Assinando…" : role === "rt" ? "Assinar como responsável técnico" : "Assinar pela organização"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Feedback msg={msg} />
    </Card>
  );
}

// ─── Links de leitura ───────────────────────────────────────────────────────────

function linkState(l: GroWorkspaceView["links"][number], now: number): string {
  if (l.revokedAt) return `revogado em ${formatWhen(l.revokedAt)}`;
  if (Date.parse(l.expiresAt) <= now) return "expirado";
  return `ativo até ${formatWhen(l.expiresAt)}`;
}

function LinksCard({ view, actions, onChanged, linkBase, now }: { view: GroWorkspaceView; actions: GroActions; onChanged: () => void; linkBase: string; now: number }) {
  const [aud, setAud] = useState<GroLinkAudience>("trabalhadores");
  const [dias, setDias] = useState(30);
  const [busy, setBusy] = useState(false);
  const [novo, setNovo] = useState<{ url: string; expiresAt: string } | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  if (!view.canWrite)
    return (
      <Card id="gro-links" icon={<Link2 aria-hidden className="size-5 text-primary" />} title="Links de leitura">
        <p className="text-sm text-muted-foreground">Os links de leitura são criados e revogados pelo RH.</p>
      </Card>
    );
  async function criar() {
    setBusy(true);
    setMsg(null);
    setCopiado(false);
    const r = await actions.createLink(aud, dias);
    setBusy(false);
    if (r.ok) {
      setNovo({ url: `${linkBase}/leitura/gro/${r.token}`, expiresAt: r.expiresAt });
      onChanged();
    } else setMsg({ tone: "err", text: r.error });
  }
  async function revogar(id: string) {
    setMsg(null);
    const r = await actions.revoke(id);
    if (r.ok) {
      setMsg({ tone: "ok", text: "Link revogado." });
      onChanged();
    } else setMsg({ tone: "err", text: r.error });
  }
  return (
    <Card id="gro-links" icon={<Link2 aria-hidden className="size-5 text-primary" />} title="Links de leitura">
      <div className="grid gap-3 sm:grid-cols-[1fr_10rem_auto] sm:items-end">
        <Field label="Para quem">
          <select className={inputCls} value={aud} onChange={(e) => setAud(e.target.value as GroLinkAudience)}>
            {AUDIENCES.map((a) => <option key={a} value={a}>{GRO_AUDIENCE_LABEL[a]}</option>)}
          </select>
        </Field>
        <Field label="Validade (dias)">
          <input type="number" min={1} max={365} className={inputCls} value={dias} onChange={(e) => setDias(Math.max(1, Math.min(365, Number(e.target.value) || 1)))} />
        </Field>
        <button type="button" className={btnCls} disabled={busy} onClick={() => void criar()}>{busy ? "Criando…" : "Criar link"}</button>
      </div>
      {novo && (
        <div className="space-y-2 rounded-lg border border-accent/60 bg-accent/10 p-3" data-testid="link-unico">
          <p className="text-sm font-medium">{GRO_COPY.linkOnce}</p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 break-all rounded bg-background px-2 py-1 text-xs">{novo.url}</code>
            <button
              type="button"
              className={btn2Cls}
              onClick={() => {
                void navigator.clipboard?.writeText(novo.url).then(() => setCopiado(true), () => setCopiado(false));
              }}
            >
              <Copy aria-hidden className="size-4" /> {copiado ? "Copiado" : "Copiar"}
            </button>
          </div>
        </div>
      )}
      {view.links.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum link criado.</p>
      ) : (
        <ul className="space-y-2" aria-label="Links criados">
          {view.links.map((l) => {
            const ativo = !l.revokedAt && Date.parse(l.expiresAt) > now;
            return (
              <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm">
                <span>
                  <span className="font-medium">{GRO_AUDIENCE_LABEL[l.audience]}</span>
                  <span className="text-muted-foreground"> · criado em {formatWhen(l.createdAt)} · {linkState(l, now)}</span>
                </span>
                {ativo && (
                  <button type="button" className={btn2Cls} onClick={() => void revogar(l.id)}>
                    Revogar
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Feedback msg={msg} />
    </Card>
  );
}

// ─── Tela ───────────────────────────────────────────────────────────────────────

export function GroWorkspace({
  status,
  view,
  message,
  actions,
  onChanged,
  onRetry,
  linkBase,
  now = Date.now(),
}: {
  status: GroStatus;
  view: GroWorkspaceView | null;
  message?: string;
  actions: GroActions;
  onChanged: () => void;
  onRetry: () => void;
  linkBase: string;
  now?: number;
}) {
  if (status === "loading")
    return (
      <p role="status" className="text-sm text-muted-foreground">
        Carregando os registros do GRO…
      </p>
    );
  if (status === "denied" || status === "error" || !view)
    return (
      <div role="alert" className="space-y-2 rounded-xl border border-border bg-card p-4">
        <p>{message ?? "Não foi possível carregar os registros do GRO agora. Nada foi alterado."}</p>
        {status === "error" && (
          <button type="button" className={btn2Cls} onClick={onRetry}>
            Tentar de novo
          </button>
        )}
      </div>
    );
  return (
    <div className="min-w-0 space-y-6" data-audience={view.audience}>
      <p className="rounded-lg border border-accent/50 bg-accent/10 p-3 text-sm" data-example-notice>
        {view.exampleNotice}
      </p>
      <div className="grid min-w-0 gap-6 xl:grid-cols-2">
        <FichaCard view={view} actions={actions} onChanged={onChanged} />
        <div className="min-w-0 space-y-6">
          <DocumentosCard view={view} actions={actions} onChanged={onChanged} />
          <AssinaturasCard view={view} actions={actions} onChanged={onChanged} />
          <LinksCard view={view} actions={actions} onChanged={onChanged} linkBase={linkBase} now={now} />
        </div>
      </div>
      <Card id="gro-inventario" icon={<Table2 aria-hidden className="size-5 text-primary" />} title="Inventário · formato Fig. 39">
        <p className="text-sm text-muted-foreground">
          {view.inventario.origem === "emitido"
            ? `Versão ${view.inventario.version} emitida.`
            : "Prévia: ainda não há versão emitida do inventário."}{" "}
          “Pendente” marca o que o sistema ainda não sabe; “protegido” marca recorte com menos de 5 pessoas.
        </p>
        <InventarioFig39Table inv={view.inventarioFig39} caption="Inventário de riscos psicossociais no formato da Fig. 39" />
      </Card>
      <Card id="gro-mapa" icon={<MapIcon aria-hidden className="size-5 text-primary" />} title="Mapa da árvore GRO">
        <p className="text-sm text-muted-foreground">Onde a plataforma já produz evidência e onde ainda há lacuna. Não é atestado de conformidade.</p>
        <ArvoreGroMap />
      </Card>
      <p className="text-xs text-muted-foreground">{GRO_COPY.disclaimer}</p>
    </div>
  );
}
