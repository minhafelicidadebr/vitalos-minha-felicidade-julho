import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, Award, BookOpen, Clapperboard, ExternalLink, Play, X } from "lucide-react";
import hero from "../../assets/academia-lab-q2.webp";
import flowCover from "../../assets/academia-lab-q3.webp";
import meaningCover from "../../assets/academia-lab-q5.webp";
import { PrivatePracticeCase } from "../../components/ivo/PrivatePracticeCase";
import { employeeVoiceEvidence } from "./decision-lab-evidence";
import { q3Case } from "./q3-learning-case-content";
import { FlowCards, FlowExperiment, FlowQuiz, FlowSimulation } from "./FlowActivities";
import { appliedEpisodeLearning } from "./applied-episode-learning";
import { FlorescerHistory, FlorescerRecognition, type FlorescerStep } from "./FlorescerRecognition";
import { FlorescerBenefits } from "./FlorescerBenefits";
import { WorkIdeaComposer, WorkIdeasBoard } from "./WorkIdeas";
import { BRIDGE_BY_DIMENSION, LEARNING_COPY, TED_TALKS, UI } from "../../domain/bem-estar-tv/learning-content";
import { buildLearningKit, explanationCoverage, primaryDimension, type TalkLearningKit } from "../../engine/learning/talk-learning-engine";
import { initialSchedule, reviewCard, type CardSchedule } from "../../engine/learning/sm2-engine";
import type { WellbeingTvReference } from "./wellbeing-tv-prototype-catalog";

type Study = Pick<typeof employeeVoiceEvidence, "title" | "citation" | "investigated" | "observed" | "limits" | "url">;
type Episode = {
  id: string; title: string; role: string; roleLabel: string; lens?: "Q2" | "Q3";
  topic: string; tags: string; competency: string; situation?: string;
  action: string; feedback?: string; alternative?: string; alternativeFeedback?: string;
  talk?: { speaker: string; url: string };
  cover?: string;
  editorialTitle?: string;
  synthesis: string;
  framework: { label: string; relevance: string };
  reflection: string;
  evidence?: Study;
  track?: string;
  next?: { id: string; reason: string };
};

const episodes: readonly Episode[] = [
  {
    id: "retorno",
    title: "Quem responde à equipe?",
    role: "lideranca",
    roleLabel: "Liderança",
    lens: "Q2", topic: "Escuta e devolutiva", tags: "comunicação interna participação FIB-T",
    competency: "Dar retorno sobre uma decisão pendente",
    situation: "O prazo combinado chegou. A proposta da equipe depende de duas áreas e a decisão ainda está em aberto.",
    action: "Explicar a pendência, quem decide e quando haverá nova atualização.",
    feedback: "A equipe recebe um encaminhamento que pode acompanhar, mesmo com a decisão em aberto.",
    synthesis: "Uma devolutiva pode ser útil antes da decisão final. Ela explica o que está em análise e combina quando a equipe voltará a ouvir sobre o assunto.",
    framework: { label: "FIB-T · Escuta e devolutiva", relevance: "A atividade pratica um encaminhamento após a escuta coletiva. É uma aplicação pedagógica do Q2." },
    reflection: "Na próxima devolutiva, veja se a equipe consegue identificar quem acompanha a sugestão e quando receberá uma atualização.",
    evidence: employeeVoiceEvidence,
  },
  {
    id: "encaminhamento",
    title: "O que aconteceu com a minha sugestão?",
    role: "colaborador",
    roleLabel: "Colaborador",
    lens: "Q2", topic: "Escuta e devolutiva", tags: "comunicação interna participação FIB-T",
    competency: "Pedir clareza pelo canal combinado",
    situation: "Você enviou uma sugestão pelo canal da equipe. Recebeu um agradecimento, mas ainda não sabe quem acompanha o assunto.",
    action: "Perguntar pelo canal combinado quem acompanha e quando haverá retorno.",
    feedback: "A pergunta pode esclarecer o encaminhamento sem expor outras pessoas ou presumir uma decisão.",
    synthesis: "Quando uma sugestão foi recebida mas o encaminhamento segue indefinido, uma pergunta objetiva ajuda a localizar a conversa e o próximo retorno.",
    framework: { label: "FIB-T · Escuta e devolutiva", relevance: "O caso ajuda a reconhecer como a escuta coletiva pode chegar a uma devolutiva no Q2." },
    reflection: "Quando enviar uma sugestão pelo canal combinado, observe se você consegue acompanhar o assunto sem precisar perguntar a várias pessoas.",
    evidence: employeeVoiceEvidence,
  },
  {
    id: "flow",
    title: "Flow, o segredo da felicidade",
    role: "all", roleLabel: "Todos os perfis", lens: "Q3",
    topic: "Engajamento", tags: "Csikszentmihalyi fluxo atenção concentração PERMA desafio",
    competency: "Criar condições para a concentração na tarefa",
    situation: "Uma equipe perde o fio de uma tarefa complexa ao interrompê-la várias vezes para responder a pedidos de rotina.",
    action: "Combinar um período de concentração e manter um canal para urgências.",
    feedback: "Depois da prática, pergunte se a concentração melhorou e confira se o acordo funcionou para quem depende da entrega.",
    alternative: "Usar o número de tarefas concluídas para inferir o engajamento.",
    alternativeFeedback: "O volume concluído descreve entregas. Pergunte também como a tarefa foi vivenciada e que condições facilitaram a atenção.",
    cover: flowCover,
    editorialTitle: "Flow · Como criar espaço para se concentrar?",
    synthesis: "Flow descreve uma experiência de envolvimento intenso. Um ponto para observar é como o desafio da tarefa se relaciona com as habilidades que a pessoa consegue mobilizar.",
    framework: { label: "PERMA · Engajamento", relevance: "A experiência de concentração ajuda a discutir engajamento. A matriz indica uma conexão pedagógica com o Q3, sem inferir uma pontuação pessoal." },
    reflection: "Escolha uma tarefa complexa. Combine um intervalo de foco e um canal para urgências. Ao fim, observe quantas vezes precisou retomar a tarefa e como o acordo funcionou para a equipe.",
    evidence: {
      title: "Experiência ótima no trabalho e no lazer",
      citation: "Csikszentmihalyi e LeFevre, 1989 · Journal of Personality and Social Psychology",
      investigated: "Comparou relatos de experiências cotidianas no trabalho e no lazer com os desafios e as habilidades percebidos.",
      observed: "A qualidade da experiência esteve associada a situações com desafios e habilidades percebidos como altos.",
      limits: "O estudo observou experiências. A atividade de combinar um período de foco é uma proposta da Academia.",
      url: "https://pubmed.ncbi.nlm.nih.gov/2724069/",
    },
    next: { id: "seligman", reason: "Passe da experiência de concentração para a diferença entre engajamento, experiências agradáveis e significado." },
    talk: { speaker: "Mihaly Csikszentmihalyi", url: "https://www.ted.com/talks/mihaly_csikszentmihalyi_flow_the_secret_to_happiness" },
  },
  {
    id: "seligman",
    title: "A nova era da psicologia positiva",
    role: "all", roleLabel: "Todos os perfis", lens: "Q3",
    topic: "Fundamentos da felicidade", tags: "Martin Seligman prazer significado engajamento florescimento PERMA",
    competency: "Distinguir experiências agradáveis de atividades com significado",
    situation: "Em um caso fictício, a equipe gostou de uma pausa recreativa e quer entender se também percebe propósito no trabalho.",
    action: "Investigar separadamente o que foi agradável e o que dá sentido ao trabalho.",
    feedback: "A pergunta separa experiências distintas. Compare os relatos antes de propor uma prática.",
    alternative: "Concluir que a satisfação com a pausa demonstra propósito no trabalho.",
    alternativeFeedback: "O relato sobre a pausa descreve uma experiência agradável. Para entender propósito, pergunte como a equipe percebe o significado das tarefas.",
    cover: meaningCover,
    editorialTitle: "O que dá significado ao trabalho?",
    synthesis: "Uma atividade pode ser agradável, envolver profundamente ou fazer sentido para a pessoa. Essas experiências podem coexistir e vale investigá-las com perguntas distintas.",
    framework: { label: "PERMA · Significado e engajamento", relevance: "O Q3 usa essas dimensões como lentes distintas de aprendizagem. O caso convida a perguntar o que dá sentido ao trabalho e o que sustenta o envolvimento com a tarefa." },
    reflection: "Na próxima conversa de equipe, pergunte qual parte de uma entrega fez sentido e por quê. Observe o que as pessoas associam a propósito e use a resposta para formular uma nova pergunta.",
    evidence: {
      ...q3Case.evidence,
      title: "PERMA-Profiler · Uma medida multidimensional do florescimento",
      observed: "O instrumento avalia separadamente emoções positivas, engajamento, relações, significado e realização.",
      limits: "O estudo avaliou o instrumento de mensuração. A conversa de equipe é uma atividade pedagógica da Academia.",
    },
    next: { id: "flow", reason: "Aprofunde o engajamento em uma situação concreta de trabalho e pratique como combinar um período de foco." },
    talk: { speaker: "Martin Seligman", url: "https://www.ted.com/talks/martin_seligman_the_new_era_of_positive_psychology" },
  },
];

