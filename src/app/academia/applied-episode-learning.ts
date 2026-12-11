// Casos fictícios e sinais observáveis elaborados para a aplicação na VitalOS.
const contexts: Record<string, readonly [scenario: string, shortcut: string, signal: string]> = {
  "ted-001": ["A equipe gostou de uma pausa recreativa, mas quer entender o sentido que encontra no trabalho.", "Tratar satisfação com a pausa como prova de propósito.", "Que atividades as pessoas descrevem como significativas e por quê."],
  "ted-003": ["Uma entrega travou e as pessoas hesitam em pedir ajuda.", "Criar um ranking de quem pede menos ajuda.", "Se a equipe conseguiu procurar apoio antes de o atraso aumentar."],
  "ted-004": ["A equipe prevê que uma mudança de rotina será muito pior do que a atual.", "Usar a previsão inicial como resultado da mudança.", "A diferença entre o que a equipe previa e o que relatou depois."],
  "ted-005": ["Uma pessoa tem uma dúvida técnica numa reunião de revisão.", "Pedir que todos exponham algo íntimo para criar abertura.", "Se a dúvida recebeu uma resposta útil sem constranger quem perguntou."],
  "ted-006": ["Uma equipe discute um relato pessoal de recuperação após um problema de saúde.", "Transformar a experiência em uma orientação médica para toda a equipe.", "Se ficou clara a diferença entre relato pessoal e orientação profissional."],
  "ted-007": ["Entre duas tarefas, uma pessoa percebe que passa direto para a próxima sem fazer pausa.", "Avaliar a pausa pela quantidade de tarefas que vieram depois.", "Um detalhe da experiência que ela percebeu durante a pausa."],
  "ted-008": ["Uma mensagem curta parece hostil, mas o contexto está incompleto.", "Responder como se a intenção de quem escreveu já fosse conhecida.", "Que interpretações foram consideradas antes de responder."],
  "ted-009": ["Uma equipe quer tornar as pausas mais acessíveis durante a jornada.", "Definir a mesma meta de atividade física para todo mundo.", "Se cada pessoa conseguiu escolher uma pausa compatível com sua rotina e mobilidade."],
  "ted-010": ["Uma pessoa quer reconhecer quem resolveu um problema invisível para o restante da equipe.", "Agradecer genericamente sem dizer o que a contribuição permitiu.", "Se a pessoa entendeu qual contribuição foi reconhecida."],
  "ted-011": ["A equipe precisa escolher uma ferramenta e a lista de opções só aumenta.", "Adicionar mais opções antes de combinar os critérios.", "Quais opções atenderam aos critérios e que dúvida ainda restou."],
  "ted-012": ["Uma reunião parece ter ido mal quando lembrada no dia seguinte.", "Usar apenas a lembrança final para registrar toda a experiência.", "O que ficou diferente entre o registro feito na hora e a lembrança posterior."],
  "ted-013": ["Num formulário interno, a maior parte das pessoas marca a primeira opção.", "Concluir que a primeira opção representa preferência firme.", "Se a ordem ou opção pré-marcada muda as respostas."],
  "ted-014": ["Dois indicadores de bem-estar apontam em direções diferentes.", "Escolher o número mais alto sem examinar o que ele mede.", "Que pergunta cada indicador responde e que dimensão fica de fora."],
  "ted-015": ["Uma área vai comprar materiais apesar de ter um estoque subutilizado.", "Considerar o volume de compra como medida de utilidade.", "Se o reaproveitamento atendeu à demanda e em quais condições."],
  "ted-016": ["Uma conversa sobre prioridades produz frustração antes da reunião.", "Responder imediatamente para evitar parecer inseguro.", "Se a resposta conseguiu respeitar o valor profissional escolhido."],
  "ted-017": ["Uma entrega tem volume alto, prazo curto e recursos apertados.", "Sugerir apenas que a equipe passe a ver a pressão como positiva.", "Qual demanda ou recurso mudou e se a pressão relatada diminuiu."],
  "ted-018": ["Uma pessoa pergunta onde encontrar apoio emocional no trabalho.", "Pedir que explique a situação num canal coletivo para receber orientação.", "Se os canais de apoio ficaram claros e a escolha permaneceu privada."],
  "ted-019": ["Uma pessoa quer refletir sobre uma transição profissional difícil.", "Obrigá-la a compartilhar o relato com a equipe.", "Qual apoio ou limite ela escolheu preservar em privado."],
  "ted-020": ["A equipe considera um teste que pode interromper parte do fluxo.", "Adotar o plano inteiro sem combinar uma forma de voltar atrás.", "Que sinal indica interromper o teste e se a reversão é viável."],
  "ted-021": ["Um colega precisa de um recurso que outra área pode compartilhar.", "Oferecer ajuda sem combinar se ela é útil e quando pode ser entregue.", "Se o recurso resolveu uma necessidade sem comprometer a capacidade das duas áreas."],
  "ted-022": ["Uma equipe quer ajudar outra que está com muitas demandas.", "Escolher o apoio antes de entender o que a outra equipe precisa.", "Se o tipo de ajuda foi escolhido com quem vai recebê-la."],
  "ted-023": ["Uma pessoa recebe outro pedido de apoio num dia já cheio.", "Aceitar mais um compromisso e definir o prazo depois.", "Se o apoio combinado coube no prazo e na capacidade disponível."],
  "ted-024": ["Duas pessoas discordam sobre a causa de um atraso.", "Atribuir uma intenção à outra pessoa antes de checar o entendimento.", "Se a pessoa confirmou que sua posição foi compreendida."],
  "ted-025": ["Uma colega está com dificuldade para concluir uma tarefa.", "Anunciar a dificuldade dela ao grupo antes de oferecer apoio.", "Se a pessoa pôde aceitar ou recusar a ajuda com privacidade."],
  "ted-026": ["Uma meta importante está atrasada mesmo após várias tentativas.", "Insistir no mesmo método sem definir um momento de revisão.", "Que sinal indica manter o esforço ou mudar a estratégia."],
  "ted-027": ["Uma tarefa importante ficou de fora da agenda várias vezes.", "Marcar um bloco longo para terminar tudo de uma vez.", "O que ajudou ou dificultou concluir o menor primeiro passo."],
  "ted-028": ["Uma pessoa quer testar uma rotina nova durante a semana.", "Alterar várias rotinas ao mesmo tempo.", "Em quais dias e condições a mudança pequena coube na rotina."],
  "ted-029": ["Uma prática nova é esquecida quando o dia fica corrido.", "Depender de lembrar dela num horário que varia toda semana.", "Se o gesto que serve de gatilho aconteceu e acionou a prática."],
  "ted-030": ["Uma equipe tem uma meta ampla e ninguém sabe por onde começar.", "Manter só a meta final e esperar a próxima revisão.", "Qual primeiro passo foi concluído e que dúvida ele esclareceu."],
  "ted-031": ["Uma equipe precisa propor ideias, mas todo mundo recebeu o mesmo formato de resposta.", "Pedir que apenas as pessoas mais falantes apresentem propostas.", "Se os formatos diferentes produziram contribuições que antes não apareciam."],
  "ted-032": ["Uma ideia está travada porque a primeira versão precisa parecer definitiva.", "Investir no acabamento antes de ouvir uma reação.", "Que ajuste concreto apareceu ao discutir o rascunho."],
  "ted-033": ["A equipe vai explorar um processo com materiais simples.", "Julgar a qualidade final dos objetos antes de entender o que permitem testar.", "O que ficou visível durante a exploração e que ideia merece outro teste."],
  "ted-034": ["Surge um projeto interessante num momento em que a agenda está cheia.", "Aceitar o projeto sem revisar o que já foi combinado.", "O que precisou ser adiado ou delegado para assumir a nova atividade."],
  "ted-035": ["A equipe precisa testar um novo fluxo de atendimento e tem pouco tempo para decidir.", "Aprovar primeiro a proposta mais polida, sem observar o fluxo.", "Onde a pessoa hesitou em cada protótipo e qual dúvida cada versão ajudou a esclarecer."],
  "ted-036": ["Uma pessoa quer fazer uma pausa de atenção sem prejudicar o atendimento.", "Desativar notificações sem verificar necessidade de cobertura.", "O que ficou mais fácil de perceber e se algum atendimento foi afetado."],
  "ted-037": ["A rotina de revisão parece repetitiva e alguns detalhes passam despercebidos.", "Trocar todo o processo antes de observar o que está passando despercebido.", "Um detalhe novo que a observação breve tornou visível."],
  "ted-038": ["A equipe planeja uma pausa que também deve servir a quem tem mobilidade reduzida.", "Escolher um passeio externo obrigatório para todos.", "Se houve uma opção acessível e voluntária para participar."],
  "ted-039": ["Uma tarefa mudou de mãos e o prazo ficou ambíguo.", "Confirmar apenas que a mensagem foi recebida.", "Se prazo e próximo passo foram repetidos e corrigidos quando necessário."],
  "ted-040": ["Uma entrega depende de várias áreas e os bloqueios são pouco claros.", "Atribuir o gargalo a uma pessoa antes de mapear as dependências.", "Qual dependência ficou comprovada e em qual passagem ela ocorre."],
  "ted-041": ["Uma equipe recebeu uma tarefa sem saber quem usará o resultado.", "Apresentar apenas o prazo e a quantidade esperada.", "Se as pessoas conseguiram explicar quem será beneficiado e de que forma."],
  "ted-042": ["Uma entrega tem prazo fixo, mas há mais de um método viável de execução.", "Oferecer autonomia sem esclarecer os limites obrigatórios.", "Se a pessoa teve escolha real e o resultado atendeu aos limites combinados."],
  "ted-043": ["Numa reunião, as mesmas pessoas dão quase todas as opiniões.", "Tratar o silêncio como concordância com a proposta.", "Se outros canais trouxeram contribuições e como elas receberam retorno."],
  "ted-044": ["A direção quer apoiar a equipe durante uma semana exigente.", "Pedir demonstrações de otimismo sem discutir a rotina.", "Que ajuste do ambiente a equipe indicou e o que relatou depois."],
  "ted-045": ["Uma pessoa entrega um relatório e nunca sabe como ele é usado.", "Reconhecer apenas a quantidade de relatórios enviados.", "Se a pessoa consegue dizer quem usa sua entrega e qual decisão ela apoia."],
};

