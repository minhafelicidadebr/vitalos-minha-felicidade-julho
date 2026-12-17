// Conteúdo do Mundo do Driver (W4). Texto próprio da VitalOS; a estrutura espelha a página de
// aprendizagem do driver do app de referência, sem copiar conteúdo. Tudo o que é científico vem do
// crosswalk (hipótese, intervenção e estudo indicado em cada célula) e do catálogo de medidas do PGR;
// estudo sem verificação no Evidence Registry aparece com o selo "a conferir". Nada aqui inventa
// efeito, percentual ou referência. Toda ação mira a organização do trabalho (I8), nunca a pessoa.
import type { AdaptiveQuizBank, AdaptiveQuizItem } from "@/engine/learning/adaptive-quiz-engine";
import type { CopilotKnowledgeBase, KnowledgeChunk } from "@/engine/ai/copilot-engine";
import type { CrosswalkCell, CrosswalkDriver, CrosswalkRegistry } from "@/engine/nr1/crosswalk-engine";
import type { ControlTier, PgrMeasureSeed } from "@/engine/nr1/pgr-engine";
import { driverCells, synergicDrivers } from "@/engine/nr1/driver-world-engine";
import { PAINEL_P3_COPY, PLAYBOOK_ORIENTACOES } from "./playbook-orientacoes";

export const TIER_ORDER: readonly ControlTier[] = ["eliminacao", "organizacao", "administrativa", "monitoramento"];
export const TIER_LABEL: Record<ControlTier, string> = PAINEL_P3_COPY.acao.tier;

/** Frase-guia e "Sobre este tema" de cada driver canônico (texto próprio). */
export const DRIVER_SOBRE: Readonly<Record<string, { frase: string; sobre: string }>> = {
  carga: {
    frase: "O trabalho precisa caber no tempo, na equipe e na capacidade humana.",
    sobre: "Trata de quanto se pede, em que ritmo e com que recuperação. A pergunta do GRO não é se as pessoas aguentam, e sim se a demanda está dimensionada: metas, prazos, picos e quadro.",
  },
  autonomia: {
    frase: "Quem faz o trabalho influencia como, quando e em que ritmo ele acontece.",
    sobre: "Trata da margem de decisão sobre a própria tarefa. Alta exigência com pouca margem é a combinação que mais tensiona; ampliar a influência é mexer no desenho do trabalho, não na motivação.",
  },
  clareza: {
    frase: "Papéis, prioridades e mudanças compreendidos sem adivinhação.",
    sobre: "Trata de saber o que é esperado, o que vem antes e o que vai mudar. Ambiguidade e mudança sem aviso geram retrabalho e tensão; a resposta é processo e comunicação, não esforço individual.",
  },
  lideranca: {
    frase: "A chefia organiza, apoia e remove obstáculos — não só cobra.",
    sobre: "Trata do papel da liderança como parte da organização do trabalho. A liderança precisa de tempo, rotina e autoridade para distribuir carga, antecipar mudanças e responder ao que a equipe aponta.",
  },
  apoio: {
    frase: "Cooperação e ajuda mútua que existem dentro do horário de trabalho.",
    sobre: "Trata da ajuda de colegas e chefia e do senso de comunidade. Apoio protege quando é parte da rotina — espaços, tempo e arranjos de cooperação —, não quando depende de boa vontade.",
  },
  confianca: {
    frase: "Falar, discordar e apontar problemas com segurança — e ver resposta.",
    sobre: "Trata da voz das pessoas sobre o trabalho e da coerência de quem decide. Canal de escuta só gera confiança quando há devolutiva do que foi feito com o que se ouviu.",
  },
  justica: {
    frase: "Esforço reconhecido com critérios claros e iguais para todos.",
    sobre: "Trata de reconhecimento, critérios e distribuição de esforço. Injustiça percebida pesa; a resposta é tornar critérios explícitos e coerentes, não premiar indivíduos.",
  },
  inclusao: {
    frase: "Dignidade e proteção para todas as pessoas, sem exceção.",
    sobre: "Trata de pertencimento e de ambiente livre de violência e assédio. Comportamento ofensivo é desfecho que pede resposta imediata e canal seguro; a prevenção está nas regras e práticas do lugar.",
  },
  proposito: {
    frase: "Saber por que o trabalho importa e para quem ele serve.",
    sobre: "Trata do sentido da tarefa. Sentido não se impõe por discurso: aparece quando a atividade se liga a quem ela beneficia e quando tarefas sem propósito são retiradas.",
  },
  aprendizagem: {
    frase: "O trabalho permite aprender, crescer e usar as próprias capacidades.",
    sobre: "Trata de tempo e espaço para aprender no trabalho. Desenvolvimento conta quando cabe na jornada e se aplica à tarefa real, não quando vira mais uma demanda.",
  },
  realizacao: {
    frase: "Metas claras, possíveis e celebradas em conjunto.",
    sobre: "Trata de alcançar e ver o resultado do trabalho coletivo. Metas inalcançáveis ou mudando o tempo todo corroem a realização; o ajuste é no desenho das metas.",
  },
  futuro: {
    frase: "Continuidade e previsibilidade sobre o próprio trabalho.",
    sobre: "Trata da segurança sobre o que vem pela frente. Reestruturações sem comunicação ampliam a insegurança; avisar cedo e com transparência é medida de organização do trabalho.",
  },
};