const control = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const primary = control + " border-primary bg-primary text-primary-foreground";
const searchable = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

const practiceGoals = [
  { label: "Organizar meu foco", term: "concentração", priority: ["flow", "ted-036", "ted-027"] },
  { label: "Melhorar a escuta", term: "escuta", priority: ["ted-039", "ted-024", "ted-043"] },
  { label: "Começar um hábito", term: "hábito", priority: ["ted-029", "ted-028", "ted-030"] },
  { label: "Cuidar da minha energia", term: "energia", priority: ["ted-034", "ted-036", "ted-009"] },
  { label: "Dar sentido ao trabalho", term: "significado", priority: ["ted-045", "ted-041", "seligman"] },
] as const;

const meaningAtWork = {
  title: "O significado percebido em tarefas de laboratório",
  citation: "Ariely, Kamenica e Prelec, 2008 · Journal of Economic Behavior & Organization",
  investigated: "Em experimentos de laboratório, os pesquisadores variaram sinais de reconhecimento e de significado em tarefas repetitivas.",
  observed: "Nas condições com menor significado percebido, os participantes exigiam pagamentos maiores para continuar.",
  limits: "O estudo mediu decisões de continuar tarefas de laboratório. A atividade da Academia explora como tornar uma contribuição visível em uma equipe.",
  url: "https://doi.org/10.1016/j.jebo.2008.01.004",
};

const foundationTrack = "Fundamentos do florescimento";

// Curadoria temática do catálogo, sem relação com resultados individuais.
const wellbeingDimensions = [
  { label: "Emoções positivas", talks: [4, 7, 8, 10, 12, 16, 37, 38, 44] },
  { label: "Engajamento", talks: [1, 2, 31, 32, 33, 35, 42] },
  { label: "Relacionamentos", talks: [3, 5, 18, 21, 22, 23, 24, 25, 39, 40, 43] },
  { label: "Significado", talks: [1, 14, 15, 19, 21, 22, 34, 38, 41, 45] },
  { label: "Realização", talks: [11, 13, 20, 26, 27, 28, 29, 30, 42, 45] },
  { label: "Vitalidade", talks: [6, 9, 17, 34, 36, 40, 44] },
];

function dimensionsFor(id: string) {
  const number = id === "seligman" ? 1 : id === "flow" ? 2 : Number(id.slice(4));
  return wellbeingDimensions.filter(({ talks }) => talks.includes(number)).map(({ label }) => label);
}

function buildPrototypeLibrary(references: readonly WellbeingTvReference[]): readonly Episode[] {
  const detailed = [episodes.find((item) => item.id === "seligman")!, episodes.find((item) => item.id === "flow")!]
    .map((item) => ({
      ...item,
      track: foundationTrack,
      tags: `${item.tags} ${item.id === "flow" ? "ted-002" : "ted-001"}`,
      next: item.id === "flow" && references[0]
        ? { id: references[0].id, reason: "Depois do engajamento, explore o papel dos vínculos na discussão sobre bem-estar." }
        : item.next,
    }));
  const additional = references.map((reference, index): Episode => {
    const next = references[index + 1];
    const sameTrack = next?.track === reference.track;
    return {
      id: reference.id,
      title: reference.title,
      role: "all",
      roleLabel: "Todos os perfis",
      topic: reference.theme,
      track: reference.track,
      tags: reference.id,
      competency: reference.theme,
      action: reference.practice,
      talk: { speaker: reference.speaker, url: reference.url },
      synthesis: reference.id === "ted-045"
        ? "Dan Ariely explora como o significado percebido e o reconhecimento de uma contribuição podem influenciar a disposição de continuar uma tarefa. Pense em duas entregas que exigem esforço parecido. Em uma delas, você sabe quem usará o resultado e para qual decisão. Na outra, a entrega some do seu campo de visão assim que você a envia. Essa diferença ajuda a formular perguntas sobre como a equipe comunica a utilidade do trabalho."
        : `Use a palestra como ponto de partida para explorar ${reference.theme.toLocaleLowerCase("pt-BR")}. Escolha uma situação recente no trabalho em que esse assunto fez diferença. Observe o que estava acontecendo, quem participou e que parte da situação poderia mudar. Comece por uma experiência pequena, com um sinal claro para revisar depois.`,
      evidence: reference.id === "ted-045" ? meaningAtWork : undefined,
      framework: {
        label: reference.track,
        relevance: "O vínculo é temático. Use a prática para explorar o assunto no eixo Educar da VitalOS.",
      },
      reflection: reference.practice,
      next: next ? {
        id: next.id,
        reason: sameTrack ? `Continue em ${reference.track} com outra perspectiva sobre o tema.` : `Explore a próxima trilha: ${next.track}.`,
      } : undefined,
    };
  });
  return [...detailed, ...additional];
}

