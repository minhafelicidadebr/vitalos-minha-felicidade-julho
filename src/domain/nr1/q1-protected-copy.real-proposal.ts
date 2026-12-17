// Q1 · PROPOSTA de microcopy do estado protegido para a VERSÃO REAL (rodada S2, 09/12/2026).
//
// Versionada. Desde a rodada T (10/12/2026) é a mensagem das telas do ENSAIO sintético (aviso de
// recortes ocultos e células "não exibido"). NÃO ligada ao pré-teste Q1–Q2: o pré-teste continua com
// o texto de referência ("Este grupo tem menos de 5 respostas válidas…", `q1-formative-feedback.ts`).
// Regra desta proposta: nenhuma faixa nem número de contagem (nem "menos de 5", nem limiar),
// nenhuma indicação de quantos ou quais grupos; mantém a orientação de cada papel.
// Ativação exige aceite da fundadora e teste de entendimento com pessoas reais (P-E5-2).

export const Q1_PROTECTED_COPY_REAL_PROPOSAL = {
  id: "q1-estado-protegido.real.v3",
  status: "em_ensaio" as const,
  linkedToPretest: false as const,
  linkedToEnsaio: true as const,
  /**
   * v2/v3 (rodada N, 10/12/2026; texto candidato da fundadora): UMA mensagem neutra para toda indisponibilidade equivalente — n < 5,
   * supressão por diferença, total retido, triagem retida, sem dados ou triagem não publicada. Não
   * diz a causa. (v1 dizia "Não exibido, para proteger o anonimato", que distinguia de "sem dados".)
   */
  cell: "Não há uma leitura disponível para este recorte. Use a escuta coletiva para orientar os próximos passos.",
  /** v3 (rodada N, candidata da fundadora): adesão geral indisponível, qualquer causa. */
  overall: "A adesão geral não está disponível neste ciclo.",
  where: "Para proteger o anonimato de quem respondeu, a leitura deste grupo não é exibida.",
  next: {
    trabalhador:
      "Participe da escuta coletiva: é por ela que a sua experiência entra no inventário, sem identificar ninguém.",
    lideranca:
      "Abra espaço para a escuta coletiva com a equipe e registre as condições de trabalho apontadas, sem procurar quem respondeu.",
    sst: "Conduza a escuta coletiva com o grupo e use as evidências observadas para decidir no inventário.",
  },
  /** Frase única quando qualquer recorte de uma visão não é exibido (igual para 0, 1 ou vários). */
  anyCutHidden: "Alguns recortes podem não ser exibidos para proteger o anonimato. Para aprofundar, use a escuta coletiva.",
} as const;
