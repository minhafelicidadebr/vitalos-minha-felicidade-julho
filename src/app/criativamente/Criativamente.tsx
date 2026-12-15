import { useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Check,
  Clipboard,
  Download,
  ExternalLink,
  Gift,
  Info,
  ListChecks,
  ScanSearch,
  ShieldCheck,
} from "lucide-react";
import labPhoto from "@/assets/criativamente-hero.webp";
import {
  InstructionalDialog as LabDialog,
  LearningPanel,
} from "@/components/ui/InstructionalDialog";
import {
  communicationBrief,
  benefitDestinations,
  decisionSections,
  evidence,
  proposalLabels,
  recommend,
  scheduleNote,
  scheduleOptions,
  themes,
  type BenefitDestination,
  type DecisionDocument,
  type Proposal,
  type ScheduleAvailability,
  type ThemeId,
} from "./decision";
import { SectorMovement } from "./SectorMovement";
import { CampaignStudio } from "./CampaignStudio";
import { BenefitHandoff } from "./BenefitHandoff";
import { ActionHandoff } from "./ActionHandoff";
import "./criativamente.css";

const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50";
const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/35 px-4 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50";
const card = "min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-7";
const field =
  "block w-full rounded-xl border border-border bg-background p-3 text-foreground focus-visible:outline-2 focus-visible:outline-primary";

const draftFields = [
  { key: "title", label: "Título" },
  { key: "description", label: "Decisão e condições" },
  { key: "audience", label: "Público" },
  { key: "owner", label: "Responsável (função)" },
  { key: "timing", label: "Momento de revisão" },
  { key: "resources", label: "Recursos e condições" },
  { key: "caution", label: "Cuidado antes de agir" },
  { key: "measure", label: "Como acompanhar" },
] as const;