const editorialPractice = {
  flow: {
    driver: "operational-design",
    title: "Desenho operacional · Q1",
    why: "Use a reflexão sobre concentração para investigar como prioridades, interrupções e recursos organizam o trabalho.",
  },
  "ted-043": {
    driver: "employee-voice",
    title: "Voz dos trabalhadores · Q2",
    why: "Use a conversa sobre cooperação como ponto de partida para ensaiar quem recebe uma sugestão, quem decide e quando a equipe terá retorno.",
  },
} as const;

export function WellbeingTv({ episodeId, effectiveRole, onEpisodeChange, showTedReferences = false, prototypeReferences, driverPracticeHref }: {
  episodeId?: string;
  effectiveRole?: string;
  onEpisodeChange?: (id?: string) => void;
  showTedReferences?: boolean;
  prototypeReferences?: readonly WellbeingTvReference[];
  driverPracticeHref?: (driver: string) => string;
} = {}) {
  const [role, setRole] = useState("colaborador");
  const [mode, setMode] = useState<"all" | "suggested">("all");
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [dimension, setDimension] = useState("");
  const [practice, setPractice] = useState("");
  const [compact, setCompact] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [practicesOpen, setPracticesOpen] = useState(false);
  const filterPanelId = useId();
  const practicePanelId = useId();
  const [previewEpisodeId, setPreviewEpisodeId] = useState(episodeId);
  const [openDiplomaFor, setOpenDiplomaFor] = useState<string>();
  const library = useMemo(() => prototypeReferences ? buildPrototypeLibrary(prototypeReferences) : episodes, [prototypeReferences]);
  const currentId = onEpisodeChange ? episodeId : previewEpisodeId;
  const requestedId = prototypeReferences && currentId === "ted-001" ? "seligman" : prototypeReferences && currentId === "ted-002" ? "flow" : currentId;
  const episode = library.find((item) => item.id === requestedId);
  function selectEpisode(id: string | undefined, diploma = false) {
    setOpenDiplomaFor(diploma ? id : undefined);
    (onEpisodeChange ?? setPreviewEpisodeId)(id);
  }
  const catalog = useRef<HTMLElement>(null);
  const resultsStatus = useRef<HTMLParagraphElement>(null);
  const episodeHeading = useRef<HTMLHeadingElement>(null);
  const episodeTrigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const titleFor = (item: Episode) => showTedReferences ? item.title : item.editorialTitle ?? item.title;
  const topics = Array.from(new Set(library.map((item) => item.track ?? item.topic)));
  const selectedGoal = practiceGoals.find(({ term }) => term === practice);
  const terms = searchable(query).split(/\s+/).filter(Boolean);
  const results = library.filter((item) =>
    (mode === "all" || item.role === (effectiveRole ?? role) || item.role === "all") &&
    (!topic || (item.track ?? item.topic) === topic) &&
    (!dimension || dimensionsFor(item.id).includes(dimension)) &&
    (selectedGoal?.priority.some((id) => id === item.id) || terms.every((term) =>
      searchable([titleFor(item), showTedReferences ? item.talk?.speaker : "", item.roleLabel, item.competency, item.lens, item.topic, item.track, item.tags, item.reflection, ...dimensionsFor(item.id)].join(" ")).includes(term),
    )),
  ).map((item) => {
    const rank = selectedGoal?.priority.findIndex((id) => id === item.id) ?? -1;
    const title = searchable(titleFor(item));
    const titleMatches = terms.filter((term) => title.includes(term)).length;
    const themeMatches = terms.filter((term) => searchable(`${item.topic} ${item.competency}`).includes(term)).length;
    return { item, score: (rank < 0 ? 0 : (3 - rank) * 100) + titleMatches * 8 + themeMatches * 4 };
  }).sort((left, right) => right.score - left.score).map(({ item }) => item);
  const visibleResults = compact ? results.slice(0, visibleCount) : results;
  const remaining = results.length - visibleResults.length;
  const next = library.find((item) => item.id === episode?.next?.id);
  const featured = prototypeReferences && showTedReferences
    ? library.find((item) => item.id === "seligman")
    : undefined;
  const featuredPlayer = featured?.talk && officialPlayer(featured.talk.url);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    setVisibleCount(6);
  }, [query, topic, dimension, mode, role, effectiveRole]);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    if (episode) {
      if (!modal.open) modal.showModal();
      episodeHeading.current?.focus();
    } else if (modal.open) {
      modal.close();
      (episodeTrigger.current?.isConnected ? episodeTrigger.current : catalog.current)?.focus({ preventScroll: Boolean(episodeTrigger.current?.isConnected) });
      episodeTrigger.current = null;
    }
  }, [episode]);

  function browse(nextMode: typeof mode) {
    setMode(nextMode);
    setQuery("");
    setTopic("");
    setDimension("");
    setPractice("");
    catalog.current?.focus();
  }

  return (
    <div className="space-y-6">
      {featured && featuredPlayer ? (
        <section aria-labelledby="wellbeing-tv-title" className="overflow-hidden rounded-3xl border border-primary/25 bg-[#0a1712] text-white">
          <header className="space-y-2 px-5 py-5 sm:px-8 sm:py-6">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#efc96c]"><Clapperboard aria-hidden="true" className="size-5" /> Academia Viva 2.0</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h1 id="wellbeing-tv-title" className="font-serif text-3xl sm:text-5xl">Bem-Estar TV</h1>
              <span className="rounded-full border border-white/25 px-3 py-1 text-xs text-white/90">Até 5 ferramentas para aprender e praticar</span>
            </div>
            <p className="text-sm text-white/85">Assista, pratique e leve uma ideia para o trabalho.</p>
            <button type="button" className={control + " text-foreground"} onClick={() => catalog.current?.focus()}>Ir à biblioteca</button>
          </header>
          <div className="relative aspect-video overflow-hidden bg-black">
            <iframe src={featuredPlayer.embed} title="Capa da palestra em destaque" tabIndex={-1} aria-hidden="true" scrolling="no" referrerPolicy="strict-origin-when-cross-origin" className="pointer-events-none absolute inset-0 size-full border-0" />
            <button type="button" aria-haspopup="dialog" aria-label={`Abrir destaque: ${featured.title}`} className="absolute inset-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#efc96c]" onClick={(event) => {
              episodeTrigger.current = event.currentTarget;
              selectEpisode(featured.id);
            }} />
            <span className="pointer-events-none absolute right-3 top-3 rounded-full border border-[#efc96c]/60 bg-[#0a1712]/95 px-3 py-1.5 text-xs font-semibold text-[#efc96c] sm:right-5 sm:top-5">Vídeo em destaque</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#efc96c]">{featured.track}</p>
              <h2 className="font-serif text-xl sm:text-3xl">{featured.title}</h2>
              <p className="mt-1 text-sm text-white/85">{featured.talk?.speaker}</p>
            </div>
            <button type="button" aria-haspopup="dialog" className={primary} onClick={(event) => {
              episodeTrigger.current = event.currentTarget;
              selectEpisode(featured.id);
            }}><Play aria-hidden="true" className="size-4 shrink-0" /> Assistir e praticar o destaque</button>
          </div>
        </section>
      ) : null}
      {!featured && <section className="relative isolate min-w-0 overflow-hidden rounded-3xl border border-primary/25 bg-[#0a1712] text-white">
        <img src={hero} alt="" className="absolute inset-0 -z-20 size-full object-cover object-[65%_center]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-[#0a1712] via-[#0a1712]/95 to-[#0a1712]/55 md:to-[#0a1712]/20" />
        <div className="max-w-xl space-y-4 p-5 sm:p-10">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Clapperboard aria-hidden="true" className="size-5" /> Academia Viva 2.0</p>
          <h1 className="font-serif text-4xl">Bem-Estar TV</h1>
          <p className="text-sm leading-relaxed text-white/90">Assista a uma palestra, teste o que aprendeu e leve uma ideia para o trabalho.</p>
          <div className="flex flex-wrap gap-2">
            <button className={primary} type="button" onClick={() => { setMode("all"); catalog.current?.focus(); }}>Explorar biblioteca</button>
            {!prototypeReferences && <button className={control} type="button" onClick={() => browse("suggested")}>Ver recomendações para mim</button>}
          </div>
        </div>
      </section>}
      {prototypeReferences && <>
        <FlorescerHistory episodes={library.filter(({ talk }) => talk).map(({ id, title }) => ({ id: learningTalkId(id), title }))}
          onOpen={(id, trigger) => {
            episodeTrigger.current = trigger;
            selectEpisode(id === "ted-001" ? "seligman" : id === "ted-002" ? "flow" : id, true);
          }} />
        <WorkIdeasBoard />
      </>}
      <section ref={catalog} tabIndex={-1} aria-label="Catálogo Bem-Estar TV" className="space-y-4 rounded-2xl border border-border bg-card p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:p-6">
        <div className="grid items-end gap-3 md:grid-cols-2">
        <div>
        <h2 className="font-serif text-2xl">{mode === "all" ? "Biblioteca de aprendizagem" : "Sugestões para seu perfil"}</h2>
        <p className="text-sm text-muted-foreground">{prototypeReferences ? `${library.length} palestras em ${topics.length} trilhas, com atividades da Academia Viva.` : showTedReferences ? "Palestras na fonte oficial e atividades da Academia Viva." : "Ideias, estudos e atividades da Academia Viva para aplicar no trabalho."}</p>
        </div>
        <label className="grid min-w-0 gap-1 text-sm font-medium">Buscar tema, palestra ou palestrante
          <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setPractice(""); }} className="min-h-11 min-w-0 rounded-lg border border-border bg-background px-3 focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        </div>
        {prototypeReferences && <>
          <div className="flex flex-wrap gap-2 sm:hidden">
            <button type="button" className={control} aria-expanded={practicesOpen} aria-controls={practicePanelId} onClick={() => setPracticesOpen(!practicesOpen)}>Encontrar minha próxima prática</button>
            <button type="button" className={control} aria-expanded={filtersOpen} aria-controls={filterPanelId} onClick={() => setFiltersOpen(!filtersOpen)}>Filtros</button>
          </div>
          <fieldset id={practicePanelId} hidden={compact && !practicesOpen} className="min-w-0 space-y-2">
            <legend className="text-sm font-semibold">{compact ? "Escolha um objetivo" : "Encontrar minha próxima prática"}</legend>
            <div className="flex flex-wrap gap-2">
              {practiceGoals.map(({ label, term }) => (
                <button key={term} type="button" aria-pressed={practice === term} className={practice === term ? primary : control} onClick={() => {
                  const selected = practice === term ? "" : term;
                  setTopic(""); setDimension(""); setQuery(selected); setPractice(selected);
                }}>{label}</button>
              ))}
            </div>
          </fieldset>
          <fieldset id={filterPanelId} hidden={compact && !filtersOpen} className="min-w-0 space-y-2">
            <legend className="text-sm font-semibold">Dimensões de bem-estar · PERMA+V</legend>
            <div className="flex flex-wrap gap-2">
              {wellbeingDimensions.map(({ label }) => (
                <button key={label} type="button" aria-pressed={dimension === label} className={dimension === label ? primary : control} onClick={() => setDimension(dimension === label ? "" : label)}>{label}</button>
              ))}
            </div>
            {compact && <button type="button" className={primary} onClick={() => {
              setFiltersOpen(false);
              resultsStatus.current?.focus();
            }}>Ver resultados ({results.length})</button>}
          </fieldset>
          {compact && dimension && <button type="button" className={control} aria-label={`Remover filtro ${dimension}`} onClick={() => setDimension("")}>{dimension} <X className="size-4" aria-hidden /></button>}
        </>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid min-w-0 gap-1 text-sm font-medium">{prototypeReferences ? "Filtrar por trilha" : "Filtrar por tema"}
            <select value={topic} onChange={(event) => setTopic(event.target.value)} className="min-h-11 min-w-0 rounded-lg border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <option value="">{prototypeReferences ? "Todas as trilhas" : "Todos os temas"}</option>
              {topics.map((item) => <option key={item} value={item}>{item}{compact && prototypeReferences ? ` (${library.filter((episode) => episode.track === item).length})` : ""}</option>)}
            </select>
          </label>
          {mode === "suggested" && effectiveRole === undefined && <label className="grid gap-1 text-sm font-medium">Perfil da simulação
            <select value={role} onChange={(event) => setRole(event.target.value)} className="min-h-11 rounded-lg border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <option value="colaborador">Colaborador</option><option value="lideranca">Liderança</option>
            </select>
          </label>}
        </div>
        <p ref={resultsStatus} tabIndex={-1} role="status" className="rounded text-sm text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring">{remaining > 0 ? `Mostrando ${visibleResults.length} de ${results.length} fichas` : results.length === 1 ? "1 ficha encontrada" : results.length + " fichas encontradas"}</p>
        {(query || topic || dimension) && <button type="button" className={control} onClick={() => { setQuery(""); setTopic(""); setDimension(""); setPractice(""); }}>Limpar filtros</button>}
        {results.length === 0 && <p className="text-sm">Tente outro tema, palestrante ou competência.</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleResults.map((item) => (
            <article key={item.id} className="relative grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] items-start gap-3 overflow-hidden rounded-xl border border-border bg-background p-3 focus-within:ring-2 focus-within:ring-ring sm:flex sm:flex-col sm:gap-2 sm:p-4">
              {prototypeReferences && item.talk ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-background">
                  <iframe
                    src={officialPlayer(item.talk.url)?.embed}
                    title={`Capa oficial de ${item.title}`}
                    loading="lazy"
                    tabIndex={-1}
                    aria-hidden="true"
                    scrolling={item.id === "flow" ? "no" : undefined}
                    referrerPolicy="strict-origin-when-cross-origin"
                    className={item.id === "flow"
                      ? "pointer-events-none absolute left-0 top-0 h-[125%] w-[125%] origin-top-left scale-[0.8] border-0"
                      : "pointer-events-none absolute left-0 top-0 h-[150%] w-[150%] origin-top-left scale-[0.66667] border-0 sm:inset-0 sm:size-full sm:scale-100"}
                  />
                </div>
              ) : <EpisodeCover episode={item} />}
              <div className="min-w-0 space-y-1.5">
              <p className="hidden text-xs font-semibold text-primary sm:block">{item.track ?? `${item.lens} · ${item.topic} · ${item.roleLabel}`}</p>
              {prototypeReferences && <ul aria-label="Dimensões de bem-estar" className="hidden flex-wrap gap-1.5 sm:flex">
                {dimensionsFor(item.id).map((label) => <li key={label} className="rounded-full border border-primary/25 px-2 py-0.5 text-xs text-muted-foreground">{label}</li>)}
              </ul>}
              <h3 className="break-words font-serif text-base leading-tight sm:text-xl">{titleFor(item)}</h3>
              {showTedReferences && item.talk && <p className="text-sm text-muted-foreground">{item.talk.speaker} · {item.talk.url.startsWith("https://www.youtube.com/") ? "TEDx Talks" : "TED"}</p>}
              <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:line-clamp-3 sm:text-sm">
                {item.id === "ted-045" ? "Explore como tornar visível a contribuição de uma entrega e por que isso pode mudar a experiência de trabalho." : `${item.competency}. ${item.action}`}
              </p>
              </div>
              <button className={control + " absolute inset-0 z-10 h-full w-full opacity-0 sm:static sm:mt-auto sm:h-auto sm:w-auto sm:self-start sm:opacity-100"} type="button" aria-haspopup="dialog" onClick={(event) => {
                episodeTrigger.current = event.currentTarget;
                selectEpisode(item.id);
              }}>{showTedReferences && item.talk ? "Assistir e praticar" : "Abrir ficha e praticar"} <span className="sr-only">{titleFor(item)}</span></button>
            </article>
          ))}
        </div>
        {remaining > 0 && <button type="button" className={control + " w-full"} onClick={() => setVisibleCount(visibleCount + 6)}>Ver mais {Math.min(6, remaining)}</button>}
      </section>
      <dialog
        ref={dialog}
        aria-labelledby={dialogTitle}
        onCancel={(event) => { event.preventDefault(); selectEpisode(undefined); }}
        className="fixed inset-0 m-auto max-h-[100dvh] w-full max-w-none overflow-hidden border border-border bg-card p-0 text-foreground backdrop:bg-black/65 sm:max-h-[92dvh] sm:w-[calc(100%-2rem)] sm:max-w-6xl sm:rounded-3xl open:flex open:flex-col"
      >
        {episode && <>
          <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border bg-card px-4 py-3 sm:px-6 sm:py-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-primary">{episode.track ?? `${episode.lens} · ${episode.topic}`}</p>
              <h2 id={dialogTitle} ref={episodeHeading} tabIndex={-1} className="mt-1 break-words rounded font-serif text-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:text-3xl">{titleFor(episode)}</h2>
              {showTedReferences && episode.talk && <p className="mt-1 text-sm text-muted-foreground">{episode.talk.speaker}</p>}
            </div>
            <button className={control + " size-11 shrink-0 p-0"} type="button" aria-label="Fechar ficha" onClick={() => selectEpisode(undefined)}><X aria-hidden className="size-5" /></button>
          </header>
          <EpisodeRoom
            key={episode.id}
            episode={episode}
            tedUrl={showTedReferences ? episode.talk?.url : undefined}
            localPlayer={Boolean(prototypeReferences)}
            openDiploma={openDiplomaFor === episode.id}
            nextTitle={next && titleFor(next)}
            onNext={next ? () => selectEpisode(next.id) : undefined}
            driverPracticeHref={driverPracticeHref}
          />
        </>}
      </dialog>
    </div>
  );
}

