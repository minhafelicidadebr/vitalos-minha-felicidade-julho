// Contrato mínimo entre o eixo empresarial e a Academia (direção 1: contexto autorizado → Academia).
// Puro. Quem monta o contexto é o SERVIDOR, a partir da sessão e do que a pessoa já pode ver; o cliente nunca
// informa papel, organização nem prioridade. A Academia usa o contexto SÓ para explicar uma recomendação:
// recomendação educacional não prevê efeito.
//
// Contexto ausente, protegido ou sem publicação ⇒ `origem = "nenhuma"` e a Academia oferece exploração
// educativa geral. Nunca se infere uma prioridade que não está publicada.
import type { AuthorizedSignal } from "./study-progress";

export type AcademiaStage = "Q1" | "Q2" | "Q5";
export type AcademiaContextOrigin = "leitura_publicada" | "nenhuma";
export type AcademiaAllowedAction = "explorar" | "propor" | "registrar";

export interface AcademiaContext {
  /** Etapa do ciclo à qual a prioridade pertence; null quando não há contexto. */
  etapa: AcademiaStage | null;
  origem: AcademiaContextOrigin;
  /** Referência opaca e estável da leitura publicada; nunca um valor, um id interno nem um recorte pequeno. */
  referenciaDaLeitura: string | null;
  /** Rótulo JÁ publicado do fator (ou da dimensão, quando houver mapeamento); nunca texto livre. */
  fatorOuDimensaoPublicavel: string | null;
  acaoPermitida: AcademiaAllowedAction;
  /** Para a ação "registrar": todas as ações da organização ou só as atribuídas à pessoa. */
  escopoDoRegistro: "organizacao" | "proprias_acoes" | null;
  /** Frase para a interface explicar de onde veio a sugestão. */
  motivo: string;
}

export interface ContextAction {
  id: string;
  rank: number;
  status: "planejada" | "em_execucao" | "concluida" | "em_vigilancia" | "interrompida";
  dueOn: string | null;
  source: { waveId: string; cohortId: string; factorId: string; factorName: string };
}

export interface ContextPlan {
  status: "draft" | "active" | "closed";
  actions: readonly ContextAction[];
}

/** FNV-1a de 32 bits: referência estável e opaca (não é segredo nem prova de integridade). */
function fnv1a(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

export function readingReference(source: ContextAction["source"]): string {
  return `lp-${fnv1a(`${source.waveId}|${source.cohortId}|${source.factorId}`)}`;
}

const REGISTER_ROLES = new Set(["RH_ADMIN", "CHRO"]);
const LEADER_ROLE = "LIDER_EQUIPE";
const PROPOSE_ROLES = new Set(["COLABORADOR", "EMBAIXADOR"]);

export function allowedActionFor(role: string | null | undefined): {
  acao: AcademiaAllowedAction;
  escopo: AcademiaContext["escopoDoRegistro"];
} {
  if (role && REGISTER_ROLES.has(role)) return { acao: "registrar", escopo: "organizacao" };
  if (role === LEADER_ROLE) return { acao: "registrar", escopo: "proprias_acoes" };
  if (role && PROPOSE_ROLES.has(role)) return { acao: "propor", escopo: null };
  return { acao: "explorar", escopo: null };
}

const OPEN = new Set<ContextAction["status"]>(["planejada", "em_execucao", "em_vigilancia"]);

function byPriority(a: ContextAction, b: ContextAction): number {
  return (
    a.rank - b.rank ||
    (a.dueOn ?? "9999-12-31").localeCompare(b.dueOn ?? "9999-12-31") ||
    a.id.localeCompare(b.id)
  );
}

/**
 * Deriva o contexto da prioridade a partir dos planos ATIVOS já autorizados para a sessão.
 * Ordem: menor `rank` entre as ações em aberto, depois o prazo mais próximo, depois o id (desempate estável).
 * Sem ação em aberto, mas com ações concluídas: etapa Q5 (próxima conversa: o que observar e avaliar).
 */
export function deriveAcademiaContext(input: {
  role: string | null | undefined;
  plans: readonly ContextPlan[];
}): AcademiaContext {
  const { acao, escopo } = allowedActionFor(input.role);
  const actions = input.plans.filter((p) => p.status === "active").flatMap((p) => p.actions);
  const open = actions.filter((a) => OPEN.has(a.status)).sort(byPriority)[0];
  if (open) {
    return {
      etapa: "Q2",
      origem: "leitura_publicada",
      referenciaDaLeitura: readingReference(open.source),
      fatorOuDimensaoPublicavel: open.source.factorName,
      acaoPermitida: acao,
      escopoDoRegistro: escopo,
      motivo: `A prioridade em andamento vem de uma leitura publicada: fator ${open.source.factorName}. A Academia usa isso só para explicar a sugestão; não prevê efeito.`,
    };
  }
  const done = actions.filter((a) => a.status === "concluida").sort(byPriority)[0];
  if (done) {
    return {
      etapa: "Q5",
      origem: "leitura_publicada",
      referenciaDaLeitura: readingReference(done.source),
      fatorOuDimensaoPublicavel: done.source.factorName,
      acaoPermitida: acao,
      escopoDoRegistro: escopo,
      motivo:
        "As ações do ciclo estão concluídas: a próxima conversa é sobre o que observar e o que ainda precisa ser avaliado.",
    };
  }
  return {
    etapa: null,
    origem: "nenhuma",
    referenciaDaLeitura: null,
    fatorOuDimensaoPublicavel: null,
    acaoPermitida: acao,
    escopoDoRegistro: escopo,
    motivo:
      "Não há leitura publicada utilizável para o seu papel agora: a Academia oferece exploração educativa geral.",
  };
}

/**
 * Ponte para a recomendação explicável da Academia (`recommendFromSignal`). Só produz sinal quando existe um
 * vínculo VERIFICÁVEL e editorial entre o fator publicado e um tema do catálogo (`links`, por fator). Hoje a
 * tabela de vínculos é vazia: o resultado é sempre `null` e a Academia recomenda por tema escolhido ou
 * curadoria editorial. Não se inventa vínculo por semelhança de nome.
 */
export function signalFromContext(
  ctx: AcademiaContext,
  role: string,
  links: Readonly<Record<string, { theme: string; verifiableLink: string }>> = {},
): AuthorizedSignal | null {
  if (ctx.origem !== "leitura_publicada" || !ctx.fatorOuDimensaoPublicavel) return null;
  const link = links[ctx.fatorOuDimensaoPublicavel];
  if (!link) return null;
  return {
    origin: `leitura publicada ${ctx.referenciaDaLeitura}`,
    synthetic: false,
    publishable: true,
    eligibleRoles: [role],
    theme: link.theme,
    verifiableLink: link.verifiableLink,
  };
}
