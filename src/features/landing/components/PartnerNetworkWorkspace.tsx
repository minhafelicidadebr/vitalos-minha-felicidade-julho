import { History, NetworkDesk } from "./NetworkDesk";
import { categories, context, type Actor, type Ticket } from "./network-requests";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  BadgeCheck,
  BookOpen,
  Building2,
  ClipboardList,
  Compass,
  Search,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import { PartnerServicePreview } from "./PartnerServicePreview";
import {
  partnerFronts,
  referenceOffers,
  reviewDemoApplication,
  type PartnerApplication,
  type PartnerFront,
  type PartnerKind,
  type PartnerOffer,
} from "./partner-network-demo";

const field = "min-h-11 w-full rounded-lg border border-border bg-background px-3";
const panel =
  "space-y-4 rounded-2xl border-t-2 border-t-[#bf9042] border-x border-b bg-card p-4 sm:p-7";
const statusLabels = {
  submitted: "Em curadoria",
  changes: "Ajustes solicitados",
  approved: "Oferta aprovada",
  published: "Publicada no catálogo desta visita",
  suspended: "Oferta suspensa",
};

export function PartnerNetworkWorkspace() {
  const [role, setRole] = useState<Actor>("Cliente");
  const [tickets, update] = useState<Ticket[]>([]);
  const [query, setQuery] = useState("");
  const [front, setFront] = useState("");
  const [kind, setKind] = useState("");
  const [application, setApplication] = useState<PartnerApplication | null>(null);
  const offers =
    application?.status === "published" ? [...referenceOffers, application.offer] : referenceOffers;
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLocaleLowerCase("pt-BR");
  const visible = offers.filter(
    (offer) =>
      (!front || offer.front === front) &&
      (!kind || offer.kind === kind) &&
      normalize(
        [
          offer.title,
          offer.name,
          offer.area,
          offer.outcome,
          context(offer.front).lens,
          context(offer.front).driver,
        ].join(" "),
      ).includes(normalize(query.trim())),
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <label>
          Simular papel
          <select className={field} value={role} onChange={(e) => setRole(e.target.value as Actor)}>
            {["Cliente", "Parceiro", "Gestão IFT"].map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <PartnershipTerms />
      </div>
      {role === "Cliente" && (
        <div id="rede-solicitacao" className="scroll-mt-24">
          <PartnerServicePreview offers={offers} tickets={tickets} update={update} />
        </div>
      )}
      {role === "Gestão IFT" && <NetworkDesk role={role} tickets={tickets} update={update} />}
      <History tickets={tickets} update={update} role={role} offers={offers} />
      {role !== "Parceiro" && (
        <section
          id="rede-catalogo"
          aria-labelledby="rede-catalogo-title"
          className={panel + " scroll-mt-24"}
        >
          <header>
            <h3 id="rede-catalogo-title" className="font-serif text-2xl sm:text-3xl">
              Explore serviços e entregáveis
            </h3>
            <p className="mt-2 text-muted-foreground">
              Catálogo demonstrativo. Os perfis representam possibilidades de atuação.
            </p>
          </header>
          <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
            <label className="grid gap-1 text-sm font-medium">
              <span className="flex items-center gap-2">
                <Search aria-hidden size={16} /> Buscar serviços
              </span>
              <input
                type="search"
                className={field}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Frente do método
              <select
                className={field}
                value={front}
                onChange={(event) => setFront(event.target.value)}
              >
                <option value="">Todas as frentes</option>
                {partnerFronts.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Tipo de parceiro
              <select
                className={field}
                value={kind}
                onChange={(event) => setKind(event.target.value)}
              >
                <option value="">Todos os tipos</option>
                <option value="PF">Profissional independente</option>
                <option value="PJ">Empresa ou consultoria</option>
              </select>
            </label>
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {visible.length === 1
              ? "1 serviço encontrado"
              : `${visible.length} serviços encontrados`}
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {visible.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
          {!visible.length && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setQuery("");
                setFront("");
                setKind("");
              }}
            >
              Limpar filtros
            </Button>
          )}
          {role === "Cliente" && (
            <a className="inline-block py-3 text-primary underline" href="#rede-solicitacao">
              Escolher frentes e montar pedido
            </a>
          )}
        </section>
      )}

      <PartnerApplicationPreview role={role} application={application} onChange={setApplication} />
    </>
  );
}

