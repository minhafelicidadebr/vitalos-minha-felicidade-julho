import cover from "@/assets/academia/game-felicidade-comunidade.jpg";
import studyPhoto from "@/assets/academia/aprendizado-editorial.jpg";
import { gameCampaignDemo } from "@/mocks/game-campaign-demo";
import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FlaskConical,
  HandHeart,
  HeartHandshake,
  LibraryBig,
  ListChecks,
  Target,
  UsersRound,
} from "lucide-react";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import { gamePrinciples, gameScienceId } from "./game-science";

type Principle = (typeof gamePrinciples)[number];
const icons = {
  gentileza: HandHeart,
  escolha: HeartHandshake,
  cooperacao: UsersRound,
  destino: LibraryBig,
  progresso: Target,
};

const cases = {
  escolha: {
    prompt: "Você quer oferecer uma vaga cultural a um colega. Como faria o convite?",
    options: [
      [
        "privado",
        "Explico a proposta e deixo a pessoa decidir em privado.",
        "Assim a pessoa entende a oferta e decide sem exposição.",
      ],
      [
        "publico",
        "Uso uma lista pública de aceites para incentivar os colegas.",
        "Uma lista pública pode criar pressão. Um convite claro e privado preserva a escolha.",
      ],
    ],
  },
  destino: {
    prompt: "O painel da campanha de livros chegou à meta. O que você já pode comunicar?",
    options: [
      [
        "entrega",
        "Os livros já chegaram à biblioteca.",
        "Para comunicar a entrega, confirme o recebimento com a biblioteca.",
      ],
      [
        "meta",
        "A meta foi atingida. Agora a equipe vai confirmar a compra e a entrega.",
        "Isso. Você reconhece a contribuição da equipe e informa o próximo passo com clareza.",
      ],
    ],
  },
} as const;

function ApplyPrinciple({ kind }: { kind: keyof typeof cases }) {
  const id = useId();
  const [answer, setAnswer] = useState<string>();
  const exercise = cases[kind];
  return (
    <fieldset className="grid min-w-0 gap-2 rounded-xl border border-primary/30 bg-primary/5 p-3 sm:p-4">
      <legend className="px-1 text-sm font-semibold text-primary">Experimente uma decisão</legend>
      <p className="text-sm font-medium">{exercise.prompt}</p>
      {exercise.options.map(([value, label]) => (
        <label
          key={value}
          className="flex min-h-11 cursor-pointer items-start gap-2 rounded-lg border border-border bg-card p-3 text-sm has-[:checked]:border-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary"
        >
          <input
            type="radio"
            name={id}
            value={value}
            checked={answer === value}
            onChange={() => setAnswer(value)}
            className="mt-1 shrink-0 accent-primary"
          />
          <span>{label}</span>
        </label>
      ))}
      <p role="status" className="text-sm font-medium empty:hidden">
        {exercise.options.find(([value]) => value === answer)?.[2]}
      </p>
    </fieldset>
  );
}

function StudyDialog({ principle, label }: { principle: Principle; label?: string }) {
  const Icon = icons[principle.id];
  return (
    <InstructionalDialog
      label={
        label ?? (
          <>
            Ver estudo<span className="sr-only"> · {principle.title}</span>
          </>
        )
      }
      title={principle.title}
      eyebrow={principle.citation}
      icon={Icon}
    >
      <LearningPanel icon={FlaskConical} title="Como a pesquisa foi feita">
        <p>{principle.method}</p>
      </LearningPanel>
      <LearningPanel icon={BookOpen} title="O que os autores observaram">
        <p>{principle.finding}</p>
      </LearningPanel>
      <LearningPanel icon={ListChecks} title="Até onde o resultado se aplica">
        <p>{principle.limits}</p>
      </LearningPanel>
      <LearningPanel icon={Icon} title="Como a VitalOS aplica a ideia">
        <p>{principle.application}</p>
      </LearningPanel>
      {(principle.id === "escolha" || principle.id === "destino") && (
        <ApplyPrinciple kind={principle.id} />
      )}
      <ul className="grid gap-1" aria-label="Fontes do estudo">
        {principle.sources.map(({ label: sourceLabel, href }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ExternalLink aria-hidden className="size-4 shrink-0" />
              {sourceLabel}
            </a>
          </li>
        ))}
      </ul>
    </InstructionalDialog>
  );
}

