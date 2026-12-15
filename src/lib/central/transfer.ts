// Variações didáticas locais, separadas das citações literais do guia.
export const transfer = {
  Q1: {
    question:
      "A fábrica mudou de turno e o SST revisou a nova preparação. A equipe já pode distribuir os convites de coleta?",
    choices: ["Sim, a revisão basta", "Ainda é preciso confirmar a liberação da coleta"],
    correct: 1,
    independent: {
      question:
        "A filial recebeu o formulário pronto e definiu a data de envio. Falta um registro de liberação. Como proceder?",
      choices: [
        "Aguardar a confirmação formal antes de convidar",
        "Enviar apenas para um grupo pequeno",
        "Usar a data agendada como autorização",
      ],
      correct: 0,
      hint: "Qual registro distingue o preparo da permissão de iniciar?",
      why: "O tamanho do grupo e o calendário não substituem a liberação da coleta.",
    },
    why: "A revisão documenta a preparação. A coleta exige uma autorização própria.",
  },
  Q2: {
    question: "A equipe registrou todas as pausas planejadas. O que o RH pode concluir?",
    choices: [
      "A execução foi registrada e o efeito ainda precisa ser avaliado",
      "A medida já comprovou melhora no bem-estar",
    ],
    correct: 0,
    independent: {
      question:
        "Todas as equipes adotaram uma reunião curta de passagem de turno. A direção quer anunciar redução de estresse. Qual frase cabe no relatório?",
      choices: [
        "A adesão comprova redução de estresse",
        "Sem nova medição, nada pode ser registrado",
        "A rotina foi adotada. O efeito sobre o estresse segue em avaliação",
      ],
      correct: 2,
      hint: "Que fato foi observado diretamente? Que mudança ainda exigiria evidência?",
      why: "A adoção da rotina é documentável. Concluir que o estresse caiu exige evidência adicional.",
    },
    why: "O registro permite revisar a execução. Para afirmar melhora, faltam evidências de efeito.",
  },
};