function OfferCard({ offer }: { offer: PartnerOffer }) {
  const Icon = offer.kind === "PF" ? UserRound : Building2;
  return (
    <article className="min-w-0 space-y-3 rounded-xl border bg-background p-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-primary">
        <Icon aria-hidden size={17} /> Parceiro · {offer.front} · {offer.modality}
      </p>
      <p className="text-sm">
        {offer.modality === "Online" ? "Brasil" : "Cobertura regional a confirmar"} ·{" "}
        {offer.verifiedBy ? "Credencial conferida no ensaio" : "Qualificação conforme escopo"}
      </p>
      <h4 className="break-words font-serif text-xl">{offer.title}</h4>
      <p className="break-words text-sm">{offer.outcome}</p>
      <p className="break-words text-sm text-muted-foreground">
        {offer.name} · {offer.area}
      </p>
      <InstructionalDialog
        label={
          <>
            Ver perfil<span className="sr-only"> de {offer.name}</span>
          </>
        }
        title={offer.name}
        eyebrow="Perfil demonstrativo"
        icon={Icon}
      >
        <LearningPanel title="Atuação" icon={Compass}>
          <p>
            {offer.title} · {offer.area}
          </p>
        </LearningPanel>
        <LearningPanel title="O que a empresa recebe" icon={ClipboardList}>
          <p>{offer.outcome}</p>
        </LearningPanel>
        <LearningPanel title="O que a curadoria confirma" icon={BadgeCheck}>
          <p>
            Cobertura, disponibilidade e atribuição para o serviço. Quando houver responsabilidade
            técnica, ela precisa constar no escopo contratado.
          </p>
        </LearningPanel>
      </InstructionalDialog>
    </article>
  );
}

type Draft = Omit<PartnerOffer, "id"> & { requiresCredential: boolean };
const emptyDraft: Draft = {
  name: "",
  title: "",
  outcome: "",
  area: "",
  kind: "PF",
  front: "Mensurar",
  modality: "Híbrido",
  requiresCredential: false,
};