export function Criativamente({
  vitrineHref = "/vitrine",
  actionHref = "/plano-acao",
}: { vitrineHref?: string; actionHref?: string } = {}) {
  const [theme, setTheme] = useState<ThemeId>("voice");
  const [destination, setDestination] = useState<BenefitDestination>("team");
  const [schedule, setSchedule] = useState<ScheduleAvailability>("unknown");
  const [protectedReading, setProtectedReading] = useState(false);
  const [proposalsOpened, setProposalsOpened] = useState(false);
  const [draft, setDraft] = useState<Proposal | null>(null);
  const [approved, setApproved] = useState<DecisionDocument | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [quiz, setQuiz] = useState(false);
  const [brief, setBrief] = useState("");
  const comparisonHeading = useRef<HTMLHeadingElement>(null);
  const reviewHeading = useRef<HTMLHeadingElement>(null);
  const contextHeading = useRef<HTMLHeadingElement>(null);
  const comparisonSchedule = theme === "voice" ? schedule : undefined;
  const suggestions = recommend(
    theme,
    protectedReading ? "protected" : "demo",
    destination,
    comparisonSchedule,
  );
  const context = themes[theme];

  function changeContext(next: ThemeId, protect: boolean) {
    setTheme(next);
    setProtectedReading(protect);
    setProposalsOpened(false);
    setDraft(null);
    setApproved(null);
    setBrief("");
    setMessage("");
  }

  async function exportPdf() {
    if (!approved || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const { renderCriativamentePdf, vitalosPdfLogo } = await import("./pdf");
      const logo = await fetch(vitalosPdfLogo);
      if (!logo.ok) throw new Error("Marca VitalOS indisponível");
      renderCriativamentePdf(approved, new Uint8Array(await logo.arrayBuffer())).save(
        "vitalos-criativamente-demonstracao.pdf",
      );
      setMessage("PDF da versão aprovada enviado para download.");
    } catch {
      setMessage(
        "O PDF não pôde ser gerado. A versão aprovada está disponível para tentar de novo.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div id="criativamente" className="space-y-6 text-foreground">
      <header className="criativamente-hero relative isolate overflow-hidden rounded-[1.75rem] border border-amber-300/25 bg-[#0b1914] text-white">
        <img className="criativamente-photo" src={labPhoto} alt="" fetchPriority="high" />
        <span className="criativamente-light" aria-hidden />
        <div className="criativamente-intro relative space-y-4 p-6 sm:p-10">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-amber-200">
            <BrainCircuit aria-hidden size={18} /> Laboratório de decisões
          </span>
          <h1
            className="font-serif text-[clamp(2.2rem,8vw,4.5rem)] leading-[1.05] tracking-tight"
            aria-label="Criativamente"
          >
            Criativa<span className="text-amber-200">MENTE</span>
          </h1>
          <p className="max-w-[28rem] text-base leading-relaxed text-emerald-50/90 sm:text-lg">
            Da escuta da equipe a uma ação que você consegue explicar e acompanhar.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={primary}
              onClick={() => contextHeading.current?.focus()}
            >
              Começar com uma prioridade <ArrowRight aria-hidden size={16} />
            </button>
            <LabDialog
              label="Por que isso importa?"
              title="Da leitura à decisão"
              icon={BrainCircuit}
            >
              <LearningPanel icon={ScanSearch} title="O que uma leitura coletiva permite">
                <p>
                  Uma leitura coletiva ajuda a escolher o que investigar. Compare uma oportunidade
                  de aprendizagem com uma mudança no trabalho e planeje como acompanhar a escolha.
                </p>
              </LearningPanel>
              <LearningPanel icon={ListChecks} title="Experimente interpretar um sinal">
                <p>
                  Um turno participou pouco e tinha menos horários disponíveis. O que você
                  investigaria primeiro?
                </p>
                <button
                  className={secondary}
                  type="button"
                  aria-expanded={quiz}
                  onClick={() => setQuiz(!quiz)}
                >
                  Conferir o raciocínio
                </button>
                {quiz && (
                  <p role="status" className="border-l-2 border-primary/55 pl-3">
                    Confira os horários e as oportunidades disponíveis. Isso ajuda a avaliar uma
                    barreira de acesso antes de interpretar a adesão.
                  </p>
                )}
              </LearningPanel>
            </LabDialog>
            <LabDialog label="Como funciona?" title="Da prioridade ao PDF" icon={ListChecks}>
              <ol className="grid gap-2">
                <li>
                  <LearningPanel icon={ScanSearch} title="1. Entenda o sinal">
                    <p>Escolha um cenário e confira a origem do sinal.</p>
                  </LearningPanel>
                </li>
                <li>
                  <LearningPanel icon={BookOpen} title="2. Compare as opções">
                    <p>Abra o estudo e confira como ele ajuda a interpretar a proposta.</p>
                  </LearningPanel>
                </li>
                <li>
                  <LearningPanel icon={Download} title="3. Revise e exporte">
                    <p>Edite a decisão, aprove a prévia e baixe o PDF.</p>
                  </LearningPanel>
                </li>
              </ol>
              <p className="text-sm text-muted-foreground">
                Esta edição usa cenários fictícios e recomendações curadas.
              </p>
            </LabDialog>
          </div>
        </div>
      </header>

      <nav aria-label="Etapas do laboratório" className="grid gap-2 text-sm sm:grid-cols-3">
        {["Entender o sinal", "Comparar opções", "Revisar e exportar"].map((name, index) => (
          <div
            key={name}
            aria-current={(draft ? 2 : proposalsOpened ? 1 : 0) === index ? "step" : undefined}
            className="rounded-xl border border-border px-4 py-3 aria-[current=step]:border-primary/55 aria-[current=step]:bg-primary/10"
          >
            <span className="mr-2 font-bold text-primary">{index + 1}</span>
            {name}
          </div>
        ))}
      </nav>

      <section className={card}>
        <h2 tabIndex={-1} ref={contextHeading} className="scroll-mt-24 font-serif text-2xl">
          Qual prioridade vamos explorar?
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-semibold">
            Tema
            <select
              className={field}
              disabled={busy}
              value={theme}
              onChange={(event) => changeContext(event.target.value as ThemeId, protectedReading)}
            >
              {(Object.keys(themes) as ThemeId[]).map((id) => (
                <option key={id} value={id}>
                  {themes[id].lens} · {themes[id].name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm font-semibold">
            Contexto da demonstração
            <select
              className={field}
              disabled={busy}
              value={protectedReading ? "protected" : "demo"}
              onChange={(event) => changeContext(theme, event.target.value === "protected")}
            >
              <option value="demo">Cenário fictício disponível</option>
              <option value="protected">Simular leitura protegida</option>
            </select>
          </label>
          {theme === "voice" && !protectedReading && (
            <label className="space-y-1 text-sm font-semibold">
              Destino do benefício
              <select
                className={field}
                value={destination}
                disabled={busy}
                onChange={(event) => {
                  setDestination(event.target.value as BenefitDestination);
                  if (draft?.kind === "benefit") {
                    setDraft(null);
                    setApproved(null);
                    setBrief("");
                    setMessage("");
                    requestAnimationFrame(() => comparisonHeading.current?.focus());
                  }
                }}
              >
                {(Object.keys(benefitDestinations) as BenefitDestination[]).map((id) => (
                  <option value={id} key={id}>
                    {benefitDestinations[id]}
                  </option>
                ))}
              </select>
            </label>
          )}
          {theme === "voice" && !protectedReading && (
            <label className="space-y-1 text-sm font-semibold">
              Horário acessível para o benefício
              <select
                className={field}
                value={schedule}
                disabled={busy}
                onChange={(event) => {
                  setSchedule(event.target.value as ScheduleAvailability);
                  if (draft?.kind === "benefit") {
                    setDraft(null);
                    setApproved(null);
                    setBrief("");
                    setMessage("");
                  } else if (approved) {
                    setApproved(null);
                    setBrief("");
                    setMessage(
                      "A condição de acesso mudou. Revise a prévia antes de aprovar novamente.",
                    );
                  }
                }}
              >
                {(Object.keys(scheduleOptions) as ScheduleAvailability[]).map((id) => (
                  <option key={id} value={id}>
                    {scheduleOptions[id]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className="mt-4 rounded-xl border border-border bg-background p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            {protectedReading
              ? "Estado protegido · simulação"
              : context.lens + " · Cenário fictício"}
          </p>
          <p className="mt-2">
            {protectedReading
              ? "A leitura, as propostas vinculadas e a exportação ficam indisponíveis para este recorte."
              : context.signal}
          </p>
        </div>
        <button
          type="button"
          className={primary + " mt-4"}
          disabled={protectedReading}
          onClick={() => {
            setProposalsOpened(true);
            requestAnimationFrame(() => comparisonHeading.current?.focus());
          }}
        >
          Comparar opções <ArrowRight aria-hidden size={16} />
        </button>
      </section>

      {proposalsOpened && suggestions.length > 0 && (
        <section className="space-y-3">
          <h2 ref={comparisonHeading} tabIndex={-1} className="scroll-mt-24 font-serif text-2xl">
            O que a equipe pode experimentar?
          </h2>
          <div className="grid gap-3 md:grid-cols-2">
            {suggestions.map((proposal) => {
              const Icon = proposal.kind === "benefit" ? Gift : ListChecks;
              return (
                <article
                  key={proposal.kind}
                  className={card + " flex flex-col gap-4 border-t-2 border-t-primary/65"}
                >
                  <header className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                      <Icon aria-hidden size={21} />
                    </span>
                    <div>
                      <p className="mb-1 text-xs font-semibold text-primary">
                        {proposalLabels[proposal.kind]}
                      </p>
                      <h3 className="font-serif text-xl leading-tight sm:text-2xl">
                        {proposal.title}
                      </h3>
                    </div>
                  </header>
                  <p className="leading-relaxed text-muted-foreground">{proposal.description}</p>
                  <dl className="grid gap-3 rounded-xl border border-border bg-background/70 p-4 text-sm">
                    <div>
                      <dt className="font-semibold">Para quem</dt>
                      <dd className="mt-1 text-muted-foreground">{proposal.audience}</dd>
                    </div>
                    <div className="border-t border-border pt-3">
                      <dt className="font-semibold">Quando revisar</dt>
                      <dd className="mt-1 text-muted-foreground">{proposal.timing}</dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-4">
                    <button
                      type="button"
                      disabled={busy}
                      className={primary}
                      onClick={() => {
                        setDraft({ ...proposal });
                        setApproved(null);
                        setMessage("");
                        requestAnimationFrame(() => reviewHeading.current?.focus());
                      }}
                    >
                      Preparar proposta
                    </button>
                    <LabDialog label="Por que esta proposta?" title={proposal.title} icon={Icon}>
                      <LearningPanel icon={ScanSearch} title="O sinal observado">
                        <p>{context.signal}</p>
                      </LearningPanel>
                      {proposal.kind === "benefit" && comparisonSchedule && (
                        <LearningPanel icon={ListChecks} title="O que orientou esta proposta">
                          <p>{scheduleNote(comparisonSchedule)}</p>
                        </LearningPanel>
                      )}
                      {theme === "voice" ? (
                        <>
                          <LearningPanel icon={BookOpen} title="O que o estudo observou">
                            <p className="font-semibold text-card-foreground">{evidence.name}</p>
                            <p>{evidence.finding}</p>
                          </LearningPanel>
                          <LearningPanel
                            icon={ShieldCheck}
                            title="O que ainda precisa ser verificado"
                          >
                            <p>{evidence.limit}</p>
                          </LearningPanel>
                          <a
                            className={primary + " w-full sm:w-auto"}
                            href={evidence.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <ExternalLink aria-hidden size={16} /> Consultar o estudo original
                          </a>
                        </>
                      ) : (
                        <LearningPanel icon={ShieldCheck} title="Antes de propor uma intervenção">
                          <p>
                            O próximo passo é ouvir a equipe. A ligação a uma intervenção específica
                            ainda requer curadoria científica.
                          </p>
                        </LearningPanel>
                      )}
                    </LabDialog>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {draft && !protectedReading && (
        <section className={card + " space-y-4"}>
          <h2 ref={reviewHeading} tabIndex={-1} className="scroll-mt-24 font-serif text-2xl">
            Revise a proposta
          </h2>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (draftFields.some(({ key }) => !draft[key].trim())) {
                setMessage("Preencha todos os campos para aprovar a prévia.");
                return;
              }
              const document = {
                theme,
                proposal: { ...draft },
                approvedOn: new Date().toISOString(),
                schedule: comparisonSchedule,
              };
              setApproved(document);
              setBrief(communicationBrief(document));
              setMessage("Prévia aprovada. O PDF corresponde a esta versão.");
            }}
          >
            {draftFields.map(({ key, label }) => (
              <label
                key={key}
                className={
                  "space-y-1 text-sm font-semibold " +
                  (key === "description" || key === "measure" ? "sm:col-span-2" : "")
                }
              >
                {label}
                <textarea
                  className={field}
                  rows={key === "description" || key === "measure" ? 3 : 1}
                  required
                  disabled={busy}
                  maxLength={key === "description" || key === "measure" ? 650 : 120}
                  value={draft[key]}
                  onChange={(event) => {
                    setDraft({ ...draft, [key]: event.target.value });
                    setApproved(null);
                    setMessage("");
                  }}
                />
              </label>
            ))}
            <div className="sm:col-span-2">
              <h3 className="mb-2 font-serif text-xl">Prévia do documento</h3>
              <div className="rounded-2xl border border-primary/40 bg-background p-4">
                <header className="space-y-2 rounded-xl bg-[#0b3026] p-4 text-emerald-50">
                  <img
                    src="/brand/vitalos/vitalos-logo-horizontal-on-dark.png"
                    alt="VitalOS"
                    className="h-10 w-auto max-w-full object-contain"
                  />
                  <p className="text-xs font-semibold text-amber-200">
                    Decisão revisada · Demonstração
                  </p>
                </header>
                <h4 className="my-3 break-words font-serif text-2xl">{draft.title}</h4>
                <dl className="grid gap-3 sm:grid-cols-2">
                  {decisionSections({
                    theme,
                    proposal: draft,
                    approvedOn: "",
                    schedule: comparisonSchedule,
                  }).map(({ label, body }) => (
                    <div key={label} className="rounded-xl border border-border bg-card p-3">
                      <dt className="font-semibold">{label}</dt>
                      <dd className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                        {body}
                      </dd>
                    </div>
                  ))}
                </dl>
                {theme === "voice" && (
                  <a
                    className={secondary + " mt-4 text-primary"}
                    href={evidence.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Info size={16} aria-hidden /> Clique aqui para ver o artigo científico
                  </a>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <button className={primary} type="submit" disabled={!!approved || busy}>
                <Check aria-hidden size={16} /> Aprovar prévia
              </button>
              <button
                className={secondary}
                type="button"
                disabled={!approved || busy}
                onClick={exportPdf}
              >
                <Download aria-hidden size={16} />
                {busy ? "Gerando PDF…" : "Baixar PDF aprovado"}
              </button>
            </div>
          </form>
          <p className="text-sm text-primary" role="status">
            {message}
          </p>
          {approved?.proposal.kind === "benefit" && approved.schedule === "confirmed" && (
            <BenefitHandoff document={approved} destination={destination} href={vitrineHref} />
          )}
          {approved?.proposal.kind === "action" && (
            <ActionHandoff document={approved} href={actionHref} />
          )}
          {approved && (
            <details className="rounded-xl border border-border bg-background p-4">
              <summary className="min-h-8 cursor-pointer font-semibold">
                Preparar comunicação
              </summary>
              <div className="my-3">
                <CampaignStudio key={approved.approvedOn} document={approved} />
              </div>
              <p className="my-2 text-sm text-muted-foreground">
                Roteiro editável para criar uma apresentação. Use as informações autorizadas para o
                público da campanha.
              </p>
              <textarea
                className={field + " mb-3 text-sm"}
                aria-label="Briefing da apresentação"
                rows={7}
                value={brief}
                onChange={(event) => setBrief(event.target.value)}
              />
              <button
                type="button"
                className={secondary}
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(brief);
                    setMessage("Briefing copiado.");
                  } catch {
                    setMessage("Selecione o texto do briefing para copiá-lo.");
                  }
                }}
              >
                <Clipboard aria-hidden size={16} /> Copiar briefing
              </button>
              <a
                className={secondary + " ml-0 mt-2 sm:ml-2 sm:mt-0"}
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(brief)}`}
                download="criativamente-briefing.txt"
              >
                <Download aria-hidden size={16} /> Baixar briefing
              </a>
              <div className="mt-4 border-t border-border pt-3 text-sm">
                <h3 className="font-semibold">Onde montar a apresentação</h3>
                <ul className="mt-2 space-y-2 text-muted-foreground">
                  <li>
                    <a
                      className="text-primary underline"
                      href="https://www.libreoffice.org/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      LibreOffice Impress
                    </a>
                    {" · Gratuito, pode ser usado localmente."}
                  </li>
                  <li>
                    <a
                      className="text-primary underline"
                      href="https://workspace.google.com/intl/pt-BR/products/slides/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Google Slides
                    </a>
                    {" · Opção para edição compartilhada em uma conta autorizada."}
                  </li>
                  <li>
                    <a
                      className="text-primary underline"
                      href="https://www.canva.com/pricing/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Canva Pro
                    </a>
                    {" · Plano pago para uso de recursos de marca e modelos."}
                  </li>
                </ul>
              </div>
            </details>
          )}
        </section>
      )}
      {!protectedReading && <SectorMovement />}
    </div>
  );
}
