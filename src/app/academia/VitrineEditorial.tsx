import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Compass,
  Flag,
  Gift,
  Globe2,
  HeartHandshake,
  Info,
  UserRound,
  UsersRound,
} from "lucide-react";
import { InstructionalDialog } from "@/components/ui/InstructionalDialog";
import hero from "@/assets/vitrine-hero.jpg";
import cultural from "@/assets/academia/aprendizado-editorial.jpg";
import convite from "@/assets/academia/q1-themes/interpersonal_relationships.jpg";
import comunidade from "@/assets/academia-lab-q5.webp";
import familiesImage from "@/assets/academia/familias-editorial.jpg";
import { defineOffer, type OfferCategory } from "@/engine/vitrine/vitrine-offer-engine";
import { familyCampaignDemo } from "./family-campaign-demo";
import { useDemoTotal } from "@/app/game/challenge-demo-progress";
import { GameScience, InvitationScience } from "@/app/game/GameScience";
import { gameScienceId } from "@/app/game/game-science";
import { ChallengePanel, OfferChallenge } from "@/app/game/ChallengePanel";
import { DestaquesCarrossel } from "@/app/game/DestaquesCarrossel";
import { STAGE_LABEL, type LojinhaSearch, type RadarStage } from "@/engine/game/game-radar";
import { accessModes, missionTitles, offers, type AccessMode } from "./lojinha-offers";
import { BenefitRepertoire } from "./BenefitRepertoire";
import type { RepertoireTarget } from "./benefit-repertoire";
import {
  benefitDestinations as destinations,
  demoOfferDraftHash,
  demoOfferDraftKey,
  demoOfferLimits,
  parseDemoOfferDraft,
  type DemoOfferDraft,
  type OfferDestination as Destination,
} from "./vitrine-demo-transfer";

type Offer = {
  id: string;
  title: string;
  description: string;
  destination: Destination;
  category: OfferCategory;
  accessMode?: AccessMode;
  audience: string;
  delivery: string;
  period: string;
  sponsor: string;
  image: string;
  pledge?: string;
};

const categories: Record<OfferCategory, string> = {
  cultural: "Cultural",
  educacional: "Educacional",
  entretenimento: "Entretenimento",
  comunitario: "Comunitário",
};
const images = [cultural, convite, hero, comunidade];
const gameSteps = [
  { title: "Escolha uma missão", description: "Veja qual prática faz sentido para você ou sua equipe.", icon: Compass },
  { title: "Confira a regra", description: "Saiba o que conta, quem pode participar e até quando.", icon: Flag },
  { title: "Faça a prática", description: "Ao concluir uma atividade elegível, você pode receber FT ou ajudar a avançar uma meta.", icon: CheckCircle2 },
  { title: "Veja suas opções", description: "Conheça os benefícios disponíveis e acompanhe a confirmação da entrega.", icon: Gift },
] as const;
const gameEntries = [
  {
    title: "Pra mim",
    action: "Ver benefícios pra mim",
    destination: destinations[0],
    targets: ["self"],
    example: "Encontre uma experiência de cuidado, lazer ou aprendizagem que combine com você.",
    icon: UserRound,
  },
  {
    title: "Pra alguém",
    action: "Ver benefícios pra compartilhar",
    destination: destinations[1],
    targets: ["colleague", "family"],
    example: "Descubra o que você pode oferecer a um colega ou levar para a família.",
    icon: HeartHandshake,
  },
  {
    title: "Pra equipe",
    action: "Ver benefícios pra equipe",
    destination: destinations[2],
    targets: ["team"],
    example: "Veja o que uma meta em comum pode liberar para o seu grupo.",
    icon: UsersRound,
  },
  {
    title: "Pra comunidade",
    action: "Ver benefícios pra comunidade",
    destination: destinations[3],
    targets: ["community"],
    example: "Conheça iniciativas que apoiam a comunidade e veja como acompanhar a entrega.",
    icon: Globe2,
  },
] as const;
const highlightIds = ["familias", "oficina-musica", "museu", "biblioteca"];
const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/45 px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const field =
  "min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-primary";

