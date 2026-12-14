// Referências do Mapeamento TED do IFT. Perguntas e exercícios autorais da VitalOS.
export type Discovery = {
  id: string;
  topic: string;
  title: string;
  author: string;
  slug: string;
  question: string;
  exercise: string;
};
type Theme = { name: string; items: readonly [Discovery, Discovery, Discovery] };
export const themes: readonly [Theme, Theme, Theme] = [
  {
    name: "Conexão",
    items: [
      {
        id: "TED-039",
        topic: "Escuta",
        title: "5 ways to listen better",
        author: "Julian Treasure",
        slug: "julian_treasure_5_ways_to_listen_better",
        question: "Como mostrar que você ouviu antes de oferecer uma solução?",
        exercise:
          "Imagine que alguém pediu ajuda com duas entregas. Ensaie em voz baixa uma pergunta que confirme qual delas precisa sair primeiro.",
      },
      {
        id: "TED-010",
        topic: "Gratidão",
        title: "Want to be happy? Be grateful",
        author: "David Steindl-Rast",
        slug: "david_steindl_rast_want_to_be_happy_be_grateful",
        question: "Que gesto facilitou seu trabalho hoje?",
        exercise:
          "Complete mentalmente “Quando você fez isso, eu consegui…”. Se quiser agradecer, escolha um momento privado.",
      },
      {
        id: "TED-023",
        topic: "Cooperação",
        title: "Are you a giver or a taker?",
        author: "Adam Grant",
        slug: "adam_grant_are_you_a_giver_or_a_taker",
        question: "Como oferecer ajuda sem assumir toda a demanda?",
        exercise:
          "Formule uma oferta com um limite claro. Experimente “Posso revisar a primeira parte com você por dez minutos”.",
      },
    ],
  },
  {
    name: "Foco",
    items: [
      {
        id: "TED-002",
        topic: "Fluxo",
        title: "Flow, the secret to happiness",
        author: "Mihaly Csikszentmihalyi",
        slug: "mihaly_csikszentmihalyi_flow_the_secret_to_happiness",
        question: "O que ajudaria você a manter a atenção em uma tarefa?",
        exercise:
          "Defina uma pequena entrega e como reconhecer que ela ficou pronta. Se houver interrupções urgentes, combine cobertura antes de se concentrar.",
      },
      {
        id: "TED-036",
        topic: "Pausa",
        title: "The art of stillness",
        author: "Pico Iyer",
        slug: "pico_iyer_the_art_of_stillness",
        question: "Onde cabe um instante de silêncio na sua rotina?",
        exercise:
          "Imagine a transição entre duas tarefas. Escolha um momento seguro para parar e perceber o que precisa de atenção antes de recomeçar.",
      },
      {
        id: "TED-011",
        topic: "Escolhas",
        title: "The paradox of choice",
        author: "Barry Schwartz",
        slug: "barry_schwartz_the_paradox_of_choice",
        question: "Qual critério simplificaria uma escolha difícil?",
        exercise:
          "Pense em duas tarefas concorrentes e em quem depende delas. Ensaie uma pergunta para negociar a ordem com a equipe.",
      },
    ],
  },
  {
    name: "Propósito",
    items: [
      {
        id: "TED-042",
        topic: "Motivação",
        title: "The puzzle of motivation",
        author: "Dan Pink",
        slug: "dan_pink_the_puzzle_of_motivation",
        question: "Em qual decisão você gostaria de ter mais autonomia?",
        exercise:
          "Escolha uma tarefa e complete “Posso decidir como fazer, desde que eu combine…”. Identifique com quem fazer o acordo.",
      },
      {
        id: "TED-028",
        topic: "Hábitos",
        title: "Try something new for 30 days",
        author: "Matt Cutts",
        slug: "matt_cutts_try_something_new_for_30_days",
        question: "Que mudança pequena caberia no seu próximo turno?",
        exercise:
          "Escolha um gatilho e uma ação. Por exemplo, ao fechar a primeira reunião, reservar um minuto para confirmar o próximo passo.",
      },
      {
        id: "TED-043",
        topic: "Equipe",
        title: "Forget the pecking order at work",
        author: "Margaret Heffernan",
        slug: "margaret_heffernan_forget_the_pecking_order_at_work",
        question: "Que perspectiva pode estar faltando na decisão?",
        exercise:
          "Imagine uma reunião sobre uma nova rotina. Formule um convite para quem executa a tarefa contribuir, inclusive por escrito, sem obrigação de se expor.",
      },
    ],
  },
];
export const talkUrl = (item: Discovery) => "https://www.ted.com/talks/" + item.slug;
export const invitation = (item: Discovery) =>
  item.title + " · " + item.author + "\n" + talkUrl(item);
