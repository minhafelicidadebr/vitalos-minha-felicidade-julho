export const destinos = {
  pessoa: { label: "Pra mim", exemplo: "Escolha uma prática de bem-estar e explore experiências como cinema e oficinas criativas." },
  equipe: { label: "Pra equipe", exemplo: "Teste uma rotina com a equipe e escolham juntos como celebrar a meta." },
  comunidade: { label: "Pra comunidade", exemplo: "Contribua para uma missão e acompanhe uma entrega, como livros para uma biblioteca." },
} as const;

export type Destino = keyof typeof destinos;

export const dimensoes = ["Bons momentos", "Envolvimento", "Relações", "Sentido", "Realização", "Vitalidade"] as const;
type Dimensao = (typeof dimensoes)[number];
type Experiencia = [destino: Destino, dimensao: Dimensao, atividade: string, experiencia: string];

export const experiencias: readonly Experiencia[] = [
  ["pessoa", "Bons momentos", "Experimente uma pausa criativa.", "Ingresso de cinema ou exposição"],
  ["pessoa", "Envolvimento", "Reserve um bloco de foco para uma atividade escolhida.", "Oficina de fotografia, desenho ou cerâmica"],
  ["pessoa", "Relações", "Pratique uma conversa de reconhecimento.", "Dois ingressos culturais, com convite opcional"],
  ["pessoa", "Sentido", "Conheça uma forma de contribuir para uma causa escolhida.", "Atividade cultural de uma organização parceira"],
  ["pessoa", "Realização", "Conclua uma prática da Academia e aplique uma ideia.", "Vale-livro ou minicurso à escolha"],
  ["pessoa", "Vitalidade", "Experimente uma pausa de recuperação que caiba na sua rotina.", "Oficina opcional de movimento adaptado"],
  ["equipe", "Envolvimento", "Teste por cinco dias uma fila única de pedidos e combine o que vale manter.", "Oficina de música, experiência cultural ou café da manhã"],
  ["equipe", "Bons momentos", "Teste um fechamento de semana e decida se vale manter.", "Café da manhã com opção equivalente para quem trabalha remotamente"],
  ["equipe", "Relações", "Crie e teste um guia de boas-vindas.", "Oficina de criação coletiva"],
  ["equipe", "Realização", "Simplifique uma tarefa repetitiva e compartilhe o aprendizado.", "Experiência de aprendizagem escolhida pela equipe"],
  ["comunidade", "Sentido", "Conheça as iniciativas parceiras e escolha uma causa para o ciclo.", "Acervo para uma biblioteca comunitária"],
  ["comunidade", "Relações", "Some participações voluntárias numa missão de convivência.", "Oficina de convivência aberta às famílias"],
  ["comunidade", "Realização", "Revise com o parceiro um material educativo acessível.", "Publicação do material e oficina comunitária"],
  ["comunidade", "Vitalidade", "Ajude um parceiro a identificar barreiras de acesso.", "Adaptações de acessibilidade em uma atividade comunitária"],
];

export const missoesPorSetor = {
  "Operações": { destino: "equipe", titulo: "Uma semana com menos interrupções", pratica: "A liderança combina com a equipe uma fila única de pedidos e um critério de urgência. A equipe testa por cinco dias úteis e registra o que vale manter ou ajustar." },
  "Atendimento": { destino: "equipe", titulo: "Um guia para as dúvidas mais comuns", pratica: "Escolham três perguntas que chegam toda semana, testem respostas claras e revisem o guia juntos." },
} satisfies Record<string, { destino: Destino; titulo: string; pratica: string }>;
