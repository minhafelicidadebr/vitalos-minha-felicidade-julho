import { CheckCircle2, ExternalLink, Play, RotateCcw } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { surfaceEligibility } from "@/engine/bemestar-tv/eligibility";
import { ask, buildCorpus, type Answer } from "@/engine/bemestar-tv/retrieval";
import type { Episode, Practice, Profile } from "@/engine/bemestar-tv/types";
import { embedUrl, watchUrl } from "@/engine/bemestar-tv/urls";
import {
  CAPTION_LABEL,
  PROFILE_LABEL,
  primaryBtn,
  secondaryBtn,
  TypographicCover,
} from "./TvParts";
import {
  markPracticed,
  markWatched,
  scheduleReview,
  toggleMastered,
  type TvProgress,
} from "./tv-state";

type Mode = "authorized" | "preview" | "fallback";

function playerMode(ep: Episode, now: Date, preview: boolean): Mode {
  if (surfaceEligibility(ep, "player", now, { preview }).ok) return "authorized";
  // Prévia editorial: o player só carrega para a equipe validar legenda e idioma; não vira selo no catálogo.
  if (preview && ep.rights.embed.status === "pending_review" && ep.editorial.status !== "withdrawn")
    return "preview";
  return "fallback";
}

export function EpisodePlayer({ ep, now, preview }: { ep: Episode; now: Date; preview: boolean }) {
  const mode = playerMode(ep, now, preview);
  const [loaded, setLoaded] = useState(false);
  const src = embedUrl(ep.providerId, "pt-br");
  const watch = watchUrl(ep.providerId);
  return (
    <div className="space-y-3">
      {mode !== "fallback" && src ? (
        loaded ? (
          <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
            <iframe
              title={`Player oficial do TED: ${ep.titlePt}`}
              src={src}
              className="size-full"
              loading="lazy"
              allow="fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : (
          <div className="relative">
            <TypographicCover ep={ep} />
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className={`${primaryBtn} mt-3 w-full`}
            >
              <Play aria-hidden="true" className="size-4" /> Carregar o player oficial
            </button>
          </div>
        )
      ) : (
        <div role="note" className="space-y-3">
          <TypographicCover ep={ep} />
          <p className="rounded-xl border border-border bg-muted/30 p-3 text-sm">
            O player deste episódio ainda não foi liberado nesta biblioteca. A ficha e as atividades
            abaixo continuam disponíveis, e o vídeo abre na fonte oficial.
          </p>
        </div>
      )}
      {mode === "preview" && (
        <p
          role="status"
          className="rounded-xl border border-amber-500/50 bg-amber-500/5 p-3 text-xs"
        >
          Prévia editorial: o embed ainda não tem direito revisado. Este carregamento serve para
          conferir a legenda em português e o idioma; o resultado ainda não vira selo no catálogo.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {CAPTION_LABEL[ep.captions]}.
        {ep.captions !== "pt_br_confirmed" &&
          " Se o vídeo estiver em inglês, ative a legenda em português no menu do player."}
      </p>
      <div className="flex flex-wrap items-center gap-x-4 text-xs text-muted-foreground">
        <span>
          Recurso externo: “{ep.titleOriginal}” ({ep.speaker}, {ep.year}), disponibilizado pelo TED.
          Direitos e condições de uso pertencem ao titular.
        </span>
        {watch && (
          <a
            href={watch}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1 font-medium text-primary underline"
          >
            Abrir no TED <ExternalLink aria-hidden="true" className="size-3.5" />
          </a>
        )}
        {ep.rights.transcript.status === "authorized"
          ? null
          : watch && (
              <a
                href={`${watch}/transcript`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1 text-primary underline"
              >
                Ler transcrição no TED <ExternalLink aria-hidden="true" className="size-3.5" />
              </a>
            )}
      </div>
    </div>
  );
}

const TABS = [
  ["sintese", "Síntese"],
  ["pratica", "Prática"],
  ["quiz", "Quiz"],
  ["cards", "Cartões"],
  ["matriz", "Matriz"],
  ["perguntar", "Perguntar"],
] as const;
type TabId = (typeof TABS)[number][0];

export function EpisodePanel({
  ep,
  profile,
  progress,
  onProgress,
  now,
}: {
  ep: Episode;
  profile: Profile | null;
  progress: TvProgress;
  onProgress: (p: TvProgress) => void;
  now: Date;
}) {
  const [tab, setTab] = useState<TabId>("sintese");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const f = ep.ficha;
  if (!f)
    return (
      <p className="text-sm text-muted-foreground">A ficha deste episódio ainda não foi escrita.</p>
    );
  const move = (i: number) => {
    const next = TABS[(i + TABS.length) % TABS.length]![0];
    setTab(next);
    refs.current[next]?.focus();
  };
  return (
    <div className="min-w-0 space-y-3">
      <div
        role="tablist"
        aria-label="Estudo do episódio"
        className="flex flex-wrap gap-1 rounded-xl border border-border bg-muted/30 p-1"
      >
        {TABS.map(([id, label], i) => (
          <button
            key={id}
            ref={(el) => {
              refs.current[id] = el;
            }}
            role="tab"
            id={`tv-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`tv-panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            type="button"
            onClick={() => setTab(id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                move(i + 1);
              }
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                move(i - 1);
              }
            }}
            className={`min-h-11 flex-1 rounded-lg px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`tv-panel-${tab}`}
        aria-labelledby={`tv-tab-${tab}`}
        className="space-y-3"
      >
        {tab === "sintese" && <Synthesis ep={ep} />}
        {tab === "pratica" && (
          <PracticeTab
            ep={ep}
            profile={profile}
            progress={progress}
            onProgress={onProgress}
            now={now}
          />
        )}
        {tab === "quiz" && <QuizTab ep={ep} />}
        {tab === "cards" && <CardsTab ep={ep} progress={progress} onProgress={onProgress} />}
        {tab === "matriz" && <MatrixTab ep={ep} />}
        {tab === "perguntar" && <AskTab ep={ep} now={now} />}
      </div>
      <button
        type="button"
        onClick={() => onProgress(markWatched(progress, ep.id))}
        disabled={progress.watched.includes(ep.id)}
        className={secondaryBtn}
      >
        <CheckCircle2 aria-hidden="true" className="size-4" />{" "}
        {progress.watched.includes(ep.id) ? "Marcado como assistido" : "Marcar como assistido"}
      </button>
    </div>
  );
}

function Block({
  label,
  tone,
  children,
}: {
  label: string;
  tone: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`rounded-xl border p-3 text-sm ${tone}`}>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </h3>
      <div className="mt-1 space-y-1.5">{children}</div>
    </section>
  );
}

function Synthesis({ ep }: { ep: Episode }) {
  const f = ep.ficha!;
  return (
    <>
      <Block label="Antes de assistir" tone="border-primary/30 bg-primary/5">
        <p>{f.preQuestion}</p>
      </Block>
      <Block label="O que a palestra apresenta" tone="border-border bg-card">
        <p>{f.presents.text}</p>
        <p className="text-xs text-muted-foreground">
          Atribuído a {f.presents.speakerAttribution}. Resumo editorial da VitalOS, ainda a conferir
          contra a palestra.
        </p>
      </Block>
      <Block label="O que a pesquisa sustenta" tone="border-border bg-card">
        {f.research.length === 0 ? (
          <p>
            Nenhum estudo de pesquisa está registrado nesta ficha. A tese é a do palestrante: pode
            inspirar a discussão, mas não é evidência de efeito.
          </p>
        ) : (
          f.research.map((r) => (
            <div key={r.id} className="space-y-1">
              <p>{r.text}</p>
              <p className="text-xs text-muted-foreground">
                {r.source.citation} ·{" "}
                {r.grade === "associacao"
                  ? "associação observada"
                  : r.grade === "qualitativo"
                    ? "estudo qualitativo"
                    : r.grade}
              </p>
              <p className="text-xs">
                <strong>Limite:</strong> {r.source.limits}
              </p>
              <a
                className="text-xs text-primary underline"
                href={r.source.url}
                target="_blank"
                rel="noreferrer"
              >
                Consultar a fonte
              </a>
              <p className="text-xs text-muted-foreground">
                Pesquisa relacionada ao exercício; não testa a palestra.
              </p>
            </div>
          ))
        )}
      </Block>
      <Block label="Como experimentar na VitalOS" tone="border-border bg-card">
        <p>{Object.values(f.experiment).length} prática(s) por perfil na aba Prática.</p>
        <p className="text-xs text-muted-foreground">{f.didacticAdaptation}</p>
      </Block>
      <Block label="Pergunta para levar ao trabalho" tone="border-amber-500/30 bg-amber-500/5">
        <p>{f.reflection}</p>
        <p className="text-xs text-muted-foreground">
          A reflexão é sua; esta biblioteca não a registra.
        </p>
      </Block>
    </>
  );
}

function PracticeTab({
  ep,
  profile,
  progress,
  onProgress,
  now,
}: {
  ep: Episode;
  profile: Profile | null;
  progress: TvProgress;
  onProgress: (p: TvProgress) => void;
  now: Date;
}) {
  const f = ep.ficha!;
  const available = Object.keys(f.experiment) as Profile[];
  const [who, setWho] = useState<Profile>(
    profile && available.includes(profile) ? profile : available[0]!,
  );
  const p: Practice = f.experiment[who]!;
  const [picked, setPicked] = useState<number | null>(null);
  const [reveal, setReveal] = useState(false);
  const key = `${ep.id}:${who}`;
  const due = progress.reviews[key]?.dueAt;
  const claim = f.research[0];
  return (
    <div className="space-y-3">
      <label className="block text-sm">
        <span className="font-medium">Praticar como</span>
        <select
          value={who}
          onChange={(e) => {
            setWho(e.target.value as Profile);
            setPicked(null);
            setReveal(false);
          }}
          className="mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3"
        >
          {available.map((a) => (
            <option key={a} value={a}>
              {PROFILE_LABEL[a]}
            </option>
          ))}
        </select>
      </label>
      <Block label="Cenário · exercício fictício" tone="border-primary/30 bg-primary/5">
        <p className="font-medium">{p.competency}</p>
        <p>{p.scenario}</p>
      </Block>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Como você responde?</legend>
        {p.choices.map((c, i) => (
          <label
            key={c.text}
            className={`flex min-h-11 cursor-pointer items-start gap-2 rounded-xl border p-3 text-sm ${picked === i ? "border-primary bg-primary/5" : "border-border"}`}
          >
            <input
              type="radio"
              name={`choice-${key}`}
              checked={picked === i}
              onChange={() => setPicked(i)}
              className="mt-1"
            />
            <span>{c.text}</span>
          </label>
        ))}
      </fieldset>
      {picked !== null && (
        <div
          role="status"
          className="space-y-1 rounded-xl border border-border bg-card p-3 text-sm"
        >
          <p className="font-semibold">
            {p.choices[picked]!.fits ? "Escolha adequada ao caso" : "Esta resposta deixa lacunas"}
          </p>
          <p>{p.choices[picked]!.feedback}</p>
          <p className="text-xs text-muted-foreground">
            Fonte:{" "}
            {claim
              ? `${claim.source.citation}. Limite: ${claim.source.limits}`
              : `exercício da VitalOS inspirado em ${ep.speaker}; adaptação didática, não testada pelo palestrante.`}
          </p>
          {who === "sst" && (
            <p className="text-xs text-muted-foreground">
              Exercício educativo: não substitui a avaliação de riscos nem o PGR.
            </p>
          )}
        </div>
      )}
      {picked !== null && (
        <section className="space-y-2 rounded-xl border border-border p-3 text-sm">
          <h3 className="font-semibold">Recupere de memória</h3>
          <p>{p.recall.question}</p>
          <button
            type="button"
            aria-expanded={reveal}
            onClick={() => setReveal((v) => !v)}
            className={secondaryBtn}
          >
            {reveal ? "Ocultar resposta" : "Revelar resposta"}
          </button>
          {reveal && (
            <p role="status" className="rounded-lg bg-primary/5 p-2">
              {p.recall.answer}
            </p>
          )}
          {reveal && (
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">
                Como foi lembrar? Isto agenda a revisão.
              </legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {(
                  [
                    ["Ainda não lembrei", 1],
                    ["Lembrei com esforço", 3],
                    ["Lembrei com clareza", 5],
                  ] as const
                ).map(([label, q]) => (
                  <button
                    key={q}
                    type="button"
                    className={secondaryBtn}
                    onClick={() =>
                      onProgress(
                        scheduleReview(
                          markPracticed(progress, ep.id, who, now),
                          ep.id,
                          who,
                          q,
                          now,
                        ),
                      )
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
        </section>
      )}
      {due && (
        <section
          className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm"
          aria-label="Cartão de revisão"
        >
          <p className="flex items-center gap-2 font-semibold">
            <RotateCcw aria-hidden="true" className="size-4" /> Próxima revisão em{" "}
            <time dateTime={due}>{new Date(due).toLocaleDateString("pt-BR")}</time>
          </p>
          <p className="text-muted-foreground">
            Outro contexto, mesma competência: {p.review.question}
          </p>
          <details>
            <summary className="min-h-11 cursor-pointer py-2">Ver a resposta sugerida</summary>
            <p>{p.review.answer}</p>
          </details>
        </section>
      )}
      <p className="text-xs text-muted-foreground">
        O que observar depois: {p.observe} Prática concluída:{" "}
        {progress.practiced.some((x) => x.episodeId === ep.id && x.profile === who)
          ? "sim"
          : "ainda não"}
        . Seu progresso fica só neste navegador.
      </p>
    </div>
  );
}

function QuizTab({ ep }: { ep: Episode }) {
  const f = ep.ficha!;
  const [answers, setAnswers] = useState<Record<number, number>>({});
  return (
    <div className="space-y-3">
      {f.quiz.map((q, qi) => (
        <fieldset key={q.question} className="space-y-2 rounded-xl border border-border p-3">
          <legend className="px-1 text-sm font-medium">{q.question}</legend>
          {q.options.map((o, oi) => (
            <label
              key={o.text}
              className="flex min-h-11 cursor-pointer items-start gap-2 rounded-lg border border-border p-2 text-sm"
            >
              <input
                type="radio"
                name={`quiz-${qi}`}
                checked={answers[qi] === oi}
                onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                className="mt-1"
              />
              <span>{o.text}</span>
            </label>
          ))}
          {answers[qi] !== undefined && (
            <p role="status" className="text-sm">
              <strong>
                {q.options[answers[qi]!]!.correct ? "Resposta adequada. " : "Resposta com lacuna. "}
              </strong>
              {q.options[answers[qi]!]!.why}{" "}
              <span className="text-xs text-muted-foreground">
                Fonte: ficha editorial desta palestra.
              </span>
            </p>
          )}
        </fieldset>
      ))}
    </div>
  );
}

function CardsTab({
  ep,
  progress,
  onProgress,
}: {
  ep: Episode;
  progress: TvProgress;
  onProgress: (p: TvProgress) => void;
}) {
  const f = ep.ficha!;
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = f.cards[i]!;
  const id = `${ep.id}:card:${i}`;
  const mastered = progress.mastered.filter((m) => m.startsWith(`${ep.id}:card:`)).length;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Cartão {i + 1} de {f.cards.length} · {mastered} dominado(s)
      </p>
      <button
        type="button"
        aria-pressed={flipped}
        onClick={() => setFlipped((v) => !v)}
        className="flex min-h-40 w-full items-center justify-center rounded-2xl border border-border bg-card p-5 text-center font-serif text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span>
          <span className="sr-only">{flipped ? "Verso: " : "Frente: "}</span>
          {flipped ? card.back : card.front}
          <span className="mt-3 block font-sans text-xs text-muted-foreground">
            {flipped ? "Toque para ver a frente" : "Toque para virar"}
          </span>
        </span>
      </button>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={secondaryBtn}
          onClick={() => {
            setI((i + 1) % f.cards.length);
            setFlipped(false);
          }}
        >
          Próximo cartão
        </button>
        <button
          type="button"
          className={primaryBtn}
          aria-pressed={progress.mastered.includes(id)}
          onClick={() => onProgress(toggleMastered(progress, id))}
        >
          {progress.mastered.includes(id) ? "Dominado ✓" : "Sei isso"}
        </button>
      </div>
    </div>
  );
}

function MatrixTab({ ep }: { ep: Episode }) {
  const f = ep.ficha!;
  return (
    <div className="space-y-3 text-sm">
      <Block label="Lentes e dimensões" tone="border-border bg-card">
        <p>
          <strong>Lente:</strong> {ep.tags.lenses.join(", ")}
        </p>
        <p>
          <strong>Dimensões:</strong> {ep.tags.dimensions.join(", ")}
        </p>
        <p>
          <strong>Competências:</strong> {ep.tags.competencies.join(", ")}
        </p>
      </Block>
      <Block label="Aplicação por perfil" tone="border-border bg-card">
        <ul className="space-y-1">
          {(Object.entries(f.experiment) as [Profile, Practice][]).map(([k, p]) => (
            <li key={k}>
              <strong>{PROFILE_LABEL[k]}:</strong> {p.competency}
            </li>
          ))}
        </ul>
      </Block>
      <details className="rounded-xl border border-border p-3">
        <summary className="min-h-11 cursor-pointer py-2 font-medium">
          Vínculos complementares (aproximação editorial)
        </summary>
        <ul className="space-y-1 text-muted-foreground">
          <li>PERMA+V: {ep.mapping.perma}</li>
          <li>FIB: {ep.mapping.fib}</li>
          <li>ODS: {ep.mapping.ods}</li>
        </ul>
        <p className="mt-2 text-xs">
          Por quê: classificação temática do PDF de curadoria. Ela orienta a navegação, não é
          correspondência com um item de instrumento. Associar a FIB-T, COPSOQ, PERMA ou VIA exige
          conferir a versão e o manifesto do instrumento.
        </p>
      </details>
    </div>
  );
}

function AskTab({ ep, now }: { ep: Episode; now: Date }) {
  const [q, setQ] = useState("");
  const [a, setA] = useState<Answer | null>(null);
  const corpus = useMemo(() => buildCorpus([ep], now, { preview: true }), [ep, now]);
  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setA(ask(q, corpus, [ep], { now, orgId: null, episodeId: ep.id, preview: true }));
      }}
    >
      <label className="block text-sm">
        <span className="font-medium">Pergunte sobre este episódio</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          maxLength={240}
          className="mt-1 block min-h-11 w-full rounded-xl border border-border bg-background px-3"
          placeholder="Ex.: o que a palestra apresenta sobre escuta?"
        />
      </label>
      <p className="text-xs text-muted-foreground">
        As respostas só usam as fichas da biblioteca, cada trecho com a sua fonte. Não escreva dados
        pessoais nem respostas de pesquisa.
      </p>
      <button type="submit" className={primaryBtn} disabled={q.trim().length < 3}>
        Perguntar
      </button>
      {a &&
        (a.supported ? (
          <div role="status" className="space-y-2">
            {a.items.map((it) => (
              <section key={it.passage.id} className="rounded-xl border border-border p-3 text-sm">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {it.label}
                </h3>
                <p className="mt-1">{it.text}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Fonte: {it.passage.citation.author}
                  {it.passage.citation.year ? `, ${it.passage.citation.year}` : ""} ·{" "}
                  {it.passage.citation.title}
                </p>
              </section>
            ))}
            <p className="text-xs text-muted-foreground">{a.note}</p>
          </div>
        ) : (
          <p role="status" className="rounded-xl border border-border p-3 text-sm">
            {a.message}
          </p>
        ))}
    </form>
  );
}
