// G1 · Ficha de abertura do GRO psicossocial — motor PURO, sem persistência.
//
// Antes de abrir uma onda de avaliação, a organização registra: a decisão da direção e o escopo
// (folha 1.1), os responsáveis e a qualificação de quem aplica (1.2), a estratégia de condução
// justificada pelo porte (1.3) e o instrumento com o seu status de validação (1.4). `avaliarFicha`
// diz se a onda pode abrir, em que modo, e lista cada pendência com a folha da árvore GRO e uma
// mensagem clara. Não grava nada, não calcula risco e não muda nenhum critério.
//
// Decisão D1 (docs/vitalos/decisions/DECISAO_ARVORE_GRO_Q1_ONDA1_2026-12-16.md): instrumento
// demonstrativo abre a onda só como ensaio educativo, com aviso obrigatório; nunca como
// diagnóstico validado. Questionário em grupo com menos de 5 trabalhadores não produz nenhum
// resultado (k = 5), então bloqueia e sugere oficina ou observação (G8).

export const K_MINIMO_FICHA = 5;

export type EstrategiaConducao = "questionario" | "oficina" | "observacao" | "combinada";
export type FuncaoResponsavel = "elaboracao" | "aplicacao" | "aprovacao";
export type StatusInstrumento = "validado_com_respaldo" | "demonstrativo" | "nenhum";

export interface FichaAberturaGro {
  organizacao: string;
  estabelecimento: string;
  decisaoDirecao: { texto: string; aprovadoPor: string; data: string };
  escopo: string;
  estrategiaConducao: EstrategiaConducao;
  justificativaPorPorte: { porte: string; numeroTrabalhadores: number; texto: string };
  responsaveis: Array<{ nome: string; papel: string; qualificacao: string; funcao: FuncaoResponsavel }>;
  instrumento: { nome: string; versao: string; status: StatusInstrumento; fonteValidacao?: string };
  data: string;
}

export type FolhaFicha = "1.1" | "1.2" | "1.3" | "1.4";

export type CodigoPendenciaFicha =
  | "organizacao_ausente"
  | "decisao_direcao_incompleta"
  | "decisao_direcao_data_invalida"
  | "escopo_ausente"
  | "data_ficha_invalida"
  | "sem_aplicador_qualificado"
  | "sem_responsavel_elaboracao"
  | "sem_responsavel_aprovacao"
  | "numero_trabalhadores_invalido"
  | "justificativa_porte_ausente"
  | "questionario_grupo_pequeno"
  | "combinada_grupo_pequeno"
  | "instrumento_ausente"
  | "instrumento_sem_identificacao"
  | "validacao_sem_fonte"
  | "instrumento_demonstrativo";

export interface PendenciaFicha {
  folha: FolhaFicha;
  codigo: CodigoPendenciaFicha;
  /** `bloqueia` impede abrir a onda; `aviso` permite, mas precisa ficar visível. */
  severidade: "bloqueia" | "aviso";
  mensagem: string;
}

export type ModoOnda = "avaliacao" | "ensaio_educativo";

export interface AvaliacaoFicha {
  podeAbrirOnda: boolean;
  /** null quando a onda não pode abrir. */
  modo: ModoOnda | null;
  /** Textos que a tela e os documentos da onda DEVEM exibir. */
  avisosObrigatorios: string[];
  pendencias: PendenciaFicha[];
}

export const AVISO_INSTRUMENTO_DEMONSTRATIVO =
  "Ensaio educativo: o instrumento desta onda é demonstrativo e não é diagnóstico validado (Guia 17.1.1).";

const vazio = (s: string | undefined | null) => !s || s.trim().length === 0;
const dataIso = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