const participationRules: Record<string, { mode: string; activity: string; access: string }> = {
  "oficina-musica": {
    mode: "Meta coletiva",
    activity:
      "A equipe avança ao concluir práticas ou revisões elegíveis na Academia. A campanha demonstrativa tem uma meta de 300 FT coletivos.",
    access:
      "Ao atingir a meta, a equipe elegível pode participar da oficina após a organização confirmar a oferta e o horário. A participação na oficina custa 0 FT por pessoa.",
  },
  museu: {
    mode: "Escolha individual · vaga a confirmar",
    activity: "No catálogo, escolha a visita ao museu e simule seu interesse.",
    access:
      "A organização confirma a vaga antes de enviar o ingresso. A demonstração ainda não informa custo de FT.",
  },
  convite: {
    mode: "Escolha para compartilhar · vaga a confirmar",
    activity: "No catálogo, escolha o convite para compartilhar e simule seu interesse.",
    access:
      "A pessoa convidada decide em particular se quer aceitar. A equipe de cultura confirma a vaga. O custo de FT ainda não foi definido neste exemplo.",
  },
};

function FeaturedParticipation({ offer }: { offer: Offer }) {
  const rule = participationRules[offer.id];
  if (!rule) return null;
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-primary">{rule.mode}</p>
      <OfferChallenge offerId={offer.id} />
      <VitrineDialog title={offer.title} label="Como participar?">
        <p className="text-sm font-semibold text-primary">Demonstração · {rule.mode}</p>
        <dl className="grid gap-3 [&>div]:rounded-xl [&>div]:border [&>div]:border-primary/25 [&>div]:bg-background [&>div]:p-4 [&_dt]:font-semibold">
          <div>
            <dt>O que fazer</dt>
            <dd>{rule.activity}</dd>
          </div>
          <div>
            <dt>Quem pode receber e quando</dt>
            <dd>
              {offer.audience}. {rule.access}
            </dd>
          </div>
          <div>
            <dt>Como saber se foi entregue</dt>
            <dd>
              {offer.delivery} A entrega fica comprovada quando a organização registra a realização
              ou o recebimento.
            </dd>
          </div>
        </dl>
        {offer.id === "oficina-musica" && (
          <details className="rounded-xl border border-border p-3">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">
              A equipe bateu a meta. A oficina já aconteceu?
            </summary>
            <p>
              O marco confirma o avanço coletivo. A oferta precisa ser confirmada e a realização
              deve aparecer no registro de entrega.
            </p>
          </details>
        )}
      </VitrineDialog>
    </div>
  );
}

function VitrineDialog({
  title,
  label,
  children,
}: {
  title: string;
  label: ReactNode;
  children: ReactNode;
}) {
  return (
    <InstructionalDialog
      title={title}
      label={label}
      triggerClassName={button}
      showTriggerIcon={false}
    >
      {children}
    </InstructionalDialog>
  );
}

