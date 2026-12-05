import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowDown, BookOpen, Gift, HeartHandshake, Info, X } from "lucide-react";
import { defineOffer, type OfferCategory } from "@/engine/vitrine/vitrine-offer-engine";
import hero from "@/assets/vitrine-hero.jpg";
import { familyCampaignDemo } from "./family-campaign-demo";
import { STAGE_LABEL, checkRewardConfig, type LojinhaSearch, type RadarStage } from "@/engine/game/game-radar";
import { DestaquesCarrossel } from "@/app/game/DestaquesCarrossel";
import {
  categories,
  destinations,
  images,
  missionTitles,
  offers,
  type Destination,
  type Offer,
} from "./lojinha-offers";

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/45 px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const field =
  "min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-primary";

function VitrineDialog({
  title,
  label,
  children,
}: {
  title: string;
  label: ReactNode;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={button}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          heading.current?.focus();
        }}
      >
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        onClose={() => trigger.current?.focus()}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/75"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-card p-4 sm:p-5">
          <h2 ref={heading} tabIndex={-1} className="break-words font-serif text-2xl">
            {title}
          </h2>
          <button
            type="button"
            aria-label="Fechar janela"
            className={button + " size-11 shrink-0 p-0"}
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <div className="space-y-4 p-4 sm:p-5">{children}</div>
      </dialog>
    </>
  );
}

function ScienceActivity() {
  const [answer, setAnswer] = useState<"escolha" | "pressao" | null>(null);
  return (
    <VitrineDialog
      title="Entenda a ciência da escolha"
      label={
        <>
          <BookOpen aria-hidden className="size-4" /> Entenda a ciência
        </>
      }
    >
      <p>
        Receber um convite com liberdade de escolha é diferente de sentir que precisa contribuir
        para ser bem visto.
      </p>
      <fieldset className="space-y-2">
        <legend className="mb-2 font-semibold">
          Qual convite preserva a autonomia de um colega?
        </legend>
        <label className="flex min-h-11 items-center gap-3 rounded-xl border border-border p-3">
          <input
            type="radio"
            name="vitrine-science-choice"
            checked={answer === "escolha"}
            onChange={() => setAnswer("escolha")}
          />{" "}
          Explicar a proposta e deixar a decisão em privado.
        </label>
        <label className="flex min-h-11 items-center gap-3 rounded-xl border border-border p-3">
          <input
            type="radio"
            name="vitrine-science-choice"
            checked={answer === "pressao"}
            onChange={() => setAnswer("pressao")}
          />{" "}
          Divulgar quem aceitou para estimular os demais.
        </label>
      </fieldset>
      <p role="status">
        {answer === "escolha"
          ? "Boa escolha. A pessoa pode aceitar ou recusar sem exposição."
          : answer === "pressao"
            ? "Uma lista pública pode criar pressão. Experimente preservar a decisão privada."
            : ""}
      </p>
      <details className="rounded-xl border border-border p-3">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">
          Como o estudo investigou isso?
        </summary>
        <dl className="space-y-3 [&_dt]:font-semibold">
          <div>
            <dt>Método</dt>
            <dd>
              Weinstein e Ryan (2010) reuniram quatro estudos, incluindo diários de participação e
              experimentos sobre motivação para ajudar.
            </dd>
          </div>
          <div>
            <dt>Achado</dt>
            <dd>
              Nos contextos estudados, a motivação autônoma para ajudar esteve ligada a resultados
              mais favoráveis para quem ajudava e para quem recebia ajuda.
            </dd>
          </div>
          <div>
            <dt>Limite e aplicação</dt>
            <dd>
              Os estudos não avaliaram esta Vitrine, o curso ou a pontuação em FT. O convite
              voluntário e privado é uma decisão de design inspirada nessa pesquisa.
            </dd>
          </div>
        </dl>
        <a
          className="mt-3 inline-flex min-h-11 items-center text-primary underline"
          href="https://pubmed.ncbi.nlm.nih.gov/20085397/"
          target="_blank"
          rel="noreferrer"
        >
          Consultar Weinstein e Ryan (2010)
        </a>
      </details>
    </VitrineDialog>
  );
}