function EpisodeCover({ episode }: { episode: Episode }) {
  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-lg bg-primary/10 text-primary" aria-hidden>
      {episode.cover ? <img src={episode.cover} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
        : episode.talk ? <div className="absolute inset-0 flex flex-col justify-between gap-2 bg-linear-to-br from-primary/25 via-card to-background p-4">
          <Clapperboard className="size-6" />
          <p className="max-w-48 font-serif text-lg leading-tight text-foreground sm:text-xl">{episode.topic}</p>
        </div> : <BookOpen className="size-8" />}
    </div>
  );
}

const activities = [
  { id: "summary", label: "Síntese" },
  { id: "practice", label: "Quiz" },
  { id: "review", label: "Card de revisão" },
  { id: "simulate", label: "Simulação" },
  { id: "matrix", label: "Matriz VitalOS" },
  { id: "apply", label: "Aplicar no trabalho" },
  { id: "recognition", label: "Diploma" },
] as const;

const florescerSteps = ["video", "quiz", "cartoes", "matriz", "explicacao", "aplicacao"] as const;
const flowFlorescerSteps = [...florescerSteps, "simulacao", "experimento"] as const;

export function officialPlayer(url: string) {
  const source = new URL(url);
  if (source.origin === "https://www.ted.com" && /^\/talks\/[a-z0-9_]+$/.test(source.pathname)) {
    return { embed: `https://embed.ted.com${source.pathname}?language=pt-br`, site: "TED" };
  }
  const id = source.searchParams.get("v") ?? "";
  if (source.origin === "https://www.youtube.com" && source.pathname === "/watch" && /^[a-zA-Z0-9_-]{11}$/.test(id)) {
    return { embed: `https://www.youtube-nocookie.com/embed/${id}?cc_lang_pref=pt-BR&cc_load_policy=1`, site: "YouTube · TEDx Talks" };
  }
}

