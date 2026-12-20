import { StudioCinema, CinemaFeed } from "./StudioCinema";
import { StudioImport } from "./StudioImport";
import type { Excerpt } from "./studio-source";
import { useState } from "react";
import { LearningActivity } from "./CineLab";
import type { Activity } from "./cine-activities";
import {
  examples,
  sample,
  prepare,
  sourceLines,
  ready,
  showReviewed,
  useStudioDemo,
  withdrawStudio,
} from "./studio-demo";
import "./passport.css";

const normalizeQuery = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const field =
  "mt-1 block min-h-11 w-full rounded-xl border bg-background p-3 text-sm font-normal text-foreground focus-visible:ring-2";
const button =
  "min-h-11 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50 focus-visible:ring-2";
const guide = "Comentário do roteiro · Simulação do RH";
export function StudioFeed() {
  const active = useStudioDemo();
  if (!active) return null;
  return (
    <section
      aria-label="Atividade interna do RH"
      className="min-w-0 rounded-2xl border bg-card p-4 text-card-foreground"
    >
      <p className="mb-2 text-xs font-semibold uppercase tracking-wider">
        Academia · Roteiro do RH · Demonstração
      </p>
      <p className="mb-4 text-sm">
        {active.filmSlug ? "CineTED · Curadoria educativa" : "Fonte fictícia"} · Versão{" "}
        {active.version}. Prática opcional, sem registro de respostas ou pontuação.
      </p>
      {active.filmSlug ? (
        <CinemaFeed key={active.version} slug={active.filmSlug} lesson={active.lesson} />
      ) : (
        <LearningActivity key={active.version} lesson={active.lesson} guide={guide} studio />
      )}
    </section>
  );
}

