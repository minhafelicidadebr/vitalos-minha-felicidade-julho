// Situações fictícias. A associação com a matriz Q1 é temática, sem equivalência de escores.
type Example = {
  topic: string;
  lens: string;
  group: "Q1" | "PERMA+V";
  pillar: string;
  leadership: string;
  title: string;
  objective: string;
  steps: [string, string, string];
  questions: [string, string, string];
  scenario: string;
  feedback: [string, string, string];
  transfer: [string, string];
};
const cases: Example[] = [
  {
    topic: "Segurança psicológica",
    lens: "Q1 · Liderança e relações interpessoais",
    group: "Q1",
    pillar: "Segurança Psicológica",
    leadership: "Acolher discordâncias",
    title: "Quando alguém aponta um risco na reunião",
    objective: "Acolher uma objeção, investigar o risco e combinar uma resposta.",
    steps: [
      "Antes de responder, agradeça o alerta e deixe a pessoa concluir sem exigir que cite nomes.",
      "Pergunte em que parte do processo o erro pode ocorrer e escute quem executa a tarefa.",
      "Combine quem vai verificar o risco e quando o grupo receberá uma resposta.",
    ],
    questions: [
      "Como reagir à primeira voz discordante?",
      "Como investigar sem procurar culpados?",
      "Como mostrar que a contribuição teve consequência?",
    ],
    scenario:
      "Faltam cinco minutos para encerrar a reunião. Uma colega diz que o novo formulário pode duplicar cobranças. Você agradeceu e ela concluiu. O que fazer agora?",
    feedback: [
      "Dar retorno é importante. Antes de definir a verificação, identifique onde a duplicação pode acontecer.",
      "A escuta inicial já aconteceu. Avance para uma pergunta sobre o processo.",
      "Perguntar em que etapa a cobrança se repete ajuda a examinar o problema sem expor pessoas.",
    ],
    transfer: [
      "No chat, uma pessoa recém-contratada escreve que o prazo parece inviável. Como você responderia?",
      "“Obrigado por avisar. Em qual etapa falta tempo? Podemos conversar em particular. Vou rever as prioridades e retornar até as 15h.”",
    ],
  },
  {
    topic: "Sobrecarga e prioridades",
    lens: "Q1 · Demandas no trabalho",
    group: "Q1",
    pillar: "Condições & Carga de Trabalho",
    leadership: "Negociar prioridades",
    title: "Duas entregas urgentes e uma só equipe",
    objective: "Negociar prioridades quando o volume de trabalho excede a capacidade disponível.",
    steps: [
      "Liste o que vence hoje, o tempo necessário e a capacidade disponível.",
      "Leve o conflito a quem decide e proponha adiar, redistribuir ou reduzir o escopo.",
      "Comunique a nova prioridade às áreas envolvidas e combine uma revisão da carga.",
    ],
    questions: [
      "Que fatos tornam a sobrecarga visível?",
      "Quem pode mudar a demanda?",
      "Como evitar que a urgência apenas mude de equipe?",
    ],
    scenario:
      "Restam quatro horas de trabalho. A revisão de um contrato exige três e a proposta comercial, outras três. A equipe já confirmou essas estimativas. Qual é o próximo passo?",
    feedback: [
      "Comunicar antes de obter uma decisão pode criar compromissos incompatíveis.",
      "As estimativas já mostram duas horas de diferença. Falta decidir o que pode mudar.",
      "Uma decisão explícita permite rever o trabalho sem depender de horas extras silenciosas.",
    ],
    transfer: [
      "Uma ausência inesperada reduz a equipe de atendimento. Como reorganizar a manhã?",
      "Compare a fila com a capacidade da equipe presente. Negocie cobertura ou adiamento das demandas não urgentes e reveja a fila ao meio-dia.",
    ],
  },
  {
    topic: "Limites de horário",
    lens: "Q1 · Conflito trabalho–família",
    group: "Q1",
    pillar: "Equilíbrio & Autonomia",
    leadership: "Respeitar o tempo de descanso",
    title: "A mensagem das 22 horas que pode esperar",
    objective: "Distinguir urgência de conveniência e estabelecer acordos de disponibilidade.",
    steps: [
      "Confira se há risco imediato e qual é o procedimento de plantão da organização.",
      "Para uma demanda sem urgência, agende o envio para o expediente e indique o prazo de resposta.",
      "Combine com a equipe quais canais usar em urgências e quando se espera uma resposta.",
    ],
    questions: [
      "O que verificar antes de acionar alguém fora do horário?",
      "Como comunicar algo que pode esperar?",
      "Como reduzir dúvidas sobre disponibilidade?",
    ],
    scenario:
      "Às 22h, você terminou uma apresentação para sexta-feira. Já confirmou que não há urgência. Como pedir a revisão à equipe?",
    feedback: [
      "Um acordo coletivo ajuda no futuro. Agora você pode evitar uma interrupção desnecessária.",
      "A urgência já foi descartada. Escolha o momento adequado de envio.",
      "Agendar a mensagem e informar o prazo evita sugerir que alguém precise responder à noite.",
    ],
    transfer: [
      "Um fornecedor em outro fuso pede uma atualização no sábado. A resposta pode esperar até segunda. O que combinar?",
      "Defina uma janela de resposta no expediente e informe o fuso. Reserve o canal de plantão para as situações previstas no acordo.",
    ],
  },
  {
    topic: "Gratidão e reconhecimento",
    lens: "Florescimento · PERMA+V · Emoções positivas e relacionamentos",
    group: "PERMA+V",
    pillar: "Reconhecimento entre Pares",
    leadership: "Dar crédito a quem contribuiu",
    title: "O trabalho invisível por trás de uma boa entrega",
    objective: "Reconhecer uma contribuição específica respeitando a preferência da pessoa.",
    steps: [
      "Identifique uma ação concreta e o efeito que você observou.",
      "Agradeça diretamente à pessoa, dizendo o que ela fez e por que isso ajudou.",
      "Antes de compartilhar o reconhecimento com o grupo, pergunte se a pessoa se sente confortável.",
    ],
    questions: [
      "O que torna um elogio específico?",
      "Como transformar observação em gratidão?",
      "Como evitar exposição indesejada?",
    ],
    scenario:
      "Uma colega percebeu dois pedidos duplicados antes do envio. Você já confirmou que a revisão evitou retrabalho. Como reconhecer a contribuição?",
    feedback: [
      "A permissão será importante se houver divulgação. Comece falando diretamente com a colega.",
      "Você já sabe qual ação ajudou. Falta contar à colega o efeito que observou.",
      "“Sua revisão encontrou duas duplicidades e evitou refazer os pedidos. Obrigada pelo cuidado.”",
    ],
    transfer: [
      "Uma pessoa organizou os materiais para que todos participassem de uma formação. Como agradecer?",
      "“Você enviou os materiais em formatos acessíveis antes do encontro. Consegui me preparar com calma. Posso citar essa contribuição na reunião?”",
    ],
  },
  {
    topic: "Foco e engajamento",
    lens: "Florescimento · PERMA+V · Engajamento",
    group: "PERMA+V",
    pillar: "Cooperação & Confiança",
    leadership: "Combinar períodos de concentração",
    title: "Como proteger o foco em uma manhã de interrupções",
    objective: "Planejar um período de concentração com cobertura para demandas urgentes.",
    steps: [
      "Escolha uma tarefa com resultado verificável e identifique quais interrupções exigem resposta imediata.",
      "Combine a cobertura do canal urgente e reserve um intervalo curto de foco.",
      "Confira o resultado e pergunte se a cobertura funcionou para quem ficou no atendimento.",
    ],
    questions: [
      "Qual é a entrega deste período?",
      "Como proteger a atenção sem deixar a equipe descoberta?",
      "O que observar antes de repetir o acordo?",
    ],
    scenario:
      "Você precisa revisar cinco páginas. A equipe já distinguiu mensagens de rotina de alertas urgentes. Como começar sem abandonar o atendimento?",
    feedback: [
      "A avaliação vem depois do teste. Falta organizar a cobertura.",
      "A entrega e os alertas já foram identificados. É hora de negociar a disponibilidade.",
      "Combinar o atendimento permite experimentar um período de foco e verificar o custo para os colegas.",
    ],
    transfer: [
      "Duas pessoas precisam estudar uma mudança de sistema e uma delas deve permanecer disponível. Como organizar isso?",
      "Alternem dois períodos de estudo com cobertura combinada. Ao final, confiram a aprendizagem e a fila de atendimento.",
    ],
  },
  {
    topic: "Propósito e realização",
    lens: "Florescimento · PERMA+V · Significado e realização",
    group: "PERMA+V",
    pillar: "Propósito & Significado",
    leadership: "Conectar entregas ao impacto",
    title: "Quem se beneficia do relatório que entregamos?",
    objective: "Ligar uma tarefa recorrente a uma decisão e devolver o resultado à equipe.",
    steps: [
      "Identifique quem usa a entrega e qual decisão precisa tomar.",
      "Pergunte ao destinatário qual informação realmente ajuda e teste uma versão mais útil.",
      "Mostre à equipe como a entrega foi utilizada e o que ainda precisa mudar.",
    ],
    questions: [
      "Como descobrir a finalidade de uma tarefa?",
      "Como conferir se a entrega é útil?",
      "Como fechar o ciclo de contribuição?",
    ],
    scenario:
      "O relatório semanal ocupa a manhã inteira. Você descobriu que a coordenação o usa para distribuir atendimentos. Como decidir o que manter?",
    feedback: [
      "Compartilhar o resultado faz sentido depois de testar o novo formato.",
      "A decisão e o destinatário já estão claros. Falta saber quais dados orientam a distribuição.",
      "Um teste com a coordenação permite descobrir se o resumo apoia a decisão sem eliminar informações necessárias.",
    ],
    transfer: [
      "O RH envia um boletim de formação que quase ninguém comenta. Como verificar sua utilidade?",
      "Pergunte que decisão o boletim deveria apoiar, teste uma edição com datas e critérios claros e devolva à equipe o que os leitores conseguiram fazer.",
    ],
  },
];
export const studioExamples = cases.map(({ steps, ...entry }) => ({
  ...entry,
  text: steps.join("\n"),
}));