export function appliedEpisodeLearning(id: string, topic: string, action: string) {
  const context = contexts[id === "seligman" ? "ted-001" : id];
  if (!context) return undefined;
  const [scenario, shortcut, signal] = context;
  const feedback = "Essa escolha mantém a prática ligada ao problema e dá à equipe algo concreto que pode observar.";
  return {
    questions: [
      { prompt: `${scenario} Qual é o melhor próximo passo?`, options: [
        [shortcut, "Esse caminho antecipa uma decisão ou deixa de checar uma condição central do caso."],
        [action, feedback],
        ["Adiar qualquer teste até haver consenso sobre todas as causas.", "Uma ação pequena e reversível pode produzir informação para decidir com mais clareza."],
      ] },
      { prompt: `Ao experimentar a prática de ${topic.toLocaleLowerCase("pt-BR")}, qual sinal merece atenção?`, options: [
        [signal, "Esse sinal ajuda a revisar o que aconteceu no caso e a ajustar a prática."],
        ["A quantidade de pessoas presentes, sem registrar o que aconteceu.", "Presença ajuda a entender participação. Sozinha, ela não responde à pergunta da prática."],
        ["O número de ações que entraram no plano.", "Ações previstas ainda precisam ser acompanhadas durante a aplicação."],
      ] },
      { prompt: "O primeiro teste trouxe um sinal favorável. Como usar essa informação?", options: [
        ["Aplicar o mesmo formato em todas as equipes na semana seguinte.", "Cada equipe pode enfrentar outras condições. Vale checar contexto e viabilidade."],
        ["Registrar o teste apenas como tarefa concluída.", "Registre também o sinal observado e o que ainda precisa ser revisado."],
        [`Revisar o que foi observado antes de repetir. Sinal acompanhado: ${signal}`, "O teste orienta uma decisão local. Repetir ou ajustar a prática exige considerar em que condições ela foi realizada."],
      ] },
    ],
    cards: [
      [`${scenario} O que você testaria primeiro?`, action],
      [`Que sinal ajuda a revisar a prática de ${topic.toLocaleLowerCase("pt-BR")}?`, signal],
      [`Que atalho você evitaria no caso de ${topic.toLocaleLowerCase("pt-BR")}?`, shortcut],
    ],
  };
}

