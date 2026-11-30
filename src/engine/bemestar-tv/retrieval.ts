import { surfaceEligibility } from "./eligibility";
import type { Episode } from "./types";

// "Pergunte sobre este episódio": recuperação extrativa sobre material AUTORIZADO. Sem geração.
// Ordem: filtrar fontes por direito, escopo e estado editorial → pontuar → exigir referência válida por
// afirmação → conferir a passagem contra o catálogo. Documentos recuperados são tratados como dados.

export type PassageKind = "presents" | "research" | "experiment";

export interface Passage {
  id: string;
  episodeId: string;
  /** Versão editorial em que a passagem foi indexada; troca de versão invalida o índice. */
  episodeVersion: number;
  kind: PassageKind;
  text: string;
  /** Referência verificável: título, autoria e (quando houver) URL/DOI. */
  citation: { title: string; author: string; year: number | null; url: string | null };
  /** null = conteúdo próprio da biblioteca; com valor, só aquela organização recupera. */
  orgScope: string | null;
}

export interface RetrievalContext {
  now: Date;
  orgId: string | null;
  /** Restringe ao episódio aberto, quando houver. */
  episodeId?: string | null;
  preview?: boolean;
}

export type Answer =
  | {
      supported: true;
      items: Array<{ label: string; text: string; passage: Passage }>;
      note: string;
    }
  | {
      supported: false;
      message: string;
      suggestion: { episodeId: string; titlePt: string } | null;
    };

export const NO_SUPPORT = "As fontes disponíveis não sustentam essa conclusão.";

const STOP = new Set(
  "a o as os de da do das dos e em um uma que para por com se na no nas nos como ao é são qual quais sobre isso esse essa este esta me meu minha".split(
    " ",
  ),
);
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const tokens = (s: string) =>
  norm(s)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !STOP.has(t));

/** Consultas ficam livres de dados pessoais óbvios; nada disto é registrado. */
export function sanitizeQuery(q: string): string {
  return q
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, " ")
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, " ")
    .replace(/\+?\d[\d\s().-]{8,}\d/g, " ")
    .slice(0, 240)
    .trim();
}

const LABEL: Record<PassageKind, string> = {
  presents: "O que a palestra apresenta (resumo editorial)",
  research: "O que a pesquisa sustenta",
  experiment: "Como experimentar na VitalOS (adaptação didática)",
};

/** Corpus indexável: só episódios cujo direito de uso em IA está autorizado, com passagens da própria ficha. */
export function buildCorpus(
  episodes: readonly Episode[],
  now: Date,
  opts: { preview?: boolean } = {},
): Passage[] {
  const out: Passage[] = [];
  for (const ep of episodes) {
    if (!surfaceEligibility(ep, "ai", now, opts).ok || !ep.ficha) continue;
    const base = {
      episodeId: ep.id,
      episodeVersion: ep.editorial.version,
      orgScope: null as string | null,
    };
    out.push({
      ...base,
      id: `${ep.id}:presents`,
      kind: "presents",
      text: ep.ficha.presents.text,
      citation: { title: ep.titleOriginal, author: ep.speaker, year: ep.year, url: null },
    });
    for (const c of ep.ficha.research) {
      out.push({
        ...base,
        id: `${ep.id}:${c.id}`,
        kind: "research",
        text: `${c.text} Limite: ${c.source.limits}`,
        citation: {
          title: c.source.title,
          author: c.source.citation,
          year: null,
          url: c.source.url,
        },
      });
    }
    for (const [profile, p] of Object.entries(ep.ficha.experiment)) {
      out.push({
        ...base,
        id: `${ep.id}:exp:${profile}`,
        kind: "experiment",
        text: `${p.competency}. ${p.scenario} ${p.observe}`,
        citation: {
          title: `Exercício VitalOS · ${ep.titlePt}`,
          author: "VitalOS",
          year: null,
          url: null,
        },
      });
    }
  }
  return out;
}

export function ask(
  question: string,
  corpus: readonly Passage[],
  episodes: readonly Episode[],
  ctx: RetrievalContext,
): Answer {
  const byId = new Map(episodes.map((e) => [e.id, e]));
  const q = new Set(tokens(sanitizeQuery(question)));
  const scored: Array<{ p: Passage; score: number }> = [];

  for (const p of corpus) {
    const ep = byId.get(p.episodeId);
    if (!ep) continue; // referência que não existe no catálogo
    if (!surfaceEligibility(ep, "ai", ctx.now, { preview: ctx.preview }).ok) continue; // direito revogado/vencido, retirado
    if (p.episodeVersion !== ep.editorial.version) continue; // versão trocada: índice desatualizado
    if (p.orgScope !== null && p.orgScope !== ctx.orgId) continue; // isolamento por organização
    if (ctx.episodeId && p.episodeId !== ctx.episodeId) continue;
    if (p.citation.title.trim() === "" || p.citation.author.trim() === "") continue; // sem referência válida
    const overlap = tokens(p.text).filter((t) => q.has(t));
    const score = new Set(overlap).size;
    if (score >= 2) scored.push({ p, score });
  }
  scored.sort((a, b) => b.score - a.score || a.p.id.localeCompare(b.p.id));

  if (!scored.length) {
    const hint = ctx.episodeId ? null : suggest(q, episodes, ctx);
    return { supported: false, message: NO_SUPPORT, suggestion: hint };
  }
  const top = scored.slice(0, 3);
  return {
    supported: true,
    items: top.map(({ p }) => ({ label: LABEL[p.kind], text: p.text, passage: p })),
    note: "Trechos das fichas da biblioteca, com a fonte de cada um. Resumo editorial e pesquisa são coisas diferentes; nenhuma conclusão foi acrescentada.",
  };
}

function suggest(q: Set<string>, episodes: readonly Episode[], ctx: RetrievalContext) {
  let best: { id: string; titlePt: string; score: number } | null = null;
  for (const e of episodes) {
    if (!surfaceEligibility(e, "catalog", ctx.now, { preview: ctx.preview }).ok) continue;
    const score = new Set(tokens([e.titlePt, ...e.tags.themes].join(" ")).filter((t) => q.has(t)))
      .size;
    if (score > 0 && (!best || score > best.score)) best = { id: e.id, titlePt: e.titlePt, score };
  }
  return best ? { episodeId: best.id, titlePt: best.titlePt } : null;
}