export function InvitationScience() {
  return <StudyDialog principle={gamePrinciples[1]} label="Entenda a ciência da escolha" />;
}

const slides = [
  {
    id: "inicio",
    title: "Fazer o bem faz bem e a ciência comprova.",
    photo: cover,
    copy: "Pesquisas observam benefícios para quem ajuda em diferentes contextos. Veja como esses achados inspiram o Game da Felicidade.",
  },
  {
    id: "gentileza",
    title: "A gentileza pode favorecer quem ajuda",
    data: [
      ["27", "estudos"],
      ["4.045", "participantes"],
      ["0,28", "efeito médio padronizado (δ)"],
    ],
    principle: gamePrinciples[0],
  },
  {
    id: "generosidade",
    title: "A experiência de dar depende da tarefa",
    data: [
      ["712", "Compra real · felicidade momentânea maior"],
      ["1.950", "Recordação · diferença não detectada"],
      ["5.199", "Recordação · diferença pequena"],
    ],
    copy: "Três experimentos pré-registrados seguiram o estudo original de Dunn et al. (2008), com 46 estudantes.",
    principle: gamePrinciples[0],
  },
  {
    id: "escolha",
    title: "A escolha faz parte da ajuda",
    data: [["4", "estudos sobre motivação para ajudar"]],
    principle: gamePrinciples[1],
  },
  {
    id: "cooperacao",
    title: "Cooperar se pratica no cotidiano",
    photo: studyPhoto,
    data: [["111", "trabalhadores em uma empresa na Espanha"]],
    principle: gamePrinciples[2],
  },
  {
    id: "destino",
    title: "Quem recebe a contribuição?",
    data: [["2", "estudos sobre o destino da ajuda"]],
    principle: gamePrinciples[3],
  },
  {
    id: "progresso",
    title: "O progresso precisa ser legível",
    data: [["3", "condições na simulação, incluindo controle"]],
    principle: gamePrinciples[4],
  },
  {
    id: "metodo",
    title: "Da contribuição à entrega",
    copy: "FT reconhece participação elegível. Algumas campanhas contam participações. O bem-estar é avaliado em separado.",
  },
  { id: "fontes", title: "Fontes científicas" },
];

const studyStories: Record<string, { quote: string; why: string }> = {
  gentileza: {
    quote: "Em 27 estudos, praticar a gentileza favoreceu, em média, o bem-estar de quem ajudou.",
    why: "Um gesto pequeno pode fazer bem também a quem o oferece. Na revisão, o efeito médio foi modesto e variou entre os estudos.",
  },
  generosidade: {
    quote:
      "Em um experimento, comprar algo para outra pessoa trouxe mais felicidade naquele momento.",
    why: "A situação faz diferença. Nas tarefas de recordar uma compra, um estudo não detectou diferença e outro encontrou um efeito pequeno.",
  },
  escolha: {
    quote:
      "Quando ajudar foi uma escolha, a experiência tendeu a ser melhor para quem ajudou e para quem recebeu.",
    why: "A liberdade de dizer sim ou não faz parte de um bom convite. Cada pessoa pode contribuir no próprio ritmo.",
  },
  cooperacao: {
    quote: "Quem recebeu gestos gentis relatou praticar mais gentilezas com outras pessoas.",
    why: "Uma ação entre colegas pode inspirar outra. Esse resultado veio de um experimento em uma empresa, com 111 trabalhadores.",
  },
  destino: {
    quote:
      "Na comparação entre mensagens de doação, informar o destino da ajuda mudou a relação entre valor doado e bem-estar.",
    why: "Saber quem recebe uma contribuição dá sentido à ação. Confirmar a entrega permite contar o que aconteceu de verdade.",
  },
  progresso: {
    quote:
      "Na simulação, uma combinação de recursos de jogo fortaleceu a percepção de competência.",
    why: "Um feedback claro ajuda a interpretar o avanço. O estudo avaliou recursos em conjunto e deixou em aberto o efeito da barra isolada.",
  },
};