function learningTalkId(id: string) {
  return id === "flow" ? "ted-002" : id === "seligman" ? "ted-001" : id;
}

function EpisodeRoom({ episode, tedUrl, localPlayer, openDiploma, nextTitle, onNext, driverPracticeHref }: {
  episode: Episode; tedUrl?: string; localPlayer: boolean; openDiploma: boolean; nextTitle?: string; onNext?: () => void;
  driverPracticeHref?: (driver: string) => string;
}) {
  const [activity, setActivity] = useState<(typeof activities)[number]["id"]>(openDiploma ? "recognition" : "summary");
  const [applyStep, setApplyStep] = useState<"explain" | "plan" | "share" | "experiment">("explain");
  const [showMobileVideo, setShowMobileVideo] = useState(false);
  const scrollArea = useRef<HTMLDivElement>(null);
  const panel = useId();
  const player = tedUrl && localPlayer ? officialPlayer(tedUrl) : undefined;
  const [playerOpen, setPlayerOpen] = useState(Boolean(player));
  const evidence = episode.evidence;
  const talkId = learningTalkId(episode.id);
  const talk = localPlayer ? TED_TALKS.find((entry) => entry.id === talkId) : undefined;
  const kit = useMemo(() => talk && buildLearningKit(talk, TED_TALKS, LEARNING_COPY), [talk]);
  const applied = !kit && episode.talk && appliedEpisodeLearning(episode.id, episode.topic, episode.action);
  const hasQuiz = Boolean(kit || applied || (episode.situation && episode.feedback));
  const fullFlow = episode.id === "flow";
  const connection = editorialPractice[episode.id as keyof typeof editorialPractice];
  const steps = fullFlow ? flowFlorescerSteps : florescerSteps;
  const [completed, setCompleted] = useState<ReadonlySet<FlorescerStep>>(() => new Set());
  const remainingSteps = steps.length - completed.size;
  function complete(step: FlorescerStep) {
    setCompleted((current) => current.has(step) ? current : new Set([...current, step]));
  }
  function openActivity(id: (typeof activities)[number]["id"]) {
    setActivity(id);
    setShowMobileVideo(false);
    scrollArea.current?.scrollTo({ top: 0 });
  }

  return (
    <div ref={scrollArea} className="min-h-0 overflow-y-auto overscroll-contain">
      <div className="sticky top-0 z-10 border-b border-border bg-card px-4 py-2 sm:px-6">
        <div role="group" aria-label="Atividades da ficha" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 sm:flex-wrap">
          {activities.filter(({ id }) => (hasQuiz || id !== "practice") && (fullFlow || id !== "simulate") && (kit || id !== "recognition")).map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={id === activity} aria-controls={`${panel}-${id}`} className={(id === activity ? primary : control) + " shrink-0" + (id === "recognition" && id !== activity ? " border-[#c9a227]/60 bg-[#c9a227]/10" : "")} onClick={() => openActivity(id)}>
              {id === "recognition" && <Award aria-hidden className="size-4 shrink-0" />}
              {id === "review" && (kit || fullFlow || applied) ? `Flashcards (${kit?.flashcards.length ?? (fullFlow ? 4 : applied && applied.cards.length)})` : fullFlow && id === "apply" && !kit ? "Experimento" : label}
            </button>
          ))}
        </div>
      {kit && <div role="status" className={completed.size ? "py-1 text-xs font-semibold sm:text-sm" : "sr-only"}>
        {completed.size > 0 && (remainingSteps === 0
          ? "Parabéns! Checklist completo. Veja o cartão Diplominha Florescer."
          : `Muito bem! ${completed.size} de ${steps.length} etapas confirmadas. ${remainingSteps === 1 ? "Falta 1 etapa." : `Faltam ${remainingSteps} etapas.`}`)}
      </div>}
      </div>
      <div className="grid min-w-0 items-start gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:gap-6">
        {activity !== "summary" && <button type="button" className={control + " justify-self-start lg:hidden"} aria-expanded={showMobileVideo} aria-controls={`${panel}-media`} onClick={() => setShowMobileVideo(!showMobileVideo)}>{showMobileVideo ? "Recolher vídeo e referências" : "Ver vídeo e referências"}</button>}
        <div id={`${panel}-media`} className={`min-w-0 space-y-4 ${activity !== "summary" && !showMobileVideo ? "hidden lg:block" : ""}`}>
          {playerOpen && player ? (
            <iframe
              src={player.embed}
              title={`Player ${player.site} · ${episode.title}`}
              className="aspect-video w-full rounded-xl border border-border bg-background"
              allow="fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : <EpisodeCover episode={episode} />}
          {tedUrl && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {player && <button className={playerOpen ? control : primary} type="button" aria-expanded={playerOpen} onClick={() => setPlayerOpen(!playerOpen)}>
                  {playerOpen ? <X aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
                  {playerOpen ? "Fechar player" : "Abrir player oficial"}
                </button>}
                <a className={player ? control : primary} href={tedUrl} target="_blank" rel="noreferrer"><ExternalLink aria-hidden className="size-4" /> {player?.site.startsWith("YouTube") ? "Abrir no YouTube" : "Assistir no TED"}</a>
              </div>
              <p className="text-xs text-muted-foreground">Legendas em português quando disponíveis no player oficial.</p>
            </div>
          )}
          <div className="rounded-xl border border-border bg-background p-4">
            <p className="text-sm font-semibold text-primary">O que você vai praticar</p>
            <p className="mt-1 text-sm">{episode.competency}.</p>
            {kit && activity !== "recognition" && <button type="button" className={control + " mt-3"} onClick={() => {
              openActivity("recognition");
              scrollArea.current?.querySelector<HTMLButtonElement>('[aria-controls$="-recognition"]')?.focus({ preventScroll: true });
            }}>Ver checklist do diploma</button>}
          </div>
          {onNext && (
            <div className="space-y-2 rounded-xl border border-primary/25 bg-primary/5 p-4">
              <p className="text-sm font-semibold text-primary">A seguir na biblioteca</p>
              <p className="font-serif text-lg">{nextTitle}</p>
              <p className="text-sm leading-relaxed text-muted-foreground">{episode.next?.reason}</p>
              <button type="button" className={control} onClick={onNext}>Abrir próxima ficha <ArrowRight aria-hidden className="size-4" /></button>
            </div>
          )}
        </div>
        <div className="min-w-0 space-y-4">
          <section id={`${panel}-summary`} hidden={activity !== "summary"} className="space-y-3 text-sm leading-relaxed">
            <h3 className="font-serif text-xl">Ideia central</h3>
            <p>{talk?.thesis ?? episode.synthesis}</p>
            {talk && <><h4 className="font-semibold">O que observar no vídeo</h4><ul className="list-disc space-y-1 pl-5">{talk.insights.map((insight) => <li key={insight}>{insight}</li>)}</ul></>}
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
              <h4 className="font-semibold">Leve para o trabalho</h4>
              <p className="mt-1">{episode.reflection}</p>
            </div>
            {evidence && <details className="rounded-xl border border-border bg-background px-4">
              <summary className="min-h-11 cursor-pointer rounded py-3 font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Por que isso importa?</summary>
              <div className="space-y-2 pb-4">
                <h4 className="font-semibold">{evidence.title}</h4>
                <p className="text-muted-foreground">{evidence.citation}</p>
                <p>{evidence.investigated} {evidence.observed}</p>
                <p className="text-muted-foreground">{evidence.limits}</p>
                <a href={evidence.url} target="_blank" rel="noreferrer" className={control}>Consultar o estudo original <ExternalLink aria-hidden className="size-4 shrink-0" /></a>
              </div>
            </details>}
          </section>
          {hasQuiz && <section id={`${panel}-practice`} hidden={activity !== "practice"}>
            {kit ? <FlowQuiz items={kit.quiz.map(({ prompt, options }) => ({
              prompt,
              options: options.map(({ text, feedback }) => [text, feedback]),
              correctIndex: options.findIndex(({ correct }) => correct),
            }))} onComplete={() => complete("quiz")} /> : applied ? <>
              <p className="mb-2 text-xs text-muted-foreground">Caso fictício · Atividade da Academia Viva</p>
              <FlowQuiz items={applied.questions} />
            </> : fullFlow ? <FlowQuiz /> : episode.situation && episode.feedback && <PrivatePracticeCase example={{
              recall: episode.lens === "Q2" ? "Pense no que torna um encaminhamento fácil de acompanhar." : "Pense em uma experiência que ajude a explicar esta competência.",
              situation: episode.situation,
              question: "Qual é o próximo passo que cabe ao seu papel?",
              options: [
                { label: episode.action, feedback: episode.feedback },
                { label: episode.alternative ?? "Esperar a decisão final sem combinar novo contato.", feedback: episode.alternativeFeedback ?? "Sem um encaminhamento, a equipe continua sem saber onde acompanhar o assunto ou quando terá retorno." },
              ],
            }} />}
          </section>}
          {fullFlow && <section id={`${panel}-simulate`} hidden={activity !== "simulate"}><FlowSimulation onComplete={() => complete("simulacao")} /></section>}
          <section id={`${panel}-review`} hidden={activity !== "review"} className="space-y-3 rounded-xl border border-border p-4 text-sm">
            {kit ? <TalkCards cards={kit.flashcards} onComplete={() => complete("cartoes")} /> : applied ? <FlowCards items={applied.cards} /> : fullFlow ? <FlowCards /> : <>
            <h3 className="font-serif text-xl">Lembre antes de consultar</h3>
            <p>{hasQuiz ? "Como você aplicaria esta competência em uma situação como a do caso?" : `Que ação pequena ajudaria você a explorar “${episode.topic}” na sua próxima semana de trabalho?`}</p>
            <details><summary className="min-h-11 cursor-pointer rounded py-3 font-semibold text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">Conferir uma resposta possível</summary><p>{episode.action}</p></details>
            </>}
          </section>
          <section id={`${panel}-matrix`} hidden={activity !== "matrix"} className="space-y-3 text-sm">
            <h3 className="font-serif text-xl">Como se conecta ao ciclo</h3>
            <dl className="space-y-3">
              <div className="rounded-xl border border-border bg-background p-4"><dt className="font-semibold text-primary">{episode.lens ? `${episode.lens} · ` : ""}{episode.framework.label}</dt><dd className="mt-1">{episode.framework.relevance}</dd></div>
              <div className="rounded-xl border border-border bg-background p-4"><dt className="font-semibold text-primary">Quem pode praticar · {episode.roleLabel}</dt><dd className="mt-1">{episode.action}</dd></div>
            </dl>
            {talk && <p>{BRIDGE_BY_DIMENSION[primaryDimension(talk.permaPredominant)]?.(talk) ?? "Que ideia da palestra você poderia adaptar ao seu trabalho?"} <span className="text-muted-foreground">{UI.bridgeNote}</span></p>}
            {kit && <button type="button" className={control} disabled={completed.has("matriz")} onClick={() => complete("matriz")}>{completed.has("matriz") ? "Reflexão feita" : "Concluir reflexão da Matriz"}</button>}
            {evidence && <a href={evidence.url} target="_blank" rel="noreferrer" className={control}>Ver referência da matriz <ExternalLink aria-hidden className="size-4 shrink-0" /></a>}
          </section>
          <section id={`${panel}-apply`} hidden={activity !== "apply"} className="space-y-2 rounded-xl border border-border bg-background p-4 text-sm leading-relaxed">
            {kit && <>
              <div role="group" aria-label="Etapas de aplicação" className="flex flex-wrap gap-2 border-b border-border pb-3">
                <button type="button" className={applyStep === "explain" ? primary : control} aria-pressed={applyStep === "explain"} onClick={() => setApplyStep("explain")}>Explicar{completed.has("explicacao") && " ✓"}</button>
                <button type="button" className={applyStep === "plan" ? primary : control} aria-pressed={applyStep === "plan"} onClick={() => setApplyStep("plan")}>Planejar{completed.has("aplicacao") && " ✓"}</button>
                <button type="button" className={applyStep === "share" ? primary : control} aria-pressed={applyStep === "share"} onClick={() => setApplyStep("share")}>Compartilhar</button>
                {fullFlow && <button type="button" className={applyStep === "experiment" ? primary : control} aria-pressed={applyStep === "experiment"} onClick={() => setApplyStep("experiment")}>Experimento{completed.has("experimento") && " ✓"}</button>}
              </div>
              <div hidden={applyStep !== "explain"}><TalkExplanation ideas={kit.keyIdeas} completed={completed.has("explicacao")} onComplete={() => complete("explicacao")} /></div>
              <TalkTransfer topic={episode.title} ideas={kit.keyIdeas} practice={episode.reflection} view={applyStep} completed={completed.has("aplicacao")} onComplete={() => complete("aplicacao")} />
            </>}
            {fullFlow ? <div hidden={Boolean(kit && applyStep !== "experiment")}><FlowExperiment onComplete={() => complete("experimento")} /></div> : !kit && <>
            <h3 className="font-serif text-xl">Experimente em uma situação real</h3>
            <p>{episode.reflection}</p>
            </>}
            {connection && driverPracticeHref && <aside className="mt-4 space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3">
              <h3 className="flex items-center gap-2 font-serif text-lg"><BookOpen aria-hidden="true" className="size-5 shrink-0 text-primary" /> Pratique na Academia</h3>
              <p className="font-semibold text-primary">{connection.title} · Curadoria por tema</p>
              <p>{connection.why}</p>
              <p className="text-muted-foreground">A ficha do driver traz a fonte e os limites da prática. Você escolhe se quer começar o caso fictício.</p>
              <a href={driverPracticeHref(connection.driver)} className={control}>Ver driver e prática</a>
            </aside>}
          </section>
          {kit && talk && <section id={`${panel}-recognition`} hidden={activity !== "recognition"} className="space-y-4">
            <FlorescerRecognition episodeId={kit.talkId} title={episode.title} speaker={talk.speaker}
              steps={steps} completed={completed} onWatched={() => complete("video")} practicePrompt={episode.reflection} />
            <FlorescerBenefits />
          </section>}
          {kit && activity === "summary" && <p className="text-xs text-muted-foreground">{UI.synthNote}</p>}
        </div>
      </div>
    </div>
  );
}