function OfferCard({ offer, draft = false }: { offer: Offer; draft?: boolean }) {
  const [interest, setInterest] = useState(false);
  return (
    <article className="grid min-w-0 grid-rows-[auto_1fr] overflow-hidden rounded-2xl border border-border bg-card">
      <img
        src={offer.image}
        alt=""
        loading="lazy"
        width="640"
        height="360"
        className="aspect-video w-full object-cover"
      />
      <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-5">
        <p className="text-sm font-semibold text-primary">
          {offer.destination} · {categories[offer.category]}
        </p>
        <h3 className="break-words font-serif text-xl">{offer.title}</h3>
        <p className="break-words text-sm text-muted-foreground">{offer.description}</p>
        <p className="break-words text-sm">
          {offer.audience} · {offer.period}
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <VitrineDialog title={offer.title} label="Ver condições">
            <p className="text-sm font-semibold text-primary">
              {draft ? "Rascunho de demonstração" : "Oferta de demonstração"}
            </p>
            <dl className="space-y-3 break-words [&_dt]:font-semibold">
              <div>
                <dt>Público</dt>
                <dd>{offer.audience}</dd>
              </div>
              <div>
                <dt>Quando</dt>
                <dd>{offer.period}</dd>
              </div>
              <div>
                <dt>Quem financia</dt>
                <dd>{offer.sponsor}</dd>
              </div>
              <div>
                <dt>Como será entregue</dt>
                <dd>{offer.delivery}</dd>
              </div>
              {offer.pledge && (
                <div>
                  <dt>Contrapartida coletiva</dt>
                  <dd>{offer.pledge}</dd>
                </div>
              )}
            </dl>
            {!draft && offer.id !== "familias" && (
              <button
                type="button"
                className={button}
                onClick={() => setInterest((saved) => !saved)}
              >
                {interest ? "Retirar interesse simulado" : "Simular interesse"}
              </button>
            )}
            <p role="status">
              {interest
                ? "Interesse confirmado nesta visita. Nenhum convite ou benefício foi emitido."
                : ""}
            </p>
          </VitrineDialog>
          {offer.id === "convite" && <ScienceActivity />}
        </div>
      </div>
    </article>
  );
}

