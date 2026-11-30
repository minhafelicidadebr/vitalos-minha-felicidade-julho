// Bem-Estar TV: contrato editorial dos episódios. Puro, sem importar de domain/.
// Cada ativo (capa, player, transcrição, uso em IA) tem direito próprio; direito ausente, vencido ou
// revogado retira o ativo das superfícies afetadas, inclusive da recuperação da RAG.

export type RightStatus = "unreviewed" | "pending_review" | "authorized" | "revoked";
export type CaptionState = "pt_br_confirmed" | "pt_available" | "pt_unavailable" | "unverified";
export type Profile = "colaborador" | "lideranca" | "rh" | "sst";
export type Lens = "Q1" | "Q2" | "Q3" | "Q4" | "Q5";
export type EditorialStatus = "draft" | "in_review" | "published" | "withdrawn";

export interface Right {
  status: RightStatus;
  /** Base do direito (ex.: "embed oficial do TED"), para rastrear a origem. */
  basis: string;
  reviewedAt: string | null;
  /** Direito vencido some como se estivesse revogado. */
  expiresAt: string | null;
}

export interface Rights {
  cover: Right;
  embed: Right;
  transcript: Right;
  /** Uso do texto da ficha (e, se um dia houver, da transcrição) em recuperação/IA. */
  aiUse: Right;
}

export type EvidenceGrade = "associacao" | "revisao" | "orientacao_oficial" | "qualitativo";

export interface ResearchClaim {
  id: string;
  /** O que a pesquisa sustenta, sem ampliar o que a fonte diz. */
  text: string;
  grade: EvidenceGrade;
  source: {
    title: string;
    citation: string;
    investigated: string;
    observed: string;
    limits: string;
    url: string;
  };
}

export interface PracticeChoice {
  text: string;
  feedback: string;
  fits: boolean;
}

export interface Practice {
  competency: string;
  scenario: string;
  choices: PracticeChoice[];
  /** Pergunta de recuperação e o que lembrar. */
  recall: { question: string; answer: string };
  /** Outro contexto que exige a mesma competência (revisão espaçada). */
  review: { question: string; answer: string };
  /** O que observar no trabalho depois da prática. */
  observe: string;
}

export interface QuizItem {
  question: string;
  options: Array<{ text: string; why: string; correct: boolean }>;
}

export interface Ficha {
  /** Pergunta curta antes do vídeo, para orientar a atenção. */
  preQuestion: string;
  /** 1. O que a palestra apresenta: tese atribuída ao palestrante, resumo editorial a conferir. */
  presents: { text: string; speakerAttribution: string; verifiedAgainstSource: boolean };
  /** 2. O que a pesquisa sustenta. Vazio = nenhuma fonte de pesquisa verificada nesta versão. */
  research: ResearchClaim[];
  /** 3. Como experimentar na VitalOS: exercício original, adaptação didática declarada. */
  experiment: Partial<Record<Profile, Practice>>;
  didacticAdaptation: string;
  quiz: QuizItem[];
  cards: Array<{ front: string; back: string }>;
  reflection: string;
}

export interface Episode {
  id: string;
  /** Identificador do provedor (slug validado) usado para gerar as URLs oficiais. */
  providerId: string;
  provider: "TED";
  titleOriginal: string;
  titlePt: string;
  speaker: string;
  year: number;
  /** Duração só aparece quando verificada no player. */
  durationSec: number | null;
  captions: CaptionState;
  rights: Rights;
  editorial: {
    status: EditorialStatus;
    version: number;
    reviewedAt: string | null;
    reviewer: string | null;
  };
  tags: {
    themes: string[];
    lenses: Lens[];
    dimensions: string[];
    profiles: Profile[];
    competencies: string[];
  };
  /** Mapeamento herdado do inventário: aproximação editorial, não correspondência direta. */
  mapping: { perma: string; fib: string; ods: string; kind: "editorial_approximation" | "direct" };
  ficha: Ficha | null;
}
