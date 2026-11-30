import { isInCatalog } from "./eligibility";
import type { Episode, Lens, Profile } from "./types";

// Primeira versão: regras determinísticas e auditáveis. Cada recomendação carrega os motivos da seleção.
// Ordem: elegibilidade → sinal utilizável → pertinência → explicação. Assistir um vídeo nunca altera índice.

export interface AggregateSignal {
  /** Dimensão/fator publicado (ex.: "satisfacao_empresa"). */
  dimension: string;
  lens: Lens;
  /** O sinal só vale se publicado, autorizado para esta sessão e acima do limiar de agregação. */
  published: boolean;
  authorizedForSession: boolean;
  suppressed: boolean;
}

export interface RecommendContext {
  now: Date;
  role: Profile | null;
  moduleEnabled: boolean;
  /** Fase atual do ciclo (lente), quando conhecida. */
  phase: Lens | null;
  signals: readonly AggregateSignal[];
  /** Tema escolhido pela pessoa; só desempata opções igualmente pertinentes. */
  preferredTheme?: string | null;
  dismissed?: readonly string[];
  preview?: boolean;
}

export type Basis = "sinal_agregado" | "fase_e_papel" | "tema_escolhido" | "curadoria_geral";

export interface Recommendation {
  episode: Episode;
  basis: Basis;
  score: number;
  /** Motivos autorizados, na ordem da decisão. Nunca expõem resultado de equipe sem leitura autorizada. */
  reasons: string[];
  competency: string | null;
  /** Estado da leitura, para o "Por que recebi esta recomendação?". */
  signalNote: string;
}

// Relação temática (orienta navegação; não é correspondência com item de instrumento).
const SIGNAL_TO_THEME: Record<string, string[]> = {
  satisfacao_empresa: ["comunicacao", "devolutiva", "escuta"],
};

export function usableSignals(signals: readonly AggregateSignal[]): AggregateSignal[] {
  return signals.filter((s) => s.published && s.authorizedForSession && !s.suppressed);
}

export function recommend(
  episodes: readonly Episode[],
  ctx: RecommendContext,
  limit = 3,
): { items: Recommendation[]; empty: string | null } {
  if (!ctx.moduleEnabled)
    return { items: [], empty: "O módulo não está habilitado para a sua organização." };
  if (!ctx.role) {
    return {
      items: [],
      empty:
        "Ainda não foi possível identificar o seu papel; a biblioteca segue aberta para exploração.",
    };
  }

  const usable = usableSignals(ctx.signals);
  const protectedOrOff = ctx.signals.length > 0 && usable.length === 0;
  const signalNote = usable.length
    ? "Há uma leitura agregada autorizada para esta sessão."
    : protectedOrOff
      ? "A leitura está indisponível ou protegida (grupo pequeno); por isso a indicação usa a fase, o seu papel e o tema, sem inferir nada sobre a sua equipe."
      : "Não há leitura publicada para esta sessão; a indicação usa a fase, o seu papel e o tema.";

  const scored: Recommendation[] = [];
  for (const ep of episodes) {
    if (!isInCatalog(ep, ctx.now, { preview: ctx.preview })) continue; // 1. elegibilidade
    if (ctx.dismissed?.includes(ep.id)) continue;
    if (!ep.tags.profiles.includes(ctx.role)) continue;
    const practice = ep.ficha?.experiment[ctx.role] ?? null;
    if (!practice) continue; // sem tarefa que caiba ao perfil, não há o que recomendar

    const reasons: string[] = [];
    let score = 1;
    let basis: Basis = "curadoria_geral";

    const themeHit = usable.some((s) =>
      (SIGNAL_TO_THEME[s.dimension] ?? []).some((t) => ep.tags.themes.includes(t)),
    );
    if (themeHit) {
      score += 5;
      basis = "sinal_agregado";
      reasons.push(
        "Uma leitura agregada autorizada aponta para este tema; ela, por si só, não diz o que ocorre na sua equipe.",
      );
    }
    if (ctx.phase && ep.tags.lenses.includes(ctx.phase)) {
      score += 3;
      if (basis === "curadoria_geral") basis = "fase_e_papel";
      reasons.push(`Combina com a fase atual do ciclo (${ctx.phase}).`);
    }
    score += 2;
    reasons.push(`Há uma prática pensada para o seu papel: ${practice.competency}.`);
    if (ctx.preferredTheme && ep.tags.themes.includes(ctx.preferredTheme)) {
      score += 1; // preferência só ordena opções igualmente pertinentes
      if (basis === "curadoria_geral") basis = "tema_escolhido";
      reasons.push("É do tema que você escolheu.");
    }
    scored.push({
      episode: ep,
      basis,
      score,
      reasons,
      competency: practice.competency,
      signalNote,
    });
  }
  scored.sort((a, b) => b.score - a.score || a.episode.id.localeCompare(b.episode.id));
  const items = scored.slice(0, limit);
  return {
    items,
    empty: items.length
      ? null
      : "Nenhum episódio elegível para o seu papel agora; explore a biblioteca inteira.",
  };
}