export const DRIVER_WORLD_COPY = {
  pageTitle: (label: string) => `${label} · Mundo do Driver · VitalOS`,
  voltar: "Todos os drivers",
  pilar: (macro: string) => `Macrocamada · ${macro}`,
  sobreTitulo: "Sobre este tema",
  comecar: "Começar pela apresentação",
  naoEncontrado: { title: "Driver não encontrado", body: "Este driver não faz parte da matriz atual. Volte ao catálogo e escolha um dos 12." },
  apresentacao: {
    titulo: "Apresentação guiada",
    sub: "Quatro cenas curtas, em texto. Leia no seu ritmo; a transcrição completa fica logo abaixo.",
    anterior: "Cena anterior",
    proxima: "Próxima cena",
    cena: (i: number, n: number) => `Cena ${i} de ${n}`,
    transcricao: "Transcrição completa",
    papel: "apresentação",
    // Narração gravada (17/12/2026): voz humana já existente, reaproveitada sem edição.
    subNarrada: "Quatro cenas com narração gravada. Toque em Ouvir quando quiser: as cenas acompanham a fala, e a transcrição fica logo abaixo.",
    ouvir: "Ouvir a narração",
    pausar: "Pausar a narração",
    mudo: "Silenciar",
    som: "Ativar o som",
    tempo: (atual: string, total: string) => `${atual} de ${total}`,
    transcricaoNarrada: "Transcrição da narração",
    origem: (origem: string) => `Narração: ${origem}. Gravada para o app de origem; o texto falado está na transcrição.`,
    diferencas: "O que a fala cita e esta página não tem",
    preparo: "Narração em preparação. Por enquanto, a apresentação é em texto.",
    ouvirTambem: "Ouvir também",
    erroAudio: "Não foi possível tocar o áudio agora. A transcrição continua disponível.",
  },
  porque: {
    titulo: "Por que este driver para a sua organização",
    posicao: (rank: number, total: number) => `Posição ${rank} de ${total} só pela exposição medida`,
    semMedicao: "Ainda não há exposição publicada para posicionar este driver; o conteúdo vale como preparação.",
    topo: (dim: string, load: number) => `Dimensão mais exposta ligada a ele: ${dim} (${load}/100)`,
    prioridade: "Par prioritário com exposição elevada (60/100 ou mais)",
    pesos: "Peso na matriz (força da ligação com cada dimensão do Q1)",
  },
  estacoes: {
    titulo: "Estações de aprendizagem",
    sub: "Cada estação abre no palco abaixo.",
    itens: [
      { tab: "praticas", title: "Práticas", body: "Medidas na hierarquia de controle, da fonte ao acompanhamento." },
      { tab: "assistente", title: "Assistente", body: "Pergunte; a resposta usa só o conteúdo deste driver e cita a fonte." },
      { tab: "quiz", title: "Quiz adaptativo", body: "Sobe de nível quando você acerta e volta ao fundamento quando erra." },
      { tab: "flashcards", title: "Flashcards", body: "Revisão espaçada das hipóteses e medidas principais." },
    ],
  },
  maestria: {
    titulo: "Trilha de maestria",
    sub: "Seu progresso fica só neste navegador. Não há nota, ranking nem registro individual.",
    fases: [
      { id: "explorar", title: "Explorar", body: "Assista à apresentação ou leia as práticas." },
      { id: "dialogar", title: "Dialogar", body: "Faça uma pergunta ao assistente." },
      { id: "consolidar", title: "Consolidar", body: "Termine o quiz ou uma rodada de flashcards." },
      { id: "aplicar", title: "Aplicar", body: "Leve uma medida para o plano de ação." },
    ],
    feito: "Feito",
    pendente: "A fazer",
  },
  lente: {
    titulo: "Lente do papel",
    sub: "O mesmo driver, visto de cada lugar da organização.",
    proxima: "Próxima melhor ação",
  },
  ferramentas: {
    titulo: "Ferramentas",
    matriz: "Matriz de intersecção",
    plano: "Plano de ação",
    copiloto: "Copiloto",
  },
  palco: {
    titulo: "Palco de aprendizagem",
    tabs: { praticas: "Práticas", assistente: "Assistente", quiz: "Quiz", flashcards: "Flashcards", videos: "Vídeos" },
  },
  praticas: {
    sub: "A hierarquia começa pela fonte: primeiro mudar a organização do trabalho, depois apoiar e acompanhar.",
    primeira: "Primeira mudança sugerida",
    responsavel: (r: string) => `Responsável sugerido: ${r}`,
    fonte: (f: string) => `Referência indicada: ${f}`,
    aplicar: "Aplicar no plano",
    aplicarNota: "Abre as frentes de risco do painel, onde o rascunho de ação é criado a partir do inventário assinado pelo RT.",
    aplicarGravar: "Grava no plano as medidas da hierarquia de controle para a frente mais prioritária deste driver, ligadas ao inventário assinado pelo RT. A reavaliação do ciclo seguinte marca o resultado: eficaz, sem efeito ou inconclusiva.",
    aplicando: "Gravando no plano…",
    aplicado: (criadas: number, total: number) => (criadas > 0 ? `${criadas} ${criadas === 1 ? "medida gravada" : "medidas gravadas"} no plano (${total} no total para esta frente).` : `Essas medidas já estavam no plano (${total} para esta frente).`),
    verFrentes: "Ver nas frentes de risco",
    semSessao: "Entre com a sua conta para gravar no plano.",
    vazio: "Nenhuma medida de catálogo para este driver; descreva a medida com a equipe.",
  },
  assistente: {
    sub: "Respostas montadas só com o conteúdo deste driver, com a fonte de cada trecho. Não trata de pessoas, desempenho ou saúde individual.",
    label: "Sua pergunta sobre este driver",
    placeholder: "Ex.: qual medida começa na fonte?",
    enviar: "Perguntar",
    sugestoes: "Perguntas para começar",
    fonte: "Fonte",
    semResposta: "Não encontrei isso no conteúdo deste driver. Tente com outras palavras ou veja as práticas e a matriz.",
    recusa: (motivo: string) => `Isso eu não faço: ${motivo}`,
    vazio: "Faça uma pergunta para ver a resposta aqui.",
  },
  quiz: {
    sub: "Três níveis: fundamento, aplicação e transferência. Errar mostra a explicação; nada é guardado.",
    nivel: { fundamento: "Fundamento", aplicacao: "Aplicação", transferencia: "Transferência" },
    responder: "Responder",
    proxima: "Próxima pergunta",
    certo: "Correto.",
    errado: "Ainda não.",
    fim: (c: number, t: number) => `Fim do quiz: ${c} de ${t} certas. Refaça quando quiser.`,
    reiniciar: "Recomeçar",
  },
  flashcards: {
    sub: "Leia a frente, pense na resposta e revele. Diga como foi: o cartão volta à fila se precisar.",
    revelar: "Mostrar resposta",
    notas: [
      { q: 1, label: "Não lembrei" },
      { q: 3, label: "Lembrei com esforço" },
      { q: 5, label: "Lembrei fácil" },
    ],
    progresso: (feitos: number, total: number) => `${feitos} de ${total} cartões dominados`,
    fim: "Rodada concluída.",
    reiniciar: "Nova rodada",
  },
  videos: {
    sub: "Sem vídeo gravado nesta versão: a apresentação vem em cenas de texto, com transcrição.",
  },
  estudos: {
    titulo: "Matriz de práticas e estudos de referência",
    sub: "Cada linha é uma ligação do driver com uma dimensão do Q1. A força é a da matriz; a referência é a indicada no registro e ainda passa por conferência.",
    colunas: { dimensao: "Dimensão do Q1", forca: "Força", prioridade: "Prioridade", hipotese: "Hipótese de trabalho", intervencao: "Intervenção", estudo: "Estudo indicado" },
    aConferir: "a conferir",
    versao: (v: string) => `Matriz de intersecção v${v}`,
    semDetalhe: "Ligação de apoio (sem hipótese própria no registro)",
  },
  sinergicos: {
    titulo: "Drivers sinérgicos",
    sub: "Agem sobre as mesmas dimensões medidas. Combinar ações tende a reforçar a mudança; não é relação de causa.",
    compartilha: (dims: string) => `Compartilha: ${dims}`,
  },
  aviso:
    "Conteúdo educativo para apoiar o gerenciamento de riscos psicossociais. Não substitui o responsável técnico, o PGR nem avaliação profissional; não avalia pessoas.",
} as const;