function PartnerApplicationPreview({
  role,
  application,
  onChange,
}: {
  role: Actor;
  application: PartnerApplication | null;
  onChange: (application: PartnerApplication | null) => void;
}) {
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [preview, setPreview] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [person, setPerson] = useState("");
  const stepFocus = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  const status = application?.status;
  useEffect(() => {
    if (started.current && role !== "Cliente") stepFocus.current?.focus();
  }, [preview, status, role]);
  const offer: PartnerOffer = {
    id: "visit-demo",
    name: draft.name.trim(),
    kind: draft.kind,
    title: draft.title.trim(),
    outcome: draft.outcome.trim(),
    area: draft.area.trim(),
    front: draft.front,
    modality: draft.modality,
  };
  const editing = role === "Parceiro" && (!status || status === "changes");
  function change<Key extends keyof Draft>(key: Key, value: Draft[Key]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview) return;
    started.current = true;
    setPreview(true);
  }
  function sendForReview() {
    const revised = {
      profile: { id: "candidate", name: offer.name, kind: offer.kind },
      history: [...(application?.history ?? []), "submitted" as const],
      offer,
      requiresCredential: draft.requiresCredential,
      status: "submitted",
    } satisfies PartnerApplication;
    onChange(revised);
    setPreview(false);
    setConfirmed(false);
    setPerson("");
  }
  if (role === "Cliente") return null;
  return (
    <section
      id="rede-candidatura"
      aria-labelledby="rede-candidatura-title"
      className={panel + " scroll-mt-24"}
    >
      <header>
        <h3 id="rede-candidatura-title" className="font-serif text-2xl sm:text-3xl">
          {role === "Gestão IFT"
            ? "Curadoria de ofertas"
            : "Experimente cadastrar sua primeira oferta"}
        </h3>
        <p className="mt-2 text-muted-foreground">
          {role === "Gestão IFT"
            ? application
              ? "Confira a qualificação para esta oferta antes de publicar."
              : "Nenhuma oferta recebida. Simule o papel de parceiro para enviar uma candidatura."
            : "Apresente uma oferta fictícia e revise os campos que autoriza publicar. A equipe fará a curadoria."}
        </p>
      </header>
      {editing && !preview && (
        <form className="max-w-3xl space-y-4" onSubmit={submit}>
          <h4 ref={stepFocus} tabIndex={-1} className="font-semibold">
            {status === "changes" ? "Revise os dados da oferta" : "Descreva o serviço"}
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-medium">
              Modalidade de parceria
              <select
                className={field}
                value={draft.kind}
                onChange={(event) => change("kind", event.target.value as PartnerKind)}
              >
                <option value="PF">Profissional independente</option>
                <option value="PJ">Empresa ou consultoria</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              {draft.kind === "PJ" ? "Nome fantasia fictício" : "Nome profissional fictício"}
              <input
                className={field}
                value={draft.name}
                onChange={(event) => change("name", event.target.value)}
                maxLength={90}
                required
                pattern=".*\S.*"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Serviço oferecido
              <input
                className={field}
                value={draft.title}
                onChange={(event) => change("title", event.target.value)}
                maxLength={90}
                required
                pattern=".*\S.*"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Área ou especialidade
              <input
                className={field}
                value={draft.area}
                onChange={(event) => change("area", event.target.value)}
                maxLength={90}
                required
                pattern=".*\S.*"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Frente da oferta
              <select
                className={field}
                value={draft.front}
                onChange={(event) => change("front", event.target.value as PartnerFront)}
              >
                {partnerFronts.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Modalidade de atendimento
              <select
                className={field}
                value={draft.modality}
                onChange={(event) => change("modality", event.target.value)}
              >
                <option>Híbrido</option>
                <option>Online</option>
                <option>Presencial</option>
              </select>
            </label>
          </div>
          <label className="grid gap-1 text-sm font-medium">
            O que a empresa recebe?
            <textarea
              className={field + " py-2"}
              rows={3}
              value={draft.outcome}
              required
              maxLength={240}
              onChange={(event) => change("outcome", event.target.value)}
            />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.requiresCredential}
              onChange={(event) => change("requiresCredential", event.target.checked)}
            />{" "}
            Simular exigência de credencial para esta oferta
          </label>
          <Button
            type="submit"
            disabled={!offer.name || !offer.title || !offer.area || !offer.outcome}
          >
            Revisar prévia pública
          </Button>
        </form>
      )}
      {role === "Parceiro" && preview && (
        <section className="max-w-3xl space-y-3" aria-label="Prévia pública">
          <h4 ref={stepFocus} tabIndex={-1} className="font-semibold">
            Confira a apresentação pública
          </h4>
          <OfferCard offer={offer} />
          <p className="text-sm text-muted-foreground">
            Ao enviar, você autoriza estes campos no catálogo desta visita após aprovação e
            publicação.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setPreview(false)}>
              Voltar e editar
            </Button>
            <Button type="button" onClick={sendForReview}>
              Enviar oferta fictícia à curadoria
            </Button>
          </div>
        </section>
      )}
      {application && (
        <div className="space-y-3 rounded-xl border bg-background p-4">
          <h4
            ref={editing || preview ? undefined : stepFocus}
            tabIndex={-1}
            className="font-semibold"
          >
            {statusLabels[application.status]}
          </h4>
          <p>{application.history?.map((step) => statusLabels[step]).join(" → ")}</p>
          <p>
            {application.profile?.name} · {application.offer.title} · {application.offer.outcome}
          </p>
          {role === "Gestão IFT" && (
            <>
              <p className="text-sm text-muted-foreground">
                {application.offer.verifiedBy
                  ? "Profissional habilitado no ensaio · " + application.offer.verifiedBy
                  : application.requiresCredential
                    ? "Credencial exigida para esta oferta"
                    : "Sem credencial específica no ensaio"}
              </p>
              {status === "submitted" &&
                application.requiresCredential &&
                application.offer.kind === "PJ" && (
                  <label>
                    Pessoa habilitada para esta oferta
                    <select
                      className={field}
                      value={person}
                      onChange={(e) => {
                        setPerson(e.target.value);
                        setConfirmed(false);
                      }}
                    >
                      <option value="">Escolher profissional fictício</option>
                      <option>Profissional A</option>
                      <option>Profissional B</option>
                    </select>
                  </label>
                )}
              {status === "submitted" && application.requiresCredential && (
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(event) => setConfirmed(event.target.checked)}
                  />{" "}
                  Simular credencial válida e compatível
                </label>
              )}
              <div className="flex flex-wrap gap-2">
                {status === "submitted" && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        onChange(reviewDemoApplication(application, "request-changes"))
                      }
                    >
                      Solicitar ajustes
                    </Button>
                    <Button
                      type="button"
                      disabled={
                        application.requiresCredential &&
                        (!confirmed || (application.offer.kind === "PJ" && !person))
                      }
                      onClick={() =>
                        onChange(reviewDemoApplication(application, "approve", confirmed, person))
                      }
                    >
                      Aprovar oferta
                    </Button>
                  </>
                )}
                {status === "approved" && (
                  <Button
                    type="button"
                    onClick={() => onChange(reviewDemoApplication(application, "publish"))}
                  >
                    Publicar no catálogo do ensaio
                  </Button>
                )}
                {status === "published" && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => onChange(reviewDemoApplication(application, "suspend"))}
                  >
                    Suspender oferta
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}

