// Referências do Mapeamento TED do IFT. Perguntas, pontos de atenção e exercícios autorais da VitalOS.
// Cine TED · PROTÓTIPO: capas (thumbnail oficial do oEmbed do TED) e player oficial embed.ted.com,
// autorizados pela fundadora em 15/12/2026 só para apresentação de protótipo, sem caráter comercial.
// Uso comercial exige licença do TED (https://www.ted.com/about/programs-initiatives/ted-talks/ted-talks-usage-policy)
// e crédito ao TED com link para a palestra. Nada é baixado nem hospedado pela VitalOS.
export type Discovery = {
  id: string;
  topic: string;
  title: string;
  author: string;
  slug: string;
  question: string;
  /** O que observar durante o vídeo (autoral). */
  watchFor: string;
  /** Caminho da capa no CDN de imagens do TED (thumbnail do oEmbed oficial). */
  cover: string;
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
        watchFor:
          "Anote uma das formas de escuta propostas que caberia numa conversa sua desta semana.",
        cover: "pe.tedcdn.com/images/ted/4415eb5dc26a83bbd642577015adbe86f4fe5837_800x600.jpg",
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
        watchFor:
          "Repare no método de parar, olhar e seguir. Em que momento do seu dia ele caberia?",
        cover: "pe.tedcdn.com/images/ted/02722e8404d9e8dd2ec003b249db0ce3d05bda19_1600x1200.jpg",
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
        watchFor: "Observe a diferença entre ajudar com generosidade e ajudar até se esgotar.",
        cover:
          "talkstar-photos.s3.amazonaws.com/uploads/dccc713c-c5ce-48f1-a1a1-2658703aa52a/AdamGrant_2016S-embed.jpg",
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
        watchFor: "Repare na relação entre o tamanho do desafio e a habilidade de quem o enfrenta.",
        cover: "pe.tedcdn.com/images/ted/ec28788873dd3e152461bc6c5c35d3694ab69023_2880x1620.jpg",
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
        watchFor: "Anote uma ideia sobre pausa que caiba numa rotina de trabalho real.",
        cover: "pe.tedcdn.com/images/ted/bd619eb8f9002797413fb4e886808df331e00608_2880x1620.jpg",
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
        watchFor: "Observe quando mais opções ajudam e quando passam a atrapalhar a decisão.",
        cover:
          "talkstar-photos.s3.amazonaws.com/uploads/3b8c98a8-018c-44ed-ab82-821e6789b31b/BarrySchwartz_2005G-embed.jpg",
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
        watchFor:
          "Repare nos três elementos de motivação citados. Qual deles depende de acordo com a equipe?",
        cover: "pe.tedcdn.com/images/ted/110884_800x600.jpg",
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
        watchFor: "Observe o tamanho das mudanças sugeridas: pequenas o bastante para durar.",
        cover:
          "talkstar-photos.s3.amazonaws.com/uploads/424e6719-7627-40bc-ae35-1ed70a66ed2a/MattCutts_2011U-embed.jpg",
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
        watchFor: "Repare no que a palestrante diz sobre ajuda mútua e confiança entre colegas.",
        cover: "pe.tedcdn.com/images/ted/7f117aeb440b9bc0868e535ebecf676d04adbd62_2880x1620.jpg",
        exercise:
          "Imagine uma reunião sobre uma nova rotina. Formule um convite para quem executa a tarefa contribuir, inclusive por escrito, sem obrigação de se expor.",
      },
    ],
  },
];
const COVER_QUERY =
  "?op=%5E&c=560%2C315&gravity=t&u%5Br%5D=2&u%5Bs%5D=0.5&u%5Ba%5D=0.8&u%5Bt%5D=0.03&quality=80&w=560&h=315";
export const coverUrl = (item: Discovery) => "https://pi.tedcdn.com/r/" + item.cover + COVER_QUERY;
export const embedUrl = (item: Pick<Discovery, "slug">) =>
  "https://embed.ted.com/talks/" + item.slug + "?language=pt-br";
export const talkUrl = (item: Pick<Discovery, "slug">) => "https://www.ted.com/talks/" + item.slug;
export const invitation = (item: Discovery) =>
  item.title + " · " + item.author + "\n" + talkUrl(item);