export type DriverStageTab = keyof typeof DRIVER_WORLD_COPY.palco.tabs;

// ─── Lentes por papel ──────────────────────────────────────────────────────────

export interface DriverLensContext {
  label: string;
  topDimension: string | null;
  primeiraAcao: string;
}

export const DRIVER_LENSES: ReadonlyArray<{ id: string; label: string; proxima: (c: DriverLensContext) => string }> = [
  {
    id: "geral",
    label: "Visão geral",
    proxima: (c) =>
      c.topDimension
        ? `Leia a frente de ${c.label} no painel: a dimensão ${c.topDimension} puxa a atenção. Comece pela primeira mudança: ${c.primeiraAcao}`
        : `Use a apresentação e as práticas para preparar a conversa sobre ${c.label} antes do próximo Q1.`,
  },
  {
    id: "lideranca",
    label: "Liderança",
    proxima: (c) => `Leve para a reunião da equipe uma pergunta sobre ${c.topDimension ?? c.label}: o que no jeito de organizar o trabalho mais pesa? Registre as sugestões e devolva o que vai mudar.`,
  },
  {
    id: "rh_sesmt",
    label: "RH/SESMT",
    proxima: (c) => `Transforme a primeira mudança em ação do plano, com responsável, prazo e indicador: ${c.primeiraAcao}`,
  },
  {
    id: "cipa",
    label: "CIPA",
    proxima: (c) => `Inclua ${c.label} na pauta da CIPA: verifique se a medida chegou ao trabalho real e colete a percepção dos trabalhadores para o acompanhamento.`,
  },
  {
    id: "equipe",
    label: "Equipe",
    proxima: (c) => `Aponte, no canal de escuta, situações concretas de ${c.topDimension ?? c.label} no dia a dia. A leitura é sempre coletiva: ninguém é avaliado individualmente.`,
  },
];