function TalkCards({ cards, onComplete }: { cards: TalkLearningKit["flashcards"]; onComplete: () => void }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [schedules, setSchedules] = useState<Record<string, CardSchedule>>({});
  const [graded, setGraded] = useState(false);
  const card = cards[index];
  const interval = graded ? schedules[card.id]?.intervalDays : undefined;
  return <div className="space-y-3">
    <p>{UI.cardOf(index + 1, cards.length)}</p>
    <button type="button" className={control + " w-full flex-col items-start border-t-2 border-t-[#c9a227] bg-linear-to-br from-[#c9a227]/10 to-card p-5 text-left"} style={{ minHeight: 220 }} aria-label={revealed ? UI.flipBack : UI.flip} aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>
      <span className="text-xs font-semibold text-primary">{revealed ? "Resposta" : "Tente lembrar"}</span>
      <span className="font-serif text-xl leading-snug">{revealed ? card.back : card.front}</span>
      <span className="text-xs text-muted-foreground">{revealed ? UI.flipBack : UI.flip}</span>
    </button>
    {revealed && interval === undefined && <div className="flex flex-wrap gap-2">
      {([["Errei", 1], ["Difícil", 3], ["Bom", 4], ["Fácil", 5]] as const).map(([label, quality]) => <button key={label} type="button" className={control} onClick={() => {
        setSchedules((previous) => ({ ...previous, [card.id]: reviewCard(previous[card.id] ?? initialSchedule(), quality) }));
        setGraded(true);
        if (cards.every(({ id }) => id === card.id || schedules[id])) onComplete();
      }}>{label}</button>)}
    </div>}
    {interval !== undefined && <p role="status">{interval === 0 ? "Vale rever este cartão agora." : `Sugestão de revisão em ${interval} dia(s).`}</p>}
    <button type="button" className={control} onClick={() => { setIndex((index + 1) % cards.length); setRevealed(false); setGraded(false); }}>{UI.next}</button>
  </div>;
}