export function avaliarFicha(ficha: FichaAberturaGro): AvaliacaoFicha {
  const p: PendenciaFicha[] = [];
  const add = (folha: FolhaFicha, codigo: CodigoPendenciaFicha, severidade: PendenciaFicha["severidade"], mensagem: string) =>
    p.push({ folha, codigo, severidade, mensagem });

  // 1.1 · compromisso da direção e escopo
  if (vazio(ficha.organizacao) || vazio(ficha.estabelecimento))
    add("1.1", "organizacao_ausente", "bloqueia", "Informe a organização e o estabelecimento avaliado.");
  const d = ficha.decisaoDirecao;
  if (vazio(d.texto) || vazio(d.aprovadoPor))
    add("1.1", "decisao_direcao_incompleta", "bloqueia", "Registre o texto da decisão da direção e quem a aprovou.");
  if (!dataIso(d.data))
    add("1.1", "decisao_direcao_data_invalida", "bloqueia", "A decisão da direção precisa de data válida (AAAA-MM-DD).");
  if (vazio(ficha.escopo)) add("1.1", "escopo_ausente", "bloqueia", "Descreva o escopo: unidades, áreas e grupos incluídos.");
  if (!dataIso(ficha.data)) add("1.1", "data_ficha_invalida", "bloqueia", "A ficha precisa de data válida (AAAA-MM-DD).");

  // 1.2 · responsáveis e competência
  const com = (f: FuncaoResponsavel) => ficha.responsaveis.filter((r) => r.funcao === f && !vazio(r.nome) && !vazio(r.papel));
  if (!com("aplicacao").some((r) => !vazio(r.qualificacao)))
    add("1.2", "sem_aplicador_qualificado", "bloqueia", "Indique quem aplica a avaliação e a qualificação dessa pessoa.");
  if (com("elaboracao").length === 0)
    add("1.2", "sem_responsavel_elaboracao", "aviso", "Indique o responsável técnico pela elaboração; ele assina a elaboração do inventário.");
  if (com("aprovacao").length === 0)
    add("1.2", "sem_responsavel_aprovacao", "aviso", "Indique quem aprova pela organização; a organização aprova e assina o inventário e o plano.");

  // 1.3 · estratégia de condução por porte
  const n = ficha.justificativaPorPorte.numeroTrabalhadores;
  const nValido = Number.isInteger(n) && n > 0;
  if (!nValido)
    add("1.3", "numero_trabalhadores_invalido", "bloqueia", "Informe o número de trabalhadores do escopo (inteiro maior que zero).");
  if (vazio(ficha.justificativaPorPorte.porte) || vazio(ficha.justificativaPorPorte.texto))
    add("1.3", "justificativa_porte_ausente", "aviso", "Justifique a estratégia de condução pelo porte do estabelecimento.");
  if (nValido && n < K_MINIMO_FICHA && ficha.estrategiaConducao === "questionario")
    add(
      "1.3",
      "questionario_grupo_pequeno",
      "bloqueia",
      `Com menos de ${K_MINIMO_FICHA} trabalhadores, o questionário não gera nenhum resultado sem expor pessoas. Use oficina ou observação do trabalho (G8).`,
    );
  if (nValido && n < K_MINIMO_FICHA && ficha.estrategiaConducao === "combinada")
    add(
      "1.3",
      "combinada_grupo_pequeno",
      "aviso",
      `Com menos de ${K_MINIMO_FICHA} trabalhadores, a parte de questionário não gera resultado; a avaliação se apoia na oficina e na observação (G8).`,
    );

  // 1.4 · ferramenta válida
  const inst = ficha.instrumento;
  const usaQuestionario = ficha.estrategiaConducao === "questionario" || ficha.estrategiaConducao === "combinada";
  if (inst.status === "nenhum") {
    if (usaQuestionario)
      add("1.4", "instrumento_ausente", "bloqueia", "A estratégia usa questionário: declare o instrumento e o status de validação.");
  } else {
    if (vazio(inst.nome) || vazio(inst.versao))
      add("1.4", "instrumento_sem_identificacao", "bloqueia", "Informe o nome e a versão do instrumento.");
    if (inst.status === "validado_com_respaldo" && vazio(inst.fonteValidacao))
      add("1.4", "validacao_sem_fonte", "bloqueia", "Instrumento declarado validado precisa citar a fonte da validação.");
    if (inst.status === "demonstrativo") add("1.4", "instrumento_demonstrativo", "aviso", AVISO_INSTRUMENTO_DEMONSTRATIVO);
  }

  const podeAbrirOnda = !p.some((x) => x.severidade === "bloqueia");
  const demonstrativo = inst.status === "demonstrativo";
  return {
    podeAbrirOnda,
    modo: podeAbrirOnda ? (demonstrativo ? "ensaio_educativo" : "avaliacao") : null,
    avisosObrigatorios: demonstrativo ? [AVISO_INSTRUMENTO_DEMONSTRATIVO] : [],
    pendencias: p,
  };
}
