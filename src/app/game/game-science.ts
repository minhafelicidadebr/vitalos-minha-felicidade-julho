export const gameScienceId = "ciencia-do-game";

type StudyLink = { label: string; href: string };

type GamePrinciple = {
  id: string;
  title: string;
  summary: string;
  citation: string;
  method: string;
  finding: string;
  limits: string;
  application: string;
  sources: readonly StudyLink[];
};

export const gamePrinciples = [
  {
    id: "gentileza",
    title: "Fazer o bem pode fazer bem",
    summary: "Atos de gentileza tiveram um efeito médio favorável sobre o bem-estar de quem ajuda.",
    citation: "Curry et al. (2018) · Revisão sistemática e meta-análise",
    method:
      "Os pesquisadores reuniram 27 estudos experimentais sobre realizar atos de gentileza, com 4.045 participantes no total. A maioria era de estudantes universitários.",
    finding:
      "O efeito médio sobre o bem-estar de quem ajudou foi favorável e modesto (δ = 0,28). Em uma linha relacionada, Dunn et al. observaram mais felicidade autorrelatada no mesmo dia em um pequeno experimento sobre gastar dinheiro com outras pessoas.",
    limits:
      "A estimativa combina práticas e populações diferentes. A repetição pré-registrada da pesquisa sobre gastos encontrou desde diferença pequena até ausência de diferença, conforme a tarefa. Esses trabalhos não estimam efeito duradouro do FT ou do Game.",
    application:
      "A Lojinha coloca lado a lado opções de cuidado pessoal, compartilhamento e contribuição comunitária. O convite cultural é uma escolha para beneficiar alguém, inspirada na pesquisa sobre generosidade.",
    sources: [
      {
        label: "Curry et al. (2018) · Meta-análise",
        href: "https://ora.ox.ac.uk/objects/uuid:4701365b-5760-4ece-a390-857a5f7b3c0c",
      },
      {
        label: "Dunn et al. (2008) · Experimento original",
        href: "https://doi.org/10.1126/science.1150952",
      },
      {
        label: "Aknin et al. (2020) · Replicações pré-registradas",
        href: "https://doi.org/10.1037/pspa0000191",
      },
    ],
  },
  {
    id: "escolha",
    title: "Ajudar por escolha",
    summary: "O motivo para ajudar importa para a experiência de quem oferece e de quem recebe.",
    citation: "Weinstein e Ryan (2010) · Quatro estudos",
    method:
      "Os autores usaram diários, tarefas em dupla e experimentos para comparar a ajuda motivada por escolha com a ajuda motivada por pressão.",
    finding:
      "A motivação autônoma para ajudar se associou a resultados mais favoráveis para quem ajudava e para quem recebia, nos contextos estudados.",
    limits:
      "Os trabalhos não testaram convites da Lojinha, pontuação em FT ou efeitos de longo prazo no trabalho.",
    application:
      "Na oferta de convite cultural, a proposta explica quem pode usar a vaga e a pessoa convidada decide em privado se quer aceitar.",
    sources: [
      {
        label: "Weinstein e Ryan (2010) · Artigo original",
        href: "https://pubmed.ncbi.nlm.nih.gov/20085397/",
      },
    ],
  },
  {
    id: "cooperacao",
    title: "Cooperar no cotidiano",
    summary: "Atos de gentileza entre colegas podem estimular novas contribuições no trabalho.",
    citation: "Chancellor et al. (2018) · Experimento de campo",
    method:
      "Em uma empresa na Espanha, 111 trabalhadores foram distribuídos aleatoriamente entre quem praticaria atos de gentileza, quem os receberia e um grupo de controle.",
    finding:
      "O estudo observou resultados favoráveis de bem-estar para quem ofereceu ou recebeu ajuda em algumas medidas. Quem recebeu também relatou mais atos de gentileza a outras pessoas.",
    limits:
      "O experimento aconteceu em uma empresa e testou atos cotidianos. Desafios entre setores e recompensas coletivas são adaptações da VitalOS.",
    application:
      "No desafio da oficina de música, pessoas de diferentes equipes podem contribuir para a mesma meta. A ficha diz quem contribui e quem pode receber o benefício.",
    sources: [
      {
        label: "Chancellor et al. (2018) · Artigo original",
        href: "https://pubmed.ncbi.nlm.nih.gov/28581323/",
      },
    ],
  },
  {
    id: "destino",
    title: "Mostrar a quem a ação chega",
    summary: "Entender o destino da contribuição pode mudar a experiência de quem ajuda.",
    citation: "Aknin et al. (2013) · Dois estudos sobre doação",
    method:
      "Um estudo comparou mensagens de doação com descrições diferentes da aplicação do dinheiro. O outro pediu que as pessoas recordassem situações de gasto com efeitos diferentes para o destinatário.",
    finding:
      "No primeiro estudo, contribuir com mais dinheiro se associou a maior bem-estar quando a mensagem explicava concretamente o que a doação financiava.",
    limits:
      "Os estudos mediram a experiência de quem contribuiu. A comunicação do destino e o recebimento efetivo pelo parceiro são informações diferentes.",
    application:
      "Na campanha de livros, a ficha identifica a biblioteca parceira e explica como o recebimento será registrado. O painel distingue meta alcançada, oferta confirmada e entrega comprovada.",
    sources: [
      {
        label: "Aknin et al. (2013) · Artigo original",
        href: "https://www.sciencedirect.com/science/article/pii/S0167268113000176",
      },
    ],
  },
  {
    id: "progresso",
    title: "Dar clareza ao progresso",
    summary: "Elementos de jogo podem influenciar como as pessoas percebem sua competência.",
    citation: "Sailer et al. (2017) · Simulação experimental",
    method:
      "Em uma simulação de separação de pedidos, os pesquisadores compararam combinações de elementos de jogo com uma condição de controle.",
    finding:
      "A combinação de distintivos, classificação e gráficos de desempenho apoiou a percepção de competência na tarefa em relação ao controle.",
    limits:
      "O experimento testou os elementos em conjunto. Ele não isolou o efeito de uma barra e não mediu o impacto do radar da VitalOS.",
    application:
      "O radar mostra o realizado, a meta e quanto falta. A mensagem de reconhecimento diz qual contribuição entrou na conta. FT é uma unidade de participação elegível, com resultados de bem-estar avaliados à parte.",
    sources: [
      {
        label: "Sailer et al. (2017) · Artigo original",
        href: "https://epub.ub.uni-muenchen.de/53202/index.html",
      },
    ],
  },
] as const satisfies readonly GamePrinciple[];
