// Textos da camada empírica da matriz (W5). Linguagem de associação, nunca de causa.
import type { ConfidenceStamp } from "@/engine/nr1/importancia-empirica-engine";

export const IMPORTANCIA_COPY = {
  lente: "Importância na sua organização",
  lenteCurta: "Importância · sua organização",
  titulo: "Onde agir primeiro: exposição × importância × lacuna de controle",
  sub: "Importância é a parte da variação do desfecho de bem-estar (exaustão) do Q1 que cada driver ajuda a explicar na sua organização. É associação estatística, não causa; orienta a ordem do cuidado coletivo, nunca avalia pessoas.",
  loading: "Calculando a importância na sua organização…",
  erro: "A importância na sua organização não pôde ser calculada agora. Nada foi mostrado.",
  colunas: { driver: "Driver", exposicao: "Exposição", importancia: "Importância", lacuna: "Lacuna de controle", prioridade: "Prioridade", ic: "IC 95% (empírica)" },
  semExposicao: "sem exposição publicada",
  selo: {
    referencia: "Referência da matriz",
    mista: "Mista · referência + sua organização",
    empirica: "Empírica · sua organização",
  } satisfies Record<ConfidenceStamp, string>,
  origem: {
    q1_empirico: (onda: string, data: string) => `Onda encerrada ${onda}${data ? ` · ${data}` : ""}`,
    demo_sintetica: "Demonstração · base sintética, sem pessoas reais",
    referencia: "Só a referência da matriz",
  },
  motivo: {
    sem_onda_encerrada: "Ainda não há onda do Q1 encerrada. Enquanto isso, vale só a referência da matriz.",
    n_insuficiente: (n: number | null) =>
      `A onda encerrada tem ${n ?? 0} respostas; a importância própria só é calculada a partir de 50, para não confundir acaso com padrão. Por enquanto vale a referência da matriz.`,
    sem_sinal: "As respostas não mostraram associação suficiente com o desfecho para estimar a importância. Vale a referência da matriz.",
    sem_desfecho: "O desfecho de bem-estar não está disponível nesta onda. Vale a referência da matriz.",
  },
  mistura: (n: number, w: number) => `n = ${n} · peso da sua organização w = n/(n+100) = ${Math.round(w * 100)}%`,
  r2: (r2: number) => `R² do modelo completo: ${Math.round(r2 * 100)}%`,
  metodo: (m: string, v: string) => `Método ${m} (dominância sobre Spearman, bootstrap com semente fixa) · Matriz v${v}`,
  fatores: "Os três fatores",
  semPapel: "A importância na sua organização é lida pelo RH, pelo SST designado e pela alta liderança. Aqui vale a matriz de referência.",
  verLente: "Ver os 12 drivers na lente de importância",
  formula: "Prioridade = exposição × importância × lacuna",
  lacunaNota: "Lacuna = parte da hierarquia de controle prevista para o driver ainda sem ação registrada no plano.",
} as const;