export function DemoStudio() {
  const active = useStudioDemo();
  const [title, setTitle] = useState(sample.title);
  const [topic, setTopic] = useState(sample.topic);
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState("");
  const words = normalizeQuery(search).split(/\s+/);
  const matches = examples.filter((item) => {
    if (group && item.group !== group) return false;
    const index = normalizeQuery(
      [
        item.topic,
        item.title,
        item.lens,
        item.pillar,
        item.leadership,
        item.scenario,
        item.text,
      ].join(" "),
    );
    return words.every((word) => index.includes(word));
  });
  const selected = matches.find((item) => item.topic === topic) ?? matches[0];
  const [source, setSource] = useState<Excerpt[] | null>(null);
  const [text, setText] = useState(sample.text);
  const [draft, setDraft] = useState<Activity | null>(null);
  const [review, setReview] = useState<Activity | null>(null);
  const [published, setPublished] = useState<Activity | null>(null);
  const lines = sourceLines(text);
  const refs =
    source ??
    text
      .split(/\r?\n/)
      .map((line, i) => ({ ref: "Linha " + (i + 1), text: line.trim() }))
      .filter((row) => row.text);
  const valid = draft && ready(draft);
  const order = draft?.choiceSources ?? [2, 0, 1];
  const differences = draft
    ? draft.cards
        .flatMap(([, answer], i) => (answer.trim() !== lines?.[i] ? ["Cartão " + (i + 1)] : []))
        .concat(
          draft.choices.flatMap(([option], i) =>
            option.trim() !== lines?.[order[i]!] ? ["Alternativa " + (i + 1)] : [],
          ),
        )
    : [];
  const running = active && published === draft && draft !== null;
  function edit(value: Activity | null) {
    setDraft(value);
    setReview(null);
  }
  function pairs(kind: "cards" | "choices", labels: string[]) {
    if (!draft) return null;
    return draft[kind].map((pair, i) => (
      <details key={i} className="rounded-xl border p-3">
        <summary className="cursor-pointer py-2 font-semibold">
          {kind === "cards" ? "Cartão" : "Alternativa"} {i + 1}
        </summary>
        <p className="my-2 rounded-lg bg-muted p-2 text-xs">
          Fonte · {refs[kind === "cards" ? i : order[i]!]?.ref} ·{" "}
          {lines?.[kind === "cards" ? i : order[i]!]}
        </p>
        {pair.map((value, j) => (
          <label key={j} className="mt-2 block text-sm">
            {labels[j]} {i + 1}
            <textarea
              className={field}
              value={value}
              maxLength={320}
              rows={3}
              onChange={(e) => {
                const rows = [...draft[kind]];
                rows[i] = j === 0 ? [e.target.value, pair[1]] : [pair[0], e.target.value];
                edit({ ...draft, [kind]: rows });
              }}
            />
          </label>
        ))}
      </details>
    ));
  }
  return (
    <details className="min-w-0 rounded-3xl border bg-card text-card-foreground [overflow-wrap:anywhere]">
      <summary className="cursor-pointer rounded-3xl bg-gradient-to-br from-[#082f29] to-[#146054] p-5 font-serif text-xl text-white focus-visible:ring-2">
        Estúdio de Aprendizagem do RH
        <span className="mt-2 block font-sans text-sm text-amber-100">
          FlorêncIA · Do procedimento à prática · Demonstração
        </span>
      </summary>
      <div className="space-y-4 p-4 sm:p-6">
        <p className="text-sm">
          Use apenas texto fictício. Um modelo local organiza três etapas em cartões e um desafio de
          sequência. Sem IA generativa, envio externo ou gravação no banco.
        </p>
        <div className="rounded-xl bg-muted p-3 text-sm" aria-live="polite">
          {active ? (
            <>
              <strong>
                No feed · {active.lesson.title} · Versão {active.version}
              </strong>{" "}
              <button
                type="button"
                className="min-h-11 underline"
                onClick={() => {
                  withdrawStudio();
                  setReview(null);
                  setPublished(null);
                }}
              >
                Retirar atividade
              </button>
            </>
          ) : (
            "Nenhuma atividade interna no feed."
          )}
        </div>
        <StudioCinema
          onPublish={() => {
            setPublished(null);
            setReview(null);
          }}
        />
        <section className="space-y-3 rounded-2xl bg-gradient-to-br from-[#082f29] to-[#14584a] p-5 text-white">
          <p className="text-xs uppercase tracking-widest text-amber-200">
            Biblioteca de situações · Academia
          </p>
          <h3 className="font-serif text-2xl">Que conversa sua equipe precisa praticar?</h3>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <label className="min-w-0 text-sm">
              Buscar por situação, pilar do IVO ou competência
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ex. reunião, carga de trabalho"
                className="mt-1 block min-h-11 w-full rounded-xl bg-white px-3 text-[#082f29]"
              />
            </label>
            <label className="text-sm">
              Trilha
              <select
                className="mt-1 block min-h-11 w-full rounded-xl bg-white px-3 text-[#082f29]"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
              >
                <option value="">Todas as trilhas</option>
                <option value="Q1">Q1 · Psicossociais</option>
                <option value="PERMA+V">PERMA+V · Florescimento</option>
                <option value="Rotina">Rotina operacional</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span role="status">
              {matches.length
                ? matches.length + " de " + examples.length + " situações"
                : "Nenhuma situação encontrada. Tente outra palavra ou trilha."}
            </span>
            {(search || group) && (
              <button
                type="button"
                className="min-h-11 underline"
                onClick={() => {
                  setSearch("");
                  setGroup("");
                }}
              >
                Limpar filtros
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {matches.map((example) => (
              <button
                key={example.topic}
                type="button"
                aria-pressed={selected === example}
                onClick={() => setTopic(example.topic)}
                className="min-h-11 rounded-2xl border border-white/40 px-3 py-2 text-left text-sm aria-pressed:bg-amber-100 aria-pressed:text-[#083c33] focus-visible:ring-2"
              >
                {example.topic}
              </button>
            ))}
          </div>
          {selected && (
            <div aria-live="polite" className="space-y-2 rounded-xl bg-black/20 p-4">
              <p className="text-xs font-semibold text-amber-100">{selected.lens}</p>
              <h4 className="font-serif text-xl">{selected.title}</h4>
              <dl className="grid gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-amber-100">Prática de liderança</dt>
                  <dd>{selected.leadership}</dd>
                </div>
                <div>
                  <dt className="text-amber-100">Pilar relacionado do IVO</dt>
                  <dd>{selected.pillar}</dd>
                </div>
              </dl>
              <p className="text-sm">{selected.scenario}</p>
              <button
                type="button"
                className="min-h-11 rounded-full bg-amber-200 px-4 text-sm font-semibold text-[#082f29] focus-visible:ring-2"
                onClick={() => {
                  setSource(null);
                  setText(selected.text);
                  setTitle(selected.title);
                  edit(prepare(selected.title, selected.text));
                }}
              >
                Usar este exemplo
              </button>
              <p className="text-xs">
                Substitui o rascunho e exige nova revisão. A atividade no feed permanece intacta.
              </p>
            </div>
          )}
          <p className="text-xs leading-relaxed">
            A relação com o IVO é temática. A biblioteca não consulta nem altera pontuações. Os
            temas Q1 apoiam conversas educativas sobre fatores psicossociais. Não substituem a
            avaliação de riscos da NR-1 nem o PGR. As práticas de florescimento são voluntárias.
          </p>
        </section>
        <h3 className="font-serif text-xl">1. Confira a fonte ou escreva sua própria atividade</h3>
        <label className="block text-sm font-semibold">
          Título da atividade
          <input
            className={field}
            maxLength={72}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              edit(null);
            }}
          />
        </label>
        <StudioImport
          apply={(rows) => {
            setSource(rows);
            setText(rows.map((r) => r.text).join("\n"));
            edit(null);
          }}
        />
        {source && (
          <p className="text-xs">
            Referências preservadas · {source.map((r) => r.ref).join(" · ")}. Editar o texto passa a
            usar a numeração manual.
          </p>
        )}
        <label className="block text-sm font-semibold">
          Texto de origem · Uma etapa por linha
          <textarea
            rows={5}
            className={field}
            maxLength={670}
            value={text}
            onChange={(e) => {
              setSource(null);
              setText(e.target.value);
              edit(null);
            }}
          />
        </label>
        <p className="text-xs text-muted-foreground">
          Três linhas diferentes de 8 a 220 caracteres. Alterar a fonte ou o título descarta o
          rascunho e a revisão. A versão no feed permanece até atualização ou retirada.
        </p>
        {!draft && (
          <button
            type="button"
            className={button}
            disabled={!lines || !title.trim()}
            onClick={() => edit(prepare(title, text))}
          >
            Montar rascunho
          </button>
        )}
        {draft && (
          <>
            <div className="grid min-w-0 gap-4 md:grid-cols-2">
              <div className="min-w-0 space-y-2">
                <h3 className="font-serif text-xl">2. Revise cada trecho</h3>
                {pairs("cards", ["Pergunta", "Resposta"])}
                <label className="block text-sm font-semibold">
                  Situação do desafio
                  <textarea
                    className={field}
                    maxLength={320}
                    rows={3}
                    value={draft.scenario}
                    onChange={(e) => edit({ ...draft, scenario: e.target.value })}
                  />
                </label>
                {pairs("choices", ["Opção", "Explicação"])}
                {draft.transfer.map((v, i) => (
                  <label className="block text-sm" key={i}>
                    {i ? "Exemplo de aplicação" : "Pergunta para outra situação"}
                    <textarea
                      className={field}
                      rows={3}
                      value={v}
                      maxLength={320}
                      onChange={(e) =>
                        edit({
                          ...draft,
                          transfer: i
                            ? [draft.transfer[0], e.target.value]
                            : [e.target.value, draft.transfer[1]],
                        })
                      }
                    />
                  </label>
                ))}
              </div>
              <div className="min-w-0 space-y-3">
                <h3 className="font-serif text-xl">3. Teste como colaborador</h3>
                <div className="space-y-2 rounded-xl bg-muted p-3 text-sm" aria-live="polite">
                  <strong>Conferência automática · Texto e estrutura</strong>
                  <p>
                    {differences.length
                      ? "Diferem da fonte original: " +
                        differences.join(", ") +
                        ". Confira se o sentido foi preservado."
                      : "As três respostas e as três opções correspondem aos trechos selecionados."}
                  </p>
                  <p>
                    Revise o sentido das perguntas, das explicações e do caso novo. A comparação
                    textual não avalia a correção pedagógica.
                  </p>
                </div>
                {valid ? (
                  <LearningActivity
                    key={JSON.stringify(draft)}
                    lesson={draft}
                    guide={guide}
                    studio
                  />
                ) : (
                  <p role="alert">
                    Preencha todos os campos e use perguntas, respostas e alternativas distintas.
                  </p>
                )}
                <label className="flex gap-2 rounded-xl border p-3 text-sm">
                  <input
                    type="checkbox"
                    className="size-5 shrink-0"
                    checked={review === draft}
                    disabled={!valid || !!running}
                    onChange={(e) => setReview(e.target.checked ? draft : null)}
                  />
                  Conferi a sequência, as explicações e o exemplo. O material é fictício e adequado
                  à demonstração.
                </label>
                <button
                  className={button}
                  type="button"
                  disabled={!valid || review !== draft || !!running}
                  onClick={() => {
                    if (showReviewed(draft, review)) setPublished(draft);
                  }}
                >
                  {running
                    ? "Atividade em destaque"
                    : active
                      ? "Atualizar atividade na demo"
                      : "Exibir atividade na demo"}
                </button>
                <p className="text-xs text-muted-foreground">
                  A revisão é simulada. Qualquer edição exige nova conferência. Recarregar encerra a
                  demonstração.
                </p>
              </div>
            </div>
          </>
        )}
      </div>
    </details>
  );
}