// ─── Apresentação guiada (4 cenas, derivadas do registro) ──────────────────────

export interface DriverScene {
  id: "boas_vindas" | "ciencia" | "como_aprender" | "acao_nr1";
  title: string;
  body: string;
}

export function driverScenes(registry: CrosswalkRegistry, driver: CrosswalkDriver, measures: readonly PgrMeasureSeed[]): DriverScene[] {
  const dimLabel = new Map(registry.dimensions.map((d) => [d.id, d.label]));
  const cells = driverCells(registry, driver.id, "copsoq");
  const comHipotese = cells.filter((c) => c.hypothesis);
  const fonte = sortByTier(measures)[0];
  const sobre = DRIVER_SOBRE[driver.id];
  return [
    { id: "boas_vindas", title: "Boas-vindas", body: `${driver.label}. ${sobre?.frase ?? driver.description} ${sobre?.sobre ?? ""}`.trim() },
    {
      id: "ciencia",
      title: "O que a ciência sugere",
      body:
        comHipotese.length > 0
          ? comHipotese.map((c) => `${dimLabel.get(c.dimensionId) ?? c.dimensionId}: ${c.hypothesis}${c.evidence ? ` (referência indicada: ${c.evidence}, a conferir)` : ""}`).join(" ")
          : `No Q1, este driver se liga a ${cells.map((c) => dimLabel.get(c.dimensionId) ?? c.dimensionId).join(", ")}. A matriz registra a força dessas ligações; não é relação de causa.`,
    },
    {
      id: "como_aprender",
      title: "Como aprender aqui",
      body: "Explore a apresentação e as práticas, converse com o assistente, consolide com o quiz e os flashcards e aplique uma medida no plano. O progresso fica só no seu navegador.",
    },
    {
      id: "acao_nr1",
      title: "Ação na NR-1",
      body: `No GRO, a resposta começa pela organização do trabalho. Primeira mudança sugerida: ${PLAYBOOK_ORIENTACOES[driver.id]?.acao ?? driver.description}${fonte ? ` Medida de catálogo mais próxima da fonte (${TIER_LABEL[fonte.tier]}): ${fonte.action}` : ""} A decisão final é da organização, com o responsável técnico.`,
    },
  ];
}

