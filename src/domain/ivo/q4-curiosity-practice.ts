export const q4CuriosityUnit = {
  id: "q4-curiosity-at-shift-handover",
  version: "0.1.0",
  editorialStatus: "Prévia educativa · em revisão",
  author: "VitalOS",
  audience: "Pessoas que participam de passagens de turno",
  objective: "Escolher uma pergunta aberta e identificar uma condição para ouvir a resposta.",
  scenario:
    "Uma pendência chega incompleta na troca de turno. O próximo turno precisa decidir o que fazer primeiro.",
  options: [
    {
      id: "closed",
      label: "Perguntar: “Já está tudo resolvido?”",
      feedback:
        "Uma resposta de sim ou não pode deixar a informação principal de fora. Tente uma pergunta que convide a pessoa a explicar o que observou.",
    },
    {
      id: "open",
      label: "Perguntar: “O que precisamos saber antes de retomar essa tarefa?”",
      feedback:
        "A pergunta convida a compartilhar o contexto. Reserve tempo para ouvir e confirme com a pessoa o que você entendeu antes de combinar o próximo passo.",
    },
    {
      id: "assume",
      label: "Seguir com a explicação mais provável e revisar depois.",
      feedback:
        "A hipótese pode ajudar a iniciar a conversa, mas tomá-la como resposta deixa a pendência sem confirmação.",
    },
  ],
} as const;

export const q4CollectiveHandoverExample = {
  version: "0.1.0",
  scope: "Uma equipe fictícia, em cinco passagens de turno consecutivas.",
  owner: "Liderança do turno, em acordo com a equipe.",
  action: "Reservar dois minutos da passagem para esclarecer uma pendência com uma pergunta aberta.",
  indicator: "Passagens em que o tempo foi reservado, de um total de cinco.",
  evidence: "Contagem agregada, sem nomes, respostas ou detalhes das pendências.",
  deadline: "Concluir o ensaio até a quinta passagem.",
  review: "No primeiro encontro após a quinta passagem, decidir se o acordo deve continuar ou ser ajustado.",
} as const;

export const q4CuriosityPractice = {
  id: "q4-open-question-at-handover",
  version: "0.1.0",
  unitId: q4CuriosityUnit.id,
  unitVersion: q4CuriosityUnit.version,
  steps: [
    "Escolha uma passagem de turno em que seja possível conversar com calma.",
    "Faça a pergunta aberta sobre uma pendência e confirme o que entendeu.",
    "Na próxima passagem, reflita: apareceu alguma informação útil? Houve tempo para ouvir? Que apoio da equipe ou da liderança faria diferença?",
  ],
} as const;
