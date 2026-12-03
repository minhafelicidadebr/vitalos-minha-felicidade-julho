export const playbookEdition = {
  label: "Work Wellbeing Playbook 2.0 · World Wellbeing Movement",
  url: "https://worldwellbeingmovement.org/playbook-2025/",
};

export const playbookFamilies = {
  development: "Desenvolvimento e segurança",
  relationships: "Relacionamentos",
  independence: "Independência e flexibilidade",
  fulfilment: "Variedade e realização",
  earnings: "Remuneração e benefícios",
  risks: "Riscos, saúde e segurança",
};

type OperationalDriver = "carga" | "autonomia" | "clareza" | "lideranca" | "apoio" | "confianca"
  | "justica" | "inclusao" | "proposito" | "aprendizagem" | "realizacao" | "futuro";

interface DriverEntry {
  id: string;
  title: string;
  original: string;
  family: keyof typeof playbookFamilies;
  relationship: "direto" | "parcial" | "lacuna";
  operational: readonly OperationalDriver[];
  q1?: string;
  q2?: string;
  next?: "q1" | "q2";
}

// Crosswalk editorial. Os temas candidatos não são conversões de escore entre instrumentos.
export const playbookDrivers: readonly DriverEntry[] = [
  { id: "achievement", title: "Realização", original: "Achievement", family: "development", relationship: "parcial", operational: ["realizacao"], q1: "Clareza de papel e objetivos.", q2: "Explorar o que favorece a realização no trabalho." },
  { id: "learning", title: "Aprendizagem", original: "Learning", family: "development", relationship: "direto", operational: ["aprendizagem"], q1: "Oportunidades de desenvolvimento, conforme a versão do instrumento.", q2: "Educação e possibilidades de desenvolvimento." },
  { id: "job-security", title: "Segurança no emprego", original: "Job Security", family: "development", relationship: "parcial", operational: ["futuro"], q1: "Insegurança no trabalho.", q2: "Condições percebidas durante mudanças organizacionais." },
  { id: "appreciation", title: "Apreciação", original: "Appreciation", family: "relationships", relationship: "parcial", operational: ["justica"], q1: "Reconhecimento no trabalho.", q2: "Escuta complementar sobre reconhecimento das contribuições." },
  { id: "inclusion-belonging", title: "Inclusão e pertencimento", original: "Inclusion & Belonging", family: "relationships", relationship: "direto", operational: ["inclusao", "apoio"], q1: "Comunidade no trabalho.", q2: "Vitalidade comunitária e participação." },
  { id: "support", title: "Apoio", original: "Support", family: "relationships", relationship: "direto", operational: ["apoio", "lideranca"], q1: "Apoio de colegas e liderança.", q2: "Redes de apoio e vitalidade comunitária." },
  { id: "trust", title: "Confiança", original: "Trust", family: "relationships", relationship: "direto", operational: ["confianca"], q1: "Escuta sobre segurança para falar, conforme o contexto.", q2: "Governança e confiança institucional." },
  { id: "management", title: "Gestão", original: "Management", family: "relationships", relationship: "parcial", operational: ["lideranca", "clareza"], q1: "Qualidade da liderança e previsibilidade.", q2: "Satisfação com a empresa e comunicação sobre decisões." },
  { id: "leadership", title: "Liderança", original: "Leadership", family: "relationships", relationship: "parcial", operational: ["lideranca"], q1: "Qualidade da liderança.", q2: "Escuta sobre apoio e encaminhamento de prioridades." },
  { id: "flexibility", title: "Flexibilidade", original: "Flexibility", family: "independence", relationship: "parcial", operational: ["autonomia"], q1: "Influência sobre horários e organização do trabalho.", q2: "Uso do tempo e conciliação de demandas." },
  { id: "employee-voice", title: "Voz dos trabalhadores", original: "Employee Voice", family: "independence", relationship: "parcial", operational: ["confianca"], q1: "Participação para esclarecer as condições de trabalho.", q2: "Comunicação interna e devolutiva das sugestões.", next: "q2" },
  { id: "operational-design", title: "Desenho operacional", original: "Operational Design", family: "independence", relationship: "parcial", operational: ["carga", "clareza", "autonomia"], q1: "Organização das demandas, capacidade e canais.", q2: "Escuta complementar para interpretar demandas concorrentes.", next: "q1" },
  { id: "autonomy", title: "Autonomia", original: "Autonomy", family: "independence", relationship: "parcial", operational: ["autonomia"], q1: "Influência nas decisões sobre a tarefa.", q2: "Explorar onde a equipe tem margem de decisão." },
  { id: "energy", title: "Energia", original: "Energy", family: "fulfilment", relationship: "parcial", operational: ["carga"], q1: "Condições de recuperação entre períodos de demanda.", q2: "Saúde e uso do tempo como contexto." },
  { id: "purpose", title: "Propósito", original: "Purpose", family: "fulfilment", relationship: "direto", operational: ["proposito"], q1: "Sentido do trabalho, quando disponível no instrumento.", q2: "Explorar significado e contribuição no trabalho." },
  { id: "compensation", title: "Remuneração", original: "Compensation", family: "earnings", relationship: "lacuna", operational: [], q2: "Padrão de vida pode contextualizar a discussão. Para avaliar remuneração, é preciso uma fonte própria." },
  { id: "stress", title: "Estresse", original: "Stress", family: "risks", relationship: "parcial", operational: ["carga", "apoio"], q1: "Investigar separadamente as condições de exposição e os desfechos.", q2: "Bem-estar emocional como contexto, sem inferir risco específico." },
  { id: "workload-pressures", title: "Pressão da carga de trabalho", original: "Workload Pressures", family: "risks", relationship: "direto", operational: ["carga"], q1: "Exigências quantitativas, ritmo e capacidade.", q2: "Uso do tempo e escuta sobre prioridades.", next: "q1" },
];