export function sortByTier(measures: readonly PgrMeasureSeed[]): PgrMeasureSeed[] {
  return [...measures].sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier));
}

// ─── Quiz adaptativo (gerado do registro; cada item cita a fonte) ───────────────

const opt = (id: string, label: string) => ({ id, label });

export function driverQuizBank(registry: CrosswalkRegistry, driver: CrosswalkDriver, measures: readonly PgrMeasureSeed[]): AdaptiveQuizBank {
  const dimLabel = new Map(registry.dimensions.map((d) => [d.id, d.label]));
  const cells = driverCells(registry, driver.id, "copsoq");
  const linked = new Set(cells.map((c) => c.dimensionId));
  const unrelated = registry.dimensions.filter((d) => d.instrument === "copsoq" && !d.isOutcome && !linked.has(d.id)).slice(0, 3);
  const top = cells[0];
  const items: AdaptiveQuizItem[] = [];
  const src = `crosswalk:${registry.version}`;

  if (top && unrelated.length >= 2) {
    items.push({
      id: `${driver.id}-dim`,
      difficulty: "fundamento",
      question: `Qual dimensão do Q1 tem a ligação mais forte com ${driver.label} na matriz?`,
      options: [opt("a", dimLabel.get(top.dimensionId) ?? top.dimensionId), ...unrelated.map((d, i) => opt(String.fromCharCode(98 + i), d.label))],
      correctOptionId: "a",
      explanation: `Na matriz v${registry.version}, ${dimLabel.get(top.dimensionId)} tem força ${Math.round(top.strength * 100)}% com ${driver.label}. As outras opções não se ligam a este driver.`,
      sourceStudyId: src,
    });
  }
  items.push({
    id: `${driver.id}-condicao`,
    difficulty: "fundamento",
    question: `Quando o Q1 liga uma dimensão a ${driver.label}, o que ele está medindo?`,
    options: [
      opt("a", "A exposição coletiva a uma condição da organização do trabalho"),
      opt("b", "Um traço de personalidade de quem respondeu"),
      opt("c", "O desempenho individual de cada pessoa"),
      opt("d", "Um diagnóstico de saúde"),
    ],
    correctOptionId: "a",
    explanation: "O questionário é rastreio coletivo de condições de trabalho. Não avalia pessoas, desempenho nem saúde individual.",
    sourceStudyId: "arvore-gro:3.3",
  });
  const ordered = sortByTier(measures);
  if (ordered.length >= 2) {
    const first = ordered[0]!;
    items.push({
      id: `${driver.id}-hierarquia`,
      difficulty: "aplicacao",
      question: `Qual destas medidas para ${driver.label} começa mais perto da fonte do risco?`,
      options: [...ordered.map((m, i) => opt(String.fromCharCode(97 + i), m.action))].reverse(),
      correctOptionId: "a",
      explanation: `A hierarquia de controle começa pela ${TIER_LABEL[first.tier].toLowerCase()}. Medidas administrativas e de monitoramento vêm depois e completam.`,
      sourceStudyId: "arvore-gro:6.1",
    });
  }
  items.push({
    id: `${driver.id}-alvo`,
    difficulty: "aplicacao",
    question: `Exposição alta ligada a ${driver.label}. Por onde a ação começa?`,
    options: [
      opt("a", "Pela organização do trabalho: metas, processos, papéis e recursos"),
      opt("b", "Por um treinamento de resiliência para as pessoas expostas"),
      opt("c", "Pela identificação de quem respondeu de forma mais negativa"),
    ],
    correctOptionId: "a",
    explanation: "No GRO a medida mira a condição, não a pessoa exposta. Apoio individual pode completar, nunca substituir.",
    sourceStudyId: "arvore-gro:6.1",
  });
  items.push({
    id: `${driver.id}-k5`,
    difficulty: "transferencia",
    question: `Um setor com 4 pessoas tem ${top ? dimLabel.get(top.dimensionId) : driver.label} muito alta. O que o painel mostra?`,
    options: [
      opt("a", "O recorte fica protegido, sem valor; a leitura é a do conjunto"),
      opt("b", "O valor do setor, com um alerta de amostra pequena"),
      opt("c", "Os nomes de quem respondeu, para acompanhamento"),
    ],
    correctOptionId: "a",
    explanation: "Recortes com menos de 5 pessoas ficam protegidos: sem valor, cor ou dica que permita deduzir respostas.",
    sourceStudyId: "arvore-gro:2.2",
  });
  const syn = synergicDrivers(registry, driver.id, 1)[0];
  const outros = registry.drivers.filter((d) => d.id !== driver.id && d.id !== syn?.driverId && !synergicDrivers(registry, driver.id, 12).some((s) => s.driverId === d.id)).slice(0, 2);
  if (syn && outros.length === 2) {
    const sharedDim = dimLabel.get(syn.shared[0]!) ?? syn.shared[0]!;
    const synLabel = registry.drivers.find((d) => d.id === syn.driverId)!.label;
    items.push({
      id: `${driver.id}-sinergia`,
      difficulty: "transferencia",
      question: `${sharedDim} também pesa em outro driver. Qual ação combinada tende a reforçar a mudança?`,
      options: [opt("a", synLabel), ...outros.map((d, i) => opt(String.fromCharCode(98 + i), d.label))],
      correctOptionId: "a",
      explanation: `${driver.label} e ${synLabel} agem sobre ${sharedDim}. Combinar ações é sinergia de intervenção, não relação de causa.`,
      sourceStudyId: src,
    });
  }
  return { id: `driver-${driver.id}`, version: registry.version, items: items.map(rotateOptions) };
}