function OfferDraft({ onReview }: { onReview: (offer: Offer) => void }) {
  const [template, setTemplate] = useState(0);
  const [upload, setUpload] = useState("");
  const [error, setError] = useState("");
  const [reward, setReward] = useState<string[] | null>(null);
  const example = offers[template];
  const prompt = `Fotografia editorial realista para o benefício “${example.title}”. Contexto brasileiro, luz natural acolhedora, enquadramento horizontal 16:9 com ponto focal central, sem texto, marcas ou poses publicitárias.`;

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const category = read("category") as OfferCategory;
    const destination = read("destination") as Destination;
    const result = defineOffer({
      id: "rascunho-vitrine",
      title: read("title"),
      description: read("description"),
      category,
      provider: "institution",
      accessMode: destination === destinations[2] ? "collective" : "rotation",
      mirroredPledge: read("pledge"),
    });
    if (
      !result.ok ||
      !destinations.includes(destination) ||
      ["description", "audience", "delivery", "period", "sponsor"].some((key) => !read(key))
    ) {
      setError(
        "Revise os campos da oferta. Preencha o público, o período, o financiamento, a entrega e a contrapartida.",
      );
      return;
    }
    const rc = checkRewardConfig({
      grantedPerParticipation: Number(read("granted")),
      goal: Number(read("goal")),
      redemptionCost: Number(read("cost")),
    });
    if (!rc.ok) {
      setError(rc.error);
      return;
    }
    setError("");
    setReward(rc.lines);
    onReview({
      id: result.offer.id,
      title: result.offer.title,
      description: result.offer.description,
      destination,
      missions: [],
      stages: [],
      available: true,
      category,
      audience: read("audience"),
      delivery: read("delivery"),
      period: read("period"),
      sponsor: read("sponsor"),
      image: upload || images[Number(read("image"))] || example.image,
      pledge: result.offer.mirroredPledge,
    });
  }

  return (
    <details className="rounded-2xl border border-border bg-card p-4 sm:p-6">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">
        Cadastrar benefício · Simulação de gestão
      </summary>
      <p className="mb-4 text-sm text-muted-foreground">
        Prepare uma oferta fictícia e confira como ela aparece para o público nesta visita.
      </p>
      <label className="mb-4 grid gap-1 text-sm font-medium">
        Começar por um modelo
        <select
          className={field}
          value={template}
          onChange={(event) => {
            setTemplate(Number(event.target.value));
            setUpload("");
            setError("");
          }}
        >
          {offers.map((offer, index) => (
            <option key={offer.id} value={index}>
              {offer.title}
            </option>
          ))}
        </select>
      </label>
      <form
        key={template}
        className="grid gap-4 sm:grid-cols-2 [&_label]:grid [&_label]:gap-1 [&_label]:text-sm [&_label]:font-medium"
        onSubmit={review}
      >
        <label className="sm:col-span-2">
          Nome do benefício
          <input
            className={field}
            name="title"
            defaultValue={example.title}
            required
            maxLength={100}
          />
        </label>
        <label>
          Destino
          <select name="destination" className={field} defaultValue={example.destination}>
            {destinations.map((destination) => (
              <option key={destination}>{destination}</option>
            ))}
          </select>
        </label>
        <label>
          Categoria
          <select name="category" className={field} defaultValue={example.category}>
            {Object.entries(categories).map(([key, value]) => (
              <option key={key} value={key}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className="sm:col-span-2">
          Descrição
          <textarea
            className={field}
            name="description"
            defaultValue={example.description}
            required
            maxLength={350}
          />
        </label>
        <label>
          Público
          <input
            className={field}
            name="audience"
            defaultValue={example.audience}
            required
            maxLength={120}
          />
        </label>
        <label>
          Período
          <input
            className={field}
            name="period"
            defaultValue={example.period}
            required
            maxLength={100}
          />
        </label>
        <label>
          Quem financia
          <input
            className={field}
            name="sponsor"
            defaultValue={example.sponsor}
            required
            maxLength={120}
          />
        </label>
        <label>
          Quem entrega e como
          <input
            className={field}
            name="delivery"
            defaultValue={example.delivery}
            required
            maxLength={250}
          />
        </label>
        <label className="sm:col-span-2">
          Contrapartida coletiva
          <input className={field} name="pledge" required maxLength={240} />
        </label>
        <label>
          Imagem da galeria
          <select
            name="image"
            className={field}
            defaultValue={template}
            onChange={() => setUpload("")}
          >
            {offers.map((offer, index) => (
              <option key={offer.id} value={index}>
                {offer.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Ou carregar foto (JPEG, PNG ou WebP, até 3 MB)
          <input
            className={field}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              setUpload("");
              if (!file) return;
              if (
                file.size > 3 * 1024 * 1024 ||
                !["image/jpeg", "image/png", "image/webp"].includes(file.type)
              ) {
                setError("Escolha uma imagem JPEG, PNG ou WebP de até 3 MB.");
                event.currentTarget.value = "";
                return;
              }
              const input = event.currentTarget;
              const reader = new FileReader();
              reader.onload = () => {
                if (input.files?.[0] === file && typeof reader.result === "string")
                  setUpload(reader.result);
              };
              reader.onerror = () => {
                if (input.files?.[0] === file)
                  setError("A foto não pôde ser lida. Escolha outro arquivo.");
              };
              reader.readAsDataURL(file);
              setError("");
            }}
          />
        </label>
        <fieldset className="grid gap-3 rounded-xl border border-border p-3 sm:col-span-2 sm:grid-cols-3">
          <legend className="px-1 font-semibold">Recompensa · simulação</legend>
          <label>
            FT concedido por participação
            <input className={field} name="granted" type="number" min={1} step={1} defaultValue={10} required />
          </label>
          <label>
            FT da meta coletiva
            <input className={field} name="goal" type="number" min={1} step={1} defaultValue={300} required />
          </label>
          <label>
            Custo de resgate (FT por pessoa)
            <input className={field} name="cost" type="number" min={0} step={1} defaultValue={0} required />
          </label>
          <p className="text-sm text-muted-foreground sm:col-span-3">
            FT concedido reconhece participação; FT da meta é a soma do grupo; custo de resgate é o que
            alguém usaria para escolher o benefício (0 = coletivo). Nada é gravado nem publicado.
          </p>
          {reward && (
            <ul aria-label="Resumo da recompensa simulada" className="list-disc space-y-1 pl-5 text-sm sm:col-span-3">
              {reward.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </fieldset>
        <details className="sm:col-span-2">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            Preparar prompt de imagem
          </summary>
          <label>
            Prompt para copiar
            <textarea className={field} readOnly value={prompt} rows={3} />
          </label>
        </details>
        <button type="submit" className={button + " justify-self-start"}>
          Revisar no catálogo de demonstração
        </button>
        {error && (
          <p role="alert" className="sm:col-span-2">
            {error}
          </p>
        )}
      </form>
    </details>
  );
}

export function VitrineEditorial({
  openCare,
  context = {},
  radar,
  backLink,
  allLink,
  onClearContext,
}: {
  openCare: ReactNode;
  /** Filtro que chega pela URL (ex.: Academia → Educar + missão). */
  context?: LojinhaSearch;
  radar?: ReactNode;
  backLink?: ReactNode;
  allLink?: ReactNode;
  onClearContext?: () => void;
}) {
  const [filter, setFilter] = useState<Destination | "">("");
  const [stage, setStage] = useState<RadarStage | "">(context.etapa ?? "");
  const [mission, setMission] = useState(context.missao && missionTitles[context.missao] ? context.missao : "");
  const catalogHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (context.missao) catalogHeading.current?.focus();
  }, [context.missao]);
  const [query, setQuery] = useState("");
  const [nature, setNature] = useState<OfferCategory | "">("");
  const [draft, setDraft] = useState<Offer | null>(null);
  const draftPreview = useRef<HTMLDivElement>(null);
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const visible = offers.filter(
    (offer) =>
      (!filter || offer.destination === filter) &&
      (!nature || offer.category === nature) &&
      (!stage || offer.stages.includes(stage)) &&
      (!mission || offer.missions.includes(mission)) &&
      normalize(
        `${offer.title} ${offer.description} ${categories[offer.category]} ${offer.missions.map((id) => missionTitles[id] ?? "").join(" ")}`,
      ).includes(normalize(query.trim())),
  );
  const active = [
    stage && STAGE_LABEL[stage],
    mission && missionTitles[mission],
    filter,
    nature && categories[nature],
    query.trim() && `“${query.trim()}”`,
  ].filter(Boolean) as string[];
  function clear() {
    setQuery("");
    setFilter("");
    setNature("");
    setStage("");
    setMission("");
    onClearContext?.();
  }
  return (
    <div className="space-y-8">
      <header className="overflow-hidden rounded-3xl border border-amber-400/20 bg-emerald-950 text-stone-100 lg:grid lg:grid-cols-[1fr_1.12fr]">
        <div className="flex flex-col justify-center gap-4 p-5 sm:p-8">
          <p className="text-sm font-semibold text-amber-200">Comunidade · Demonstração</p>
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">Lojinha do Bem Comum</h1>
          <p className="max-w-md text-stone-200">
            Escolha uma experiência para você, para alguém ou para a sua comunidade.
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href="#vitrine-catalogo"
              className={button + " border-amber-300 bg-amber-200 text-emerald-950"}
            >
              Explorar benefícios <ArrowDown aria-hidden className="size-4" />
            </a>
            <VitrineDialog
              title="Por que isso importa?"
              label={
                <>
                  <Info aria-hidden className="size-4" /> Por que isso importa?
                </>
              }
            >
              <p>
                A Lojinha transforma compromissos da organização em oportunidades que você pode
                conhecer, escolher e acompanhar.
              </p>
              <ul className="list-disc space-y-2 pl-5">
                <li>FT reconhece participação e aprendizagem.</li>
                <li>Sementes apoiam contribuições voluntárias segundo as regras do programa.</li>
                <li>Cada oferta identifica quem financia, quem entrega e como participar.</li>
              </ul>
              <p>
                A decisão de participar é sua. Benefícios essenciais e canais de apoio seguem com
                acesso próprio.
              </p>
            </VitrineDialog>
          </div>
        </div>
        <img
          src={hero}
          alt=""
          width="1536"
          height="1024"
          fetchPriority="high"
          className="aspect-[2/1] h-full w-full object-cover object-[center_55%] lg:aspect-auto"
        />
      </header>
      {backLink}
      {radar}
      {!context.missao && <DestaquesCarrossel items={offers.filter((o) => o.available).slice(0, 3)} />}
      {openCare}
      <section
        className="grid gap-4 rounded-2xl border border-primary/30 bg-card p-5 sm:grid-cols-2 sm:p-6"
        aria-labelledby="vitrine-campanha"
      >
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <HeartHandshake aria-hidden className="size-5" /> Campanha demonstrativa
          </p>
          <h2 id="vitrine-campanha" className="scroll-mt-24 font-serif text-2xl">
            {familyCampaignDemo.title}
          </h2>
          <p className="text-sm text-muted-foreground">
            No exemplo, a organização se compromete a financiar acessos para as famílias ao atingir
            a meta de aprendizagem.
          </p>
        </div>
        <div className="space-y-2">
          <label htmlFor="vitrine-progress" className="block font-semibold">
            {familyCampaignDemo.completed} de {familyCampaignDemo.target} participações no exemplo
          </label>
          <progress
            id="vitrine-progress"
            value={familyCampaignDemo.completed}
            max={familyCampaignDemo.target}
            className="block h-2 w-full accent-primary"
          />
          <p className="text-sm text-muted-foreground">
            Próximo marco: completar a meta e confirmar a oferta. Entrega ainda pendente no cenário.
          </p>
        </div>
      </section>
      <section
        id="vitrine-catalogo"
        className="scroll-mt-24 space-y-4"
        aria-labelledby="vitrine-catalogo-title"
      >
        <h2
          ref={catalogHeading}
          tabIndex={-1}
          id="vitrine-catalogo-title"
          className="font-serif text-3xl focus-visible:outline-2 focus-visible:outline-primary"
        >
          {mission ? "Benefícios desta missão" : "Catálogo de demonstração"}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="grid gap-1 text-sm font-medium">
            Etapa do método
            <select
              className={field}
              value={stage}
              onChange={(event) => setStage(event.target.value as RadarStage | "")}
            >
              <option value="">Todas as etapas</option>
              {(Object.keys(STAGE_LABEL) as RadarStage[]).map((id) => (
                <option key={id} value={id}>
                  {STAGE_LABEL[id]}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Missão
            <select className={field} value={mission} onChange={(event) => setMission(event.target.value)}>
              <option value="">Todas as missões</option>
              {Object.entries(missionTitles).map(([id, title]) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Buscar benefício
            <input
              type="search"
              className={field}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ex.: curso, cultura, livros"
            />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Destino
            <select
              className={field}
              value={filter}
              onChange={(event) => setFilter(event.target.value as Destination | "")}
            >
              <option value="">Todos os destinos</option>
              {destinations.map((destination) => (
                <option key={destination}>{destination}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Natureza
            <select
              className={field}
              value={nature}
              onChange={(event) => setNature(event.target.value as OfferCategory | "")}
            >
              <option value="">Todas as naturezas</option>
              {Object.entries(categories).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p role="status" className="text-sm text-muted-foreground">
          {visible.length} {visible.length === 1 ? "oferta encontrada" : "ofertas encontradas"}
        </p>
        {active.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold">Filtros ativos:</span>
            {active.map((item) => (
              <span key={item} className="rounded-full border border-primary/40 bg-primary/5 px-3 py-1">
                {item}
              </span>
            ))}
            <button type="button" className={button} onClick={clear}>
              Limpar
            </button>
            {allLink}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </section>
      <OfferDraft
        onReview={(offer) => {
          setDraft(offer);
          requestAnimationFrame(() => draftPreview.current?.focus());
        }}
      />
      {draft && (
        <div
          ref={draftPreview}
          tabIndex={-1}
          aria-label="Prévia do benefício"
          className="grid gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-primary sm:max-w-lg"
        >
          <p role="status" className="flex items-center gap-2 font-semibold text-primary">
            <Gift aria-hidden className="size-5" /> Prévia do gestor · Rascunho nesta visita
          </p>
          <OfferCard offer={draft} draft />
        </div>
      )}
    </div>
  );
}