function OfferCard({ offer, draft = false }: { offer: Offer; draft?: boolean }) {
  const [interest, setInterest] = useState(false);
  const rule = draft ? undefined : participationRules[offer.id];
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
        {offer.accessMode && (
          <p className="w-fit rounded-lg border border-primary/25 bg-primary/5 px-2.5 py-1 text-xs font-semibold text-primary">
            {accessModes[offer.accessMode]}
          </p>
        )}
        <p className="break-words text-sm">
          {offer.audience} · {offer.period}
        </p>
        {!draft && <OfferChallenge offerId={offer.id} />}
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <VitrineDialog title={offer.title} label={rule ? "Como participar?" : "Ver condições"}>
            <p className="text-sm font-semibold text-primary">
              {draft ? "Rascunho de demonstração" : "Oferta de demonstração"}
            </p>
            <dl className="space-y-3 break-words [&_dt]:font-semibold">
              {rule && (
                <div>
                  <dt>{rule.mode}</dt>
                  <dd>{rule.activity}</dd>
                  <dd>{rule.access}</dd>
                </div>
              )}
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
            {!draft && offer.accessMode === "escolha" && (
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
          {offer.id === "convite" && <InvitationScience />}
        </div>
      </div>
    </article>
  );
}

function OfferDraft({
  initial,
  origin = "criativamente",
  onReview,
}: {
  initial?: DemoOfferDraft;
  origin?: "criativamente" | "repertorio";
  onReview: (offer: Offer) => void;
}) {
  const [template, setTemplate] = useState(initial ? -1 : 0);
  const [upload, setUpload] = useState("");
  const [error, setError] = useState("");
  const example =
    template === -1 && initial
      ? {
          ...initial,
          category: "educacional",
          period: "",
          sponsor: "",
          delivery: "",
          image: images[0],
        }
      : offers[template];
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
    setError("");
    onReview({
      id: result.offer.id,
      title: result.offer.title,
      description: result.offer.description,
      destination,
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
    <details
      open={initial ? true : undefined}
      className="rounded-2xl border border-border bg-card p-4 sm:p-6"
    >
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">
        Cadastrar benefício · Simulação de gestão
      </summary>
      <p className="mb-4 text-sm text-muted-foreground">
        {initial
          ? `Rascunho demonstrativo ${origin === "repertorio" ? "do repertório" : "recebido do Criativamente"}. Complete os campos em aberto antes de revisar.`
          : "Prepare uma oferta fictícia e confira como ela aparece para o público nesta visita."}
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
          {initial && <option value={-1}>{origin === "repertorio" ? "Modelo do repertório" : "Proposta do Criativamente"}</option>}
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
            maxLength={demoOfferLimits.title}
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
            maxLength={demoOfferLimits.description}
          />
        </label>
        <label>
          Público
          <input
            className={field}
            name="audience"
            defaultValue={example.audience}
            required
            maxLength={demoOfferLimits.audience}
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
            defaultValue={Math.max(0, template)}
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
  previewCatalogHref,
}: {
  openCare: ReactNode;
  context?: LojinhaSearch;
  radar?: ReactNode;
  previewCatalogHref?: string;
}) {
  const familyTotal = useDemoTotal("familias-aprendem") ?? familyCampaignDemo.completed;
  const [filter, setFilter] = useState<Destination | "">("");
  const [category, setCategory] = useState<OfferCategory | "">("");
  const [query, setQuery] = useState("");
  const [catalogStage, setCatalogStage] = useState<RadarStage | "" | undefined>();
  const [catalogMission, setCatalogMission] = useState<string>();
  const [accessMode, setAccessMode] = useState<AccessMode | "">("");
  const [draft, setDraft] = useState<Offer | null>(null);
  const [transfer, setTransfer] = useState<{ draft: DemoOfferDraft | null; origin: "criativamente" | "repertorio" }>();
  const draftPreview = useRef<HTMLDivElement>(null);
  const draftEntry = useRef<HTMLDivElement>(null);
  const catalogHeading = useRef<HTMLHeadingElement>(null);
  const repertoireHeading = useRef<HTMLHeadingElement>(null);
  const [destinationScope, setDestinationScope] = useState<(typeof gameEntries)[number]>();
  useEffect(() => {
    if (window.location.hash !== demoOfferDraftHash) return;
    let incoming: DemoOfferDraft | null = null;
    try {
      incoming = parseDemoOfferDraft(window.sessionStorage.getItem(demoOfferDraftKey));
    } catch {
      // A Lojinha também funciona em sessões com armazenamento indisponível.
    }
    setTransfer({ draft: incoming, origin: "criativamente" });
    const frame = requestAnimationFrame(() => draftEntry.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);
  const normalize = (value: string) =>
    value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const activeStage = catalogStage ?? context.etapa ?? "";
  const activeMission = catalogMission ?? context.missao ?? "";
  const missionsForStage = Object.entries(missionTitles).filter(([mission]) =>
    offers.some((offer) => offer.missions.includes(mission) && (!activeStage || offer.stages.includes(activeStage))),
  );
  const hasFilters = Boolean(query.trim() || filter || category || activeStage || activeMission || accessMode);
  const clearFilters = () => {
    setQuery("");
    setFilter("");
    setCategory("");
    setCatalogStage("");
    setCatalogMission("");
    setAccessMode("");
  };
  const visible = offers.filter(
    (offer) =>
      (!activeStage || offer.stages.includes(activeStage)) &&
      (!activeMission || offer.missions.includes(activeMission)) &&
      (!filter || offer.destination === filter) &&
      (!category || offer.category === category) &&
      (!accessMode || offer.accessMode === accessMode) &&
      normalize(`${offer.title} ${offer.description} ${categories[offer.category]} ${offer.missions.map((id) => missionTitles[id] ?? "").join(" ")}`).includes(
        normalize(query.trim()),
      ),
  );
  return (
    <div className="space-y-8">
      <header className="overflow-hidden rounded-3xl border border-amber-400/20 bg-[#101e17] text-stone-100 lg:grid lg:grid-cols-[1fr_1.12fr]">
        <div className="flex flex-col justify-center gap-4 p-5 sm:p-8">
          <p className="text-sm font-semibold text-amber-200">Comunidade · Demonstração</p>
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">Lojinha do Bem Comum</h1>
          <p className="max-w-md text-stone-200">
            Explore benefícios para você, sua equipe e a comunidade. Conheça as condições e veja o
            compromisso de quem oferece.
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href="#vitrine-catalogo"
              className={button + " border-amber-300 bg-amber-200 text-emerald-950"}
            >
              Explorar benefícios <ArrowDown aria-hidden className="size-4" />
            </a>
            <a href="#repertorio-do-bem" className={button}>Descobrir ideias e presentes</a>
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
                <li>FT reconhece a participação em atividades elegíveis do ciclo VitalOS.</li>
                <li>Sementes apoiam contribuições voluntárias segundo as regras do programa.</li>
                <li>Cada oferta identifica quem financia, quem entrega e como participar.</li>
              </ul>
              <p>
                A decisão de participar é sua. Benefícios essenciais e canais de apoio seguem com
                acesso próprio.
              </p>
            </VitrineDialog>
          </div>
          <GameScience />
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
      <section
        aria-labelledby="vitrine-game-title"
        className="space-y-4 rounded-2xl border border-primary/30 border-t-2 bg-card p-5 sm:p-6"
      >
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            <h2 id="vitrine-game-title" className="font-serif text-2xl">
              Como funciona o Game da Felicidade
            </h2>
            <p className="text-sm text-muted-foreground">
              Veja como uma atividade da VitalOS pode reconhecer sua participação e abrir oportunidades para você ou para outras pessoas.
            </p>
          </div>
          <img
            src={convite}
            alt=""
            loading="lazy"
            width="160"
            height="100"
            className="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-24 sm:w-40"
          />
        </div>
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {gameSteps.map(({ title, description, icon: Icon }, index) => (
            <li key={title} className="rounded-xl border border-border bg-background p-3.5">
              <p className="flex items-start gap-2 font-semibold"><Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" /><span>{index + 1}. {title}</span></p>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </li>
          ))}
        </ol>
        <div className="space-y-1 border-t border-border pt-4">
          <h3 className="font-serif text-xl">Para quem você quer explorar?</h3>
          <p className="text-sm text-muted-foreground">Veja juntos os presentes digitais, as ideias e os benefícios associados a cada destino.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {gameEntries.map((entry) => {
            const { title, action, destination, example, icon: Icon } = entry;
            return (
            <button
              key={destination}
              type="button"
              aria-label={action}
              aria-controls="repertorio-do-bem"
              className={
                button +
                " group flex-col items-start justify-start gap-3 bg-background p-4 text-left hover:border-primary hover:bg-primary/5"
              }
              onClick={() => {
                setDestinationScope(entry);
                requestAnimationFrame(() => repertoireHeading.current?.focus());
              }}
            >
              <Icon aria-hidden className="size-5 text-primary" />
              <span>{title}</span>
              <span className="font-normal text-muted-foreground">{example}</span>
              <span className="mt-auto inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-primary group-hover:bg-primary group-hover:text-primary-foreground">
                {action} <ArrowRight aria-hidden className="size-4 shrink-0" />
              </span>
            </button>
          ); })}
        </div>
        <VitrineDialog title="Como as recompensas funcionam" label="Como as recompensas funcionam">
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              <strong>FT reconhecem atividades elegíveis.</strong> A missão informa quais ações podem gerar pontos e quando a conclusão é confirmada.
            </li>
            <li>
              <strong>Confira o que conta.</strong> A missão informa a atividade elegível, o prazo e
              como registrar sua conclusão. Uma campanha pode reconhecer a preparação para a
              mensuração, a conclusão de uma prática de aprendizagem, uma ação do plano ou a revisão
              do ciclo. Na mensuração, a campanha usa atividades de mobilização separadas das
              respostas da pesquisa. Quando houver meta de participação, só o agregado protegido é
              exibido.
            </li>
            <li>
              <strong>Cada oferta informa como participar.</strong> Ela pode estar aberta à escolha, depender de uma meta coletiva ou permitir acompanhar uma entrega à comunidade.
            </li>
          </ol>
          <dl className="grid gap-3 rounded-xl border border-primary/25 bg-background p-4">
            <div>
              <dt className="font-semibold">FT concedido</dt>
              <dd>Exemplo fictício de 10 FT por participação elegível.</dd>
            </div>
            <div>
              <dt className="font-semibold">Meta coletiva</dt>
              <dd>Exemplo fictício de 300 FT coletivos para alcançar o marco.</dd>
            </div>
            <div>
              <dt className="font-semibold">Custo de resgate</dt>
              <dd>
                Quando uma oferta permite troca, o custo aparece antes da confirmação. Algumas atividades e benefícios têm acesso gratuito.
              </dd>
            </div>
          </dl>
          <details className="rounded-xl border border-border p-3">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold">
              A meta chegou a 100%. O benefício já foi entregue?
            </summary>
            <p>
              A meta é o primeiro marco. A organização ainda confirma a oferta e registra a entrega quando ela acontecer.
            </p>
          </details>
        </VitrineDialog>
      </section>
      {radar}
      <BenefitRepertoire key={destinationScope?.destination ?? "todos"} headingRef={repertoireHeading}
        scope={destinationScope && { label: destinationScope.title, targets: destinationScope.targets satisfies readonly RepertoireTarget[] }}
        onClearScope={() => {
          setDestinationScope(undefined);
          requestAnimationFrame(() => repertoireHeading.current?.focus());
        }}
        related={destinationScope && <section id="beneficios-do-destino" aria-labelledby="beneficios-destino-title" className="scroll-mt-24 space-y-3 border-t border-border p-4 sm:p-6">
          <h3 id="beneficios-destino-title" className="font-serif text-2xl">Desafios e benefícios {destinationScope.title.toLowerCase()}</h3>
          <p className="text-sm text-muted-foreground">Abra o desafio ou as condições para saber como funciona cada oferta demonstrativa.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {offers.filter((offer) => offer.destination === destinationScope.destination).map((offer) => <OfferCard key={offer.id} offer={offer} />)}
          </div>
        </section>}
        onPrepare={(model) => {
        setTransfer({ draft: model, origin: "repertorio" });
        setDraft(null);
        requestAnimationFrame(() => draftEntry.current?.focus());
      }} />
      <section
        className="grid overflow-hidden rounded-3xl border border-primary/30 bg-[#142820] text-[#fcfaf4] lg:grid-cols-[1.06fr_1fr]"
        aria-labelledby="vitrine-campanha"
      >
        <img src={familiesImage} alt="" loading="lazy" width="960" height="540" className="aspect-[2/1] h-full w-full object-cover lg:aspect-auto" />
        <div className="space-y-4 p-5 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-200">
            <HeartHandshake aria-hidden className="size-5" /> Destaque para as famílias · Demonstração
          </p>
          <h2 id="vitrine-campanha" className="scroll-mt-24 font-serif text-3xl leading-tight sm:text-4xl">
            {familyCampaignDemo.title}
          </h2>
          <p className="text-sm text-stone-200">
            No exemplo, a organização se compromete a financiar acessos para as famílias ao atingir
            a meta de aprendizagem.
          </p>
          <div className="space-y-2 rounded-xl border border-amber-200/30 bg-white/5 p-4">
          <label htmlFor="vitrine-progress" className="block font-semibold">
            {familyTotal} de {familyCampaignDemo.target} participações no exemplo
          </label>
          <progress
            id="vitrine-progress"
            value={familyTotal}
            max={familyCampaignDemo.target}
            className="block h-2 w-full accent-amber-300"
          />
          <p className="text-sm text-stone-200">
            {familyTotal < familyCampaignDemo.target
              ? `Faltam ${familyCampaignDemo.target - familyTotal} participações para a meta. A oferta depende de confirmação.`
              : "Meta alcançada no exemplo. A oferta ainda depende de confirmação."}
          </p>
          </div>
          <OfferChallenge offerId="familias" />
        </div>
      </section>
      {!context.etapa && !context.missao && (
        <section className="space-y-3" aria-labelledby="destaques-por-desafio">
          <h2 id="destaques-por-desafio" className="font-serif text-2xl">Benefícios em destaque</h2>
          <p className="text-sm text-muted-foreground">Veja qual desafio está ligado a cada benefício e como participar.</p>
          <DestaquesCarrossel
            items={highlightIds.flatMap((id) => offers.filter((offer) => offer.id === id && offer.available))}
            renderParticipation={(offer) => participationRules[offer.id]
              ? <FeaturedParticipation offer={offer} />
              : <OfferChallenge offerId={offer.id} />}
          />
        </section>
      )}
      <ChallengePanel stage={context.etapa} scienceHref={`#${gameScienceId}`} />
      {openCare}
      <section
        id="vitrine-catalogo"
        className="scroll-mt-24 space-y-4"
        aria-labelledby="vitrine-catalogo-title"
      >
        <h2
          ref={catalogHeading}
          tabIndex={-1}
          id="vitrine-catalogo-title"
          className="scroll-mt-24 font-serif text-3xl"
        >
          Catálogo de demonstração
        </h2>
        {(context.etapa || context.missao) && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-muted-foreground">
              {context.missao
                ? `Você chegou pela missão ${missionTitles[context.missao] ?? "selecionada"}.`
                : "Você chegou por uma etapa do método."}
            </p>
            {previewCatalogHref ? (
              <a href={previewCatalogHref} className={button}>
                Ver todos os benefícios
              </a>
            ) : (
              <Link to="/vitrine" search={{}} hash="vitrine-catalogo" className={button}>
                Ver todos os benefícios
              </Link>
            )}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-medium">
            Natureza
            <select
              className={field}
              value={category}
              onChange={(event) => setCategory(event.target.value as OfferCategory | "")}
            >
              <option value="">Todas as categorias</option>
              {Object.entries(categories).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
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
        </div>
        <details className="rounded-xl border border-border bg-card px-3">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Filtrar também por etapa, missão e acesso</summary>
          <div className="grid gap-3 pb-3 sm:grid-cols-3">
            <label className="grid gap-1 text-sm font-medium">
              Etapa do método
              <select className={field} value={activeStage} onChange={(event) => {
                setCatalogStage(event.target.value as RadarStage | "");
                setCatalogMission("");
              }}>
                <option value="">Todas as etapas</option>
                {Object.entries(STAGE_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Missão
              <select className={field} value={activeMission} onChange={(event) => setCatalogMission(event.target.value)}>
                <option value="">Todas as missões</option>
                {activeMission && !missionsForStage.some(([id]) => id === activeMission) && (
                  <option value={activeMission}>Missão indisponível nesta etapa</option>
                )}
                {missionsForStage.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Forma de acesso
              <select className={field} value={accessMode} onChange={(event) => setAccessMode(event.target.value as AccessMode | "")}>
                <option value="">Todas as formas de acesso</option>
                {Object.entries(accessModes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
        </details>
        <p role="status" className="text-sm text-muted-foreground">
          {visible.length} {visible.length === 1 ? "oferta encontrada" : "ofertas encontradas"}
          {filter && ` · Destino: ${filter}`}
          {activeStage && ` · ${STAGE_LABEL[activeStage]}`}
          {activeMission && ` · ${missionTitles[activeMission] ?? "Missão selecionada"}`}
          {accessMode && ` · ${accessModes[accessMode]}`}
        </p>
        {hasFilters && <button type="button" className={button} onClick={clearFilters}>Limpar filtros</button>}
        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </section>
      <div
        id={demoOfferDraftHash.slice(1)}
        ref={draftEntry}
        tabIndex={-1}
        aria-label="Preparação do benefício"
        className="scroll-mt-24 outline-none"
      >
        {transfer?.draft === null && (
          <p role="status" className="mb-3 rounded-xl border border-border bg-card p-3 text-sm">
            O rascunho do Criativamente está indisponível nesta aba. Você pode começar por um modelo
            abaixo.
          </p>
        )}
        <OfferDraft
          key={transfer?.draft ? `${transfer.origin}:${transfer.draft.title}` : "modelos"}
          initial={transfer?.draft ?? undefined}
          origin={transfer?.origin}
          onReview={(offer) => {
            setDraft(offer);
            requestAnimationFrame(() => draftPreview.current?.focus());
          }}
        />
      </div>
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