/** Embaralhamento determinístico (estável entre renderizações e testes): a certa não fica sempre em primeiro. */
function rotateOptions(item: AdaptiveQuizItem): AdaptiveQuizItem {
  const n = item.options.length;
  let h = 0;
  for (const ch of item.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const k = h % n;
  return { ...item, options: [...item.options.slice(k), ...item.options.slice(0, k)] };
}

// ─── Flashcards ────────────────────────────────────────────────────────────────

export interface DriverFlashcard {
  front: string;
  back: string;
}

export function driverFlashcards(registry: CrosswalkRegistry, driver: CrosswalkDriver, measures: readonly PgrMeasureSeed[]): Array<{ id: string; card: DriverFlashcard }> {
  const dimLabel = new Map(registry.dimensions.map((d) => [d.id, d.label]));
  const cards: Array<{ id: string; card: DriverFlashcard }> = [];
  for (const c of driverCells(registry, driver.id, "copsoq").filter((x) => x.hypothesis)) {
    cards.push({
      id: `h-${c.dimensionId}`,
      card: {
        front: `${dimLabel.get(c.dimensionId)} × ${driver.label}: qual a hipótese de trabalho?`,
        back: `${c.hypothesis}${c.evidence ? ` Referência indicada: ${c.evidence} (a conferir).` : ""}`,
      },
    });
  }
  for (const m of sortByTier(measures).slice(0, 2)) {
    cards.push({ id: `m-${m.tier}`, card: { front: `${driver.label}: uma medida de ${TIER_LABEL[m.tier].toLowerCase()}`, back: m.action } });
  }
  cards.push({
    id: "principio",
    card: { front: `${driver.label} mede pessoa ou condição?`, back: "Condição da organização do trabalho, lida de forma coletiva e só com 5 pessoas ou mais." },
  });
  return cards;
}

// ─── Base do assistente (determinístico, com fonte) ────────────────────────────

const words = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length > 3);