function TalkTransfer({ topic, ideas, practice, view, completed, onComplete }: { topic: string; ideas: string[]; practice: string; view: string; completed: boolean; onComplete: () => void }) {
  const [ideaIndex, setIdeaIndex] = useState(0);
  const [plan, setPlan] = useState("");
  return <><div hidden={view !== "plan"} className="space-y-3 rounded-xl border border-[#c9a227]/40 bg-card p-4">
    <h3 className="font-serif text-lg">Da palestra à sua rotina</h3>
    <label className="grid gap-2 font-semibold">Qual ideia quer aplicar?
      <select className="w-full min-w-0 rounded-lg border border-border bg-background p-2 font-normal" value={ideaIndex} onChange={(event) => setIdeaIndex(Number(event.target.value))}>
        {ideas.map((idea, index) => <option key={idea} value={index}>{idea}</option>)}
      </select>
    </label>
    <p className="border-l-2 border-[#c9a227] pl-3">{ideas[ideaIndex]}</p>
    <details className="rounded-lg border border-border p-3">
      <summary className="cursor-pointer font-semibold">Prepare uma aplicação no trabalho</summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        <li>Em qual situação da sua rotina essa ideia faria diferença?</li>
        <li>Qual ação pequena cabe ao seu papel?</li>
        <li>O que você observaria para decidir se vale repetir?</li>
      </ol>
      <p className="mt-3"><strong>Exemplo da Academia.</strong> {practice}</p>
      <label className="mt-3 grid gap-2">Minha proposta de aplicação
        <textarea className="min-h-20 rounded-lg border border-border bg-background p-2" value={plan} onChange={(event) => setPlan(event.target.value)} />
      </label>
      <button type="button" className={control + " mt-2"} disabled={completed || !plan.trim()} onClick={onComplete}>{completed ? "Proposta marcada no checklist" : "Concluir proposta de aplicação"}</button>
    </details>
  </div><div hidden={view !== "share"}><WorkIdeaComposer topic={topic} reflection={plan} /></div></>;
}