export const driverJourney = {
  q1: {
    studyId: "radar-atencao",
    evidence: { label: "Daniels et al. · Revisão de intervenções no desenho do trabalho", url: "https://doi.org/10.1080/00140139.2017.1303085", limit: "A revisão abrange intervenções e contextos diferentes. O efeito deste ajuste precisa ser observado no próprio contexto." },
    drivers: ["workload-pressures", "operational-design"],
    condition: "Entregas críticas disputam a mesma janela e chegam por canais diferentes.",
    alternatives: "Comparar ajuste de prioridade, redistribuição de capacidade e acordo para urgências.",
    trial: "Rever com trabalhadores e SST as entregas concorrentes e pactuar um ajuste de prioridade ou capacidade.",
  },
  q2: {
    studyId: "plano-se-entao",
    evidence: { label: "Mowbray, Wilkinson e Tse · Gestão e voz dos trabalhadores", url: "https://doi.org/10.1111/1467-8551.12469", limit: "São dois casos qualitativos. O responsável e o prazo sugeridos no exercício são escolhas didáticas." },
    drivers: ["employee-voice"],
    condition: "A equipe faz sugestões, mas não sabe quem decide nem quando terá retorno.",
    alternatives: "Comparar abrir um novo canal com definir responsável e prazo no canal existente.",
    trial: "Se uma sugestão chegar ao canal combinado, então o responsável confirma o recebimento e informa o próximo retorno.",
  },
} as const;

// Propostas didáticas. A presença de um driver no Playbook não valida uma intervenção específica.
export const driverPracticeNotes: Readonly<Partial<Record<string, { practice: string; hypothesis: string }>>> = {
  achievement: { practice: "Compare uma meta vaga com outra que deixe claro o que foi concluído.", hypothesis: "Testar marcos visíveis de entrega e perguntar se o progresso ficou mais claro." },
  learning: { practice: "Identifique uma tarefa que pode ser aprendida com demonstração e retorno.", hypothesis: "Testar tempo protegido e apoio de um par para praticar a tarefa." },
  "job-security": { practice: "Separe, num caso de mudança, decisões confirmadas de perguntas ainda abertas.", hypothesis: "Testar uma rotina de atualização sobre o que mudou, quem decide e quando haverá retorno." },
  appreciation: { practice: "Reescreva um elogio vago explicando qual contribuição ajudou a equipe.", hypothesis: "Testar reconhecimento baseado em contribuições observáveis e acompanhar quem fica de fora." },
  "inclusion-belonging": { practice: "Compare quem consegue participar de uma conversa presencial e de uma consulta assíncrona.", hypothesis: "Testar canais e horários complementares e ouvir quem antes não participava." },
  support: { practice: "Escolha como pedir ajuda num pico de trabalho e identifique quem pode responder.", hypothesis: "Testar um acordo de cobertura em horários críticos e observar apoio e carga separadamente." },
  trust: { practice: "Escolha como comunicar uma decisão impopular e responder a dúvidas da equipe.", hypothesis: "Testar uma devolutiva que explicite os critérios e cumpra o prazo anunciado." },
  management: { practice: "Em um caso com pedidos concorrentes, identifique quem arbitra a prioridade.", hypothesis: "Testar uma rotina curta de coordenação entre quem solicita e quem executa o trabalho." },
  leadership: { practice: "Ensaie uma conversa de equipe que acolha um problema e combine um próximo passo.", hypothesis: "Testar o acompanhamento dos compromissos assumidos nessas conversas." },
  flexibility: { practice: "Compare dois arranjos de horário e verifique as necessidades de cobertura.", hypothesis: "Testar um arranjo pactuado e verificar se o ajuste deslocou carga para outra pessoa ou turno." },
  "employee-voice": { practice: "Escreva um plano Se–Então para receber uma sugestão e dar retorno.", hypothesis: driverJourney.q2.trial },
  "operational-design": { practice: "Compare três formas de organizar entregas que disputam a mesma janela.", hypothesis: driverJourney.q1.trial },
  autonomy: { practice: "Separe as decisões que a equipe pode tomar daquelas que exigem escalonamento.", hypothesis: "Testar limites explícitos para decisões locais e acompanhar os impedimentos recorrentes." },
  energy: { practice: "Identifique momentos do turno em que a equipe consegue se recuperar entre picos.", hypothesis: "Testar a distribuição de tarefas exigentes e verificar se houve tempo real para recuperação." },
  purpose: { practice: "Relacione uma entrega concreta a quem ela beneficia e ao problema que resolve.", hypothesis: "Testar a inclusão do resultado esperado para quem usa o serviço no início de cada entrega." },
  compensation: { practice: "Distinga remuneração, reconhecimento e recursos para executar o trabalho num caso fictício.", hypothesis: "Encaminhar a questão à área responsável para revisar critérios e evidências próprias de remuneração." },
  stress: { practice: "Diferencie condições de exposição e sinais de desgaste num relato fictício.", hypothesis: "Investigar com SST uma condição de trabalho recorrente e avaliar alternativas antes de testar uma mudança." },
  "workload-pressures": { practice: "Identifique o conflito entre demandas e o que ainda é preciso ouvir da equipe.", hypothesis: driverJourney.q1.trial },
};