export function PartnershipTerms() {
  const [category, setCategory] = useState<keyof typeof categories>("general");
  return (
    <InstructionalDialog
      label="Ver modelo do termo de parceria"
      title="Condições para integrar a Rede"
      icon={BookOpen}
      eyebrow="Minuta em revisão"
    >
      <LearningPanel title="Escopo e responsabilidade" icon={ClipboardList}>
        <p>
          A proposta identifica o contratante, o prestador, o serviço, o entregável e, quando
          aplicável, o profissional responsável.
        </p>
      </LearningPanel>
      <LearningPanel title="Curadoria e privacidade" icon={BadgeCheck}>
        <p>
          A curadoria verifica a oferta. O parceiro revisa o perfil público e recebe somente o
          escopo autorizado da solicitação.
        </p>
      </LearningPanel>
      <LearningPanel title="Condições comerciais" icon={Compass}>
        <label className="grid gap-1">
          Natureza do serviço
          <select
            value={category}
            className={field}
            onChange={(e) => setCategory(e.target.value as keyof typeof categories)}
          >
            <option value="general">Serviço ou produto</option>
            <option value="regulated">Atividade regulada</option>
            <option value="psychology">Encaminhamento em psicologia</option>
          </select>
        </label>
        <p role="status">{categories[category]}</p>
        {category === "general" && (
          <p>
            Faixa proposta de 9% a 18% do valor do contrato elegível conforme categoria e termo
            validado. A VitalOS cobraria do parceiro pela gestão documental e operacional, sem
            influência na seleção. Em cancelamentos, a gestão recalcula a parcela executada e
            estorna o excedente.
          </p>
        )}
        <p>
          Serviços regulados exigem análise da atividade e das regras profissionais. Encaminhamento
          remunerado em psicologia é vedado e fica excluído. Cobrança desativada até aprovação
          comercial e ética aplicável.
        </p>
      </LearningPanel>
    </InstructionalDialog>
  );
}
