// Textos do Catálogo de drivers do Painel do Ciclo GRO (W3). Texto próprio da VitalOS; a estrutura
// espelha a página de drivers do app de referência, sem copiar conteúdo.
import type { MeteAxis } from "@/engine/nr1/crosswalk-engine";

export const DRIVERS_CATALOGO_ROUTE = "/nr1/painel/drivers";
export const DRIVER_WORLD_ROUTE = "/nr1/painel/drivers/$driverId";
/** Âncora das frentes de risco na visão geral do painel, onde nasce o rascunho de ação (W4 · Aplicar). */
export const FRENTES_ANCHOR = "frentes-de-risco";

export const DRIVERS_CATALOGO_COPY = {
  pageTitle: "Drivers de trabalho saudável · Painel do Ciclo GRO · VitalOS",
  eyebrow: "Trilhas de trabalho saudável",
  title: "Os 12 drivers que organizam o trabalho saudável",
  lead:
    "Cada driver é uma alavanca da organização do trabalho — carga, autonomia, clareza, liderança, apoio e outras. A ordem abaixo vem da exposição medida no Q1 e da matriz de intersecção: começa pelo que mais pede atenção coletiva. Abra um driver para aprender, conversar com o assistente e transformar o aprendizado em ação no plano. É orientação; não substitui o responsável técnico.",
  quick: [
    { id: "praticas", title: "Práticas", body: "Ações que mudam a organização do trabalho, da fonte ao acompanhamento." },
    { id: "assistente", title: "Assistente", body: "Perguntas respondidas só com o conteúdo do driver, com fonte." },
    { id: "quiz", title: "Quiz e flashcards", body: "Fixação curta, adaptada ao que a pessoa já sabe." },
    { id: "acao", title: "Ação no plano", body: "O aprendizado vira medida no plano de ação do GRO." },
  ],
  ciclo: {
    label: "Como o driver percorre o ciclo da Matriz IFT",
    stages: [
      { axis: "medir", label: "Mensurar", body: "O Q1 mede a exposição por dimensão; só agregados com 5 pessoas ou mais." },
      { axis: "educar", label: "Educar", body: "As estações do driver explicam o mecanismo e a evidência, em linguagem de trabalho." },
      { axis: "transformar", label: "Transformar", body: "A medida escolhida entra no plano, começando pela fonte do risco." },
      { axis: "evoluir", label: "Evoluir", body: "O próximo ciclo do Q1 mostra se a exposição mudou; nunca uma pessoa." },
    ] as ReadonlyArray<{ axis: MeteAxis; label: string; body: string }>,
  },
  filtroLabel: "Filtrar por macrocamada",
  todas: "Todas",
  buscaLabel: "Buscar driver",
  buscaPlaceholder: "Buscar por nome ou tema…",
  vazio: "Nenhum driver com esse filtro. Limpe a busca ou escolha outra macrocamada.",
  limpar: "Limpar filtros",
  rank: (n: number) => `#${n}`,
  rankLabel: (n: number) => `Posição ${n} na ordem de atenção`,
  prioridade: "Par prioritário com exposição elevada",
  exposicao: (dim: string, load: number) => `Maior exposição ligada: ${dim} · ${load}/100`,
  semExposicao: "Sem exposição medida ligada a este driver",
  temas: "Temas do Playbook que abriga",
  semTemas: "Sem tema editorial associado",
  abrir: "Abrir o mundo do driver",
  eixo: {
    medir: "Ação principal: mensurar",
    educar: "Ação principal: educar",
    transformar: "Ação principal: transformar",
    evoluir: "Ação principal: evoluir",
  } as Record<MeteAxis, string>,
  temasNota:
    "Temas: crosswalk editorial com o Work Wellbeing Playbook 2.0 (World Wellbeing Movement). Servem de orientação de conteúdo; não convertem escore entre instrumentos.",
} as const;