export function GameScience() {
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const openedHere = useRef(false);
  const [index, setIndex] = useState(0);
  const slide = slides[index];

  useEffect(() => {
    function sync() {
      const id = new URLSearchParams(location.search).get("metodo");
      if (id === null) {
        if (dialog.current?.open) dialog.current.close();
        return;
      }
      const position = slides.findIndex((entry) => entry.id === id);
      setIndex(Math.max(0, position));
      if (!dialog.current?.open) dialog.current?.showModal();
    }
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    if (dialog.current?.open) {
      title.current?.focus();
      dialog.current.scrollTop = 0;
    }
  }, [index]);

  function navigate(next: number) {
    if (!slides[next]) return;
    const url = new URL(location.href);
    url.searchParams.set("metodo", slides[next].id);
    history.replaceState(history.state, "", url);
    setIndex(next);
  }

  function open() {
    const url = new URL(location.href);
    url.searchParams.set("metodo", slides[0].id);
    openedHere.current = true;
    history.pushState(history.state, "", url);
    setIndex(0);
    dialog.current?.showModal();
    title.current?.focus();
  }

  function close() {
    setExpanded(false);
    if (openedHere.current && new URLSearchParams(location.search).has("metodo")) {
      history.back();
    } else {
      const url = new URL(location.href);
      url.searchParams.delete("metodo");
      history.replaceState(history.state, "", url);
    }
    openedHere.current = false;
    trigger.current?.focus({ preventScroll: true });
  }

  const control =
    "inline-flex min-h-11 items-center justify-center rounded-xl border border-primary/40 px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50";
  return (
    <section
      id={gameScienceId}
      className="grid min-w-0 scroll-mt-24 gap-3 rounded-2xl border border-amber-200/40 bg-amber-100/10 p-3 sm:flex sm:flex-wrap sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <BookOpen aria-hidden className="mt-1 size-5 shrink-0 text-amber-200" />
        <div>
          <h2 className="font-serif text-lg text-amber-50">A ciência de fazer o bem</h2>
          <p className="text-sm text-stone-200">Os estudos por trás do Game da Felicidade.</p>
        </div>
      </div>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        className={
          control +
          " justify-self-start border-amber-100 bg-amber-100 text-emerald-950 hover:bg-amber-50"
        }
        onClick={open}
      >
        Conhecer o método <ArrowRight aria-hidden className="ml-2 size-4 shrink-0" />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="game-science-slide-title"
        onClose={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        onKeyDown={(event) => {
          if (
            event.defaultPrevented ||
            event.altKey ||
            event.ctrlKey ||
            event.shiftKey ||
            (event.target instanceof Element &&
              event.target.closest("input, select, textarea, dialog dialog"))
          )
            return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            navigate(index + (event.key === "ArrowLeft" ? -1 : 1));
          }
        }}
        className={`fixed inset-0 m-auto max-h-[100dvh] w-full overflow-y-auto overscroll-contain border border-emerald-900/15 bg-[#f4f9f3] text-[#18392b] shadow-2xl backdrop:bg-black/65 ${expanded ? "h-[100dvh] max-w-none rounded-none border-0" : "max-w-5xl rounded-2xl"}`}
      >
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-emerald-900/15 bg-[#eaf4eb] px-4 py-2">
          <p className="text-sm font-semibold text-emerald-900">VitalOS · Game da Felicidade</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={control}
              aria-pressed={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Reduzir apresentação" : "Expandir para tela cheia"}
            </button>
            <button type="button" className={control} onClick={() => dialog.current?.close()}>
              Fechar apresentação
            </button>
          </div>
        </header>
        <div className="mx-auto min-h-[55dvh] max-w-6xl space-y-5 p-4 sm:p-8" key={slide.id}>
          <h2
            id="game-science-slide-title"
            ref={title}
            tabIndex={-1}
            className="font-serif text-3xl leading-tight sm:text-5xl"
          >
            {slide.title}
          </h2>
          {slide.photo && (
            <img
              src={slide.photo}
              alt={
                slide.id === "inicio"
                  ? "Quatro voluntários de idades diferentes sorriem enquanto separam livros para doação."
                  : ""
              }
              className={
                slide.id === "inicio"
                  ? "aspect-[2/1] w-full rounded-2xl object-cover"
                  : "aspect-[2.5/1] w-full rounded-2xl object-cover"
              }
            />
          )}
          {slide.copy && <p className="max-w-2xl text-base leading-relaxed">{slide.copy}</p>}
          {slide.principle && (
            <figure className="rounded-2xl border-l-4 border-emerald-700 bg-[#e0f0e4] p-5 sm:p-7">
              <p className="mb-2 text-sm font-semibold text-emerald-900">Você sabia?</p>
              <blockquote className="font-serif text-xl leading-snug sm:text-3xl">
                “{studyStories[slide.id].quote}”
              </blockquote>
              <figcaption className="mt-3 text-sm text-emerald-900">
                Síntese editorial do achado
              </figcaption>
            </figure>
          )}
          {slide.data && (
            <dl className="grid gap-3 sm:grid-cols-3">
              {slide.data.map(([value, label]) => (
                <div key={label} className="rounded-xl border border-emerald-900/15 bg-white p-4">
                  <dt className="text-sm">{label}</dt>
                  <dd className="font-serif text-4xl text-emerald-800">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          {slide.principle && (
            <div className="space-y-2">
              <p className="text-sm text-emerald-900">
                {slide.id === "generosidade"
                  ? "Dunn et al. (2008) · Aknin et al. (2020)"
                  : slide.principle.citation}
              </p>
              <div className="rounded-xl border border-emerald-900/15 bg-white p-4">
                <h3 className="font-semibold">Por que isso importa?</h3>
                <p className="mt-1">{studyStories[slide.id].why}</p>
              </div>
              <StudyDialog principle={slide.principle} label="Como foi o estudo?" />
              <details className="rounded-xl border border-emerald-900/15 bg-white px-4">
                <summary className="min-h-11 cursor-pointer py-3 font-semibold">
                  Como isso se encaixa no método VitalOS?
                </summary>
                <p className="pb-4">{slide.principle.application}</p>
              </details>
            </div>
          )}
          {slide.id === "progresso" && (
            <figure className="space-y-2 rounded-xl border border-emerald-900/15 bg-white p-4">
              <figcaption className="font-semibold">Oficina de música · Demonstração</figcaption>
              <progress
                aria-label="Avanço demonstrativo para a oficina"
                className="h-3 w-full accent-primary"
                value={gameCampaignDemo.current}
                max={gameCampaignDemo.target}
              />
              <p>
                {gameCampaignDemo.current} de {gameCampaignDemo.target} FT coletivos · faltam{" "}
                {gameCampaignDemo.target - gameCampaignDemo.current} FT.
              </p>
            </figure>
          )}
          {slide.id === "metodo" && (
            <ol className="grid gap-3 sm:grid-cols-4">
              {[
                "Escolher uma prática",
                "Contribuir seguindo a regra",
                "Acompanhar a meta e a oferta",
                "Confirmar a entrega",
              ].map((step) => (
                <li key={step} className="rounded-xl border border-emerald-900/15 bg-white p-4">
                  {step}
                </li>
              ))}
            </ol>
          )}
          {slide.id === "fontes" && (
            <ul className="grid gap-2">
              {gamePrinciples
                .flatMap((item): readonly { label: string; href: string }[] => item.sources)
                .map((source) => (
                  <li key={source.href}>
                    <a
                      className="inline-flex min-h-11 items-center text-emerald-800 underline"
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
            </ul>
          )}
        </div>
        <footer className="sticky bottom-0 flex flex-wrap items-center gap-2 border-t border-emerald-900/15 bg-[#eaf4eb] p-3">
          <button
            type="button"
            className={control}
            disabled={!index}
            onClick={() => navigate(index - 1)}
          >
            Anterior
          </button>
          <label className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm">
            <span>
              Slide {index + 1} de {slides.length}
            </span>
            <select
              aria-label="Índice da apresentação"
              className="min-h-11 w-full max-w-sm rounded-lg border border-emerald-900/20 bg-white px-2"
              value={index}
              onChange={(event) => navigate(Number(event.target.value))}
            >
              {slides.map((entry, position) => (
                <option key={entry.id} value={position}>
                  {entry.title}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={control + " bg-emerald-800 text-white"}
            onClick={() =>
              index === slides.length - 1 ? dialog.current?.close() : navigate(index + 1)
            }
          >
            {index === 0 ? "Começar" : index === slides.length - 1 ? "Voltar à Lojinha" : "Próximo"}
          </button>
        </footer>
      </dialog>
    </section>
  );
}
