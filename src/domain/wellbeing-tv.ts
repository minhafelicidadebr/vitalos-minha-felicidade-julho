export const tv = {
  title: "Bem-Estar TV",
  passport: "Passaporte Cine TED",
  marked: "Reflexão marcada",
  mark: "Pensei em como aplicar esta ideia no trabalho",
  done: "reflexões",
  badges: "selos",
  sound: "Som da roleta",
  note: "Marcação voluntária nesta visita. Cinco reflexões na temporada liberam a roleta e a declaração de participação. Trocar de perfil, sair deste percurso ou recarregar a página limpa as marcas.",
  seasons: "Temporadas CineTED",
  season: "Temporada",
  interest: "O que você quer desenvolver?",
  all: "Todos os interesses",
  search: "Buscar por título, pessoa ou tema",
  clear: "Limpar filtros",
  empty: "Nenhuma palestra encontrada. Experimente outro termo.",
  next: "Continue explorando",
  same: "Na mesma temporada",
  reason: "Pelo seu interesse em",
  active: "Em destaque",
  count: "palestras",
  single: "1 palestra",
  back: "Voltar à Academia",
  play: "Assistir aqui com o player do TED",
  close: "Fechar vídeo",
  intro:
    "Demonstração empresarial · Escolha uma situação para praticar. Você pode começar sem assistir ao vídeo.",
  missing: "Episódio indisponível. Escolha outra opção.",
  unavailable: "Esta seleção está disponível na demonstração empresarial.",
  loading: "Carregando Academia…",
  error: "Não foi possível carregar a Academia.",
  retry: "Tentar novamente",
  watch: "Ao iniciar o vídeo, seu navegador se conecta ao TED.",
  decision: "Como você responderia?",
  practice: "Experimente no trabalho",
};
export const episodes = [
  {
    id: "flow",
    title: "Flow e concentração",
    slug: "mihaly_csikszentmihalyi_flow_the_secret_to_happiness",
    scene:
      "Pedidos de rotina interrompem uma análise complexa. Que acordo protegeria a concentração e manteria um canal para urgências?",
  },
  {
    id: "seligman",
    title: "Prazer e propósito",
    slug: "martin_seligman_the_new_era_of_positive_psychology",
    scene:
      "A equipe gostou da pausa coletiva. Que pergunta ajudaria a descobrir também o que dá sentido ao trabalho?",
  },
  {
    id: "encaminhamento",
    title: "O que aconteceu com a minha sugestão?",
    scene: "Você sugeriu mudar uma rotina e recebeu um agradecimento. Como acompanhar a ideia?",
    choices: [
      [
        "Pedir uma votação imediata no grupo.",
        "Uma votação mostra preferências, mas ainda falta saber quem pode decidir.",
      ],
      [
        "Perguntar pelo canal combinado quem acompanha e quando haverá retorno.",
        "A pergunta esclarece o próximo passo sem expor colegas ou presumir uma decisão.",
      ],
    ],
    practice: "Na próxima sugestão, combine um ponto de contato e uma data de retorno.",
  },
  {
    id: "retorno",
    title: "Quem responde à equipe?",
    scene:
      "O prazo combinado chegou. Duas áreas ainda avaliam a proposta da equipe. O que você comunica?",
    choices: [
      [
        "Explicar a pendência, quem decide e quando haverá nova atualização.",
        "A equipe pode acompanhar a proposta mesmo com a decisão em aberto.",
      ],
      [
        "Aguardar a aprovação para dar uma resposta definitiva.",
        "Evitar promessas é importante. O silêncio depois do prazo pode desencorajar novas sugestões.",
      ],
    ],
    practice:
      "Na próxima reunião, confira se a equipe sabe quem acompanha a proposta e quando esperar notícias.",
  },
] as const;
export function tvEnabled(pack: string | undefined | null, source: string) {
  return pack === "enterprise" && source === "demo";
}