function TalkExplanation({ ideas, completed, onComplete }: { ideas: string[]; completed: boolean; onComplete: () => void }) {
  const [writing, setWriting] = useState("");
  const [checking, setChecking] = useState(false);
  const [checked, setChecked] = useState<boolean[]>([]);
  const { covered, total } = explanationCoverage(ideas.map((_, index) => Boolean(checked[index])));
  return <div className="space-y-3 border-b border-border pb-4">
    <h3 className="font-serif text-xl">Explique com suas palavras</h3>
    <label className="grid gap-2">{UI.explainPrompt}
      <textarea className="min-h-24 rounded-xl border border-border bg-card p-3" value={writing} onChange={(event) => setWriting(event.target.value)} />
    </label>
    <button type="button" className={control} disabled={!writing.trim()} onClick={() => setChecking(true)}>{UI.explainSubmit}</button>
    {checking && <fieldset className="grid gap-2">
      <legend>{UI.explainCheck}</legend>
      {ideas.map((idea, index) => <label key={idea} className="flex gap-2"><input type="checkbox" checked={Boolean(checked[index])} onChange={(event) => setChecked(ideas.map((_, i) => i === index ? event.target.checked : Boolean(checked[i])))} />{idea}</label>)}
      <p role="status">{covered} de {total} ideias marcadas por você.</p>
      <button type="button" className={control} disabled={completed || !writing.trim()} onClick={onComplete}>{completed ? "Autoexplicação marcada no checklist" : "Concluir autoexplicação"}</button>
    </fieldset>}
  </div>;
}