export function driverKnowledgeBase(registry: CrosswalkRegistry, driver: CrosswalkDriver, measures: readonly PgrMeasureSeed[]): CopilotKnowledgeBase {
  const dimLabel = new Map(registry.dimensions.map((d) => [d.id, d.label]));
  const sobre = DRIVER_SOBRE[driver.id];
  const chunks: KnowledgeChunk[] = [];
  const base = words(driver.label);
  if (sobre) chunks.push({ id: "sobre", topics: [...base, "sobre", "tema", "significa", "driver"], title: driver.label, body: `${sobre.frase} ${sobre.sobre}`, source: "VitalOS · Mundo do Driver" });
  for (const c of driverCells(registry, driver.id, "copsoq")) {
    const label = dimLabel.get(c.dimensionId) ?? c.dimensionId;
    chunks.push({
      id: `cell-${c.dimensionId}`,
      topics: [...words(label), ...base, "dimensao", "ciencia", "hipotese", "estudo", "evidencia"],
      title: `${label} × ${driver.label}`,
      body: c.hypothesis
        ? `${c.hypothesis} Força na matriz: ${Math.round(c.strength * 100)}%.`
        : `Ligação de apoio com força ${Math.round(c.strength * 100)}% na matriz.`,
      source: c.evidence ? `${c.evidence} (a conferir) · Matriz v${registry.version}` : `Matriz de intersecção v${registry.version}`,
    });
  }
  for (const m of sortByTier(measures)) {
    chunks.push({
      id: `measure-${m.tier}`,
      topics: [...words(TIER_LABEL[m.tier]), ...base, "medida", "acao", "pratica", "fonte", "plano", "hierarquia", "controle"],
      title: `${TIER_LABEL[m.tier]} · ${m.responsible}`,
      body: m.action,
      source: m.evidence ? `${m.evidence} (a conferir) · catálogo de medidas do PGR` : "Catálogo de medidas do PGR",
    });
  }
  chunks.push({
    id: "kanon",
    topics: ["anonimato", "protegido", "pessoas", "setor", "pequeno", "cinco", "privacidade", "recorte"],
    title: "Anonimato coletivo",
    body: "Recortes com menos de 5 pessoas ficam protegidos: sem valor, cor ou dica. A leitura é sempre do conjunto.",
    source: "Árvore GRO · folha 2.2",
  });
  return {
    packId: "enterprise",
    indexLabel: driver.label,
    indexFull: driver.label,
    coveredTopics: [driver.label, "dimensões do Q1", "medidas", "anonimato"],
    chunks,
  };
}

export function driverSuggestedQuestions(driver: CrosswalkDriver): string[] {
  return [`O que significa ${driver.label}?`, "Qual medida começa na fonte?", "O que a ciência sugere sobre este tema?", "Como fica o anonimato de setores pequenos?"];
}

/** Células do driver na ordem da tabela de estudos (re-exporta o motor com o tipo do domínio). */
export function driverStudyRows(registry: CrosswalkRegistry, driverId: string): CrosswalkCell[] {
  return driverCells(registry, driverId, "copsoq");
}
