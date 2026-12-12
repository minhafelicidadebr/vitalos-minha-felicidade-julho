import { NetworkDesk } from "./NetworkDesk";
import { educationalReference, context, type Ticket } from "./network-requests";
import { useState } from "react";
import { BadgeCheck, BookOpen, ClipboardList, Compass, Info } from "lucide-react";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import {
  partnerFronts,
  referenceOffers,
  type PartnerFront,
  type PartnerOffer,
} from "./partner-network-demo";

const modes = [
  {
    id: "assisted",
    title: "Assinar com co-atuação do IFT",
    summary: "Sua equipe e o Instituto Felicidade para Todos trabalham juntos.",
    scope:
      "O IFT prepara e acompanha as etapas contratadas. Sua equipe fornece contexto, decide e valida as entregas.",
    price: "Licença, horas técnicas do IFT e complementos separados.",
  },
  {
    id: "platform",
    title: "Assinar e gerir com a própria equipe",
    summary: "Seus profissionais conduzem o ciclo.",
    scope:
      "A VitalOS oferece a plataforma e suporte de uso. Peça um complemento especializado quando precisar.",
    price: "Licença SaaS e eventuais complementos discriminados.",
  },
] as const;

const stages = partnerFronts;
type Stage = PartnerFront;
type Mode = (typeof modes)[number]["id"];

const supportLevels = ["Orientação", "Coexecução", "Condução acompanhada"] as const;
type Support = (typeof supportLevels)[number];
const stageGuide: Record<
  Stage,
  { purpose: string; example: string; outcomes: readonly [string, string, string] }
> = {
  Mensurar: {
    purpose:
      "Escolha como a organização vai reconhecer e avaliar fatores do trabalho que podem afetar o bem-estar.",
    example:
      "Ex.: mapear autonomia, apoio da liderança e previsibilidade das tarefas combinando instrumento, conversa e observação do trabalho.",
    outcomes: [
      "Roteiro de escuta e checklist de prontidão.",
      "Observação e escuta com a equipe, com revisão técnica dos achados.",
      "Condução do escopo pactuado e devolução técnica documentada.",
    ],
  },
  Educar: {
    purpose:
      "Prepare quem participa da prevenção para reconhecer fatores de risco e agir no seu papel.",
    example:
      "Ex.: preparar lideranças para acolher sugestões, responder por um canal combinado e dar retorno à equipe.",
    outcomes: [
      "Guia por papel e prática de aplicação.",
      "Oficina facilitada com exercício e feedback.",
      "Trilha por papel com oficina, aplicação e revisão da aprendizagem.",
    ],
  },
  Transformar: {
    purpose: "Escolha e implemente medidas sobre as condições de trabalho identificadas.",
    example:
      "Ex.: redesenhar a distribuição de tarefas após ouvir a equipe e testar a mudança por um período combinado.",
    outcomes: [
      "Modelo de medida, responsável, prazo e indicador.",
      "Oficina para pactuar medidas e evidências de execução.",
      "Acompanhamento da implantação e dos ajustes no escopo pactuado.",
    ],
  },
  Evoluir: {
    purpose:
      "Revise a execução e a eficácia das medidas, registre a decisão e dê retorno à equipe.",
    example:
      "Ex.: revisar com a equipe se a nova distribuição de tarefas foi executada e o que precisa ser ajustado.",
    outcomes: [
      "Roteiro de revisão e devolutiva.",
      "Reunião de revisão apoiada com evidências autorizadas.",
      "Ciclo acompanhado de verificação, registro e devolutiva.",
    ],
  },
};

type Draft = {
  mode: (typeof modes)[number];
  fronts: { stage: Stage; outcome: string; support: string; profiles: PartnerOffer[] }[];
  scope: string;
};

const fieldClass =
  "min-h-11 w-full rounded-lg border border-border bg-background px-3 text-foreground";

export function PartnerServicePreview({
  offers = referenceOffers,
  tickets,
  update,
}: {
  offers?: readonly PartnerOffer[];
  tickets: Ticket[];
  update: (tickets: Ticket[]) => void;
}) {
  const [mode, setMode] = useState<Mode>("assisted");
  const [selection, setSelection] = useState<Partial<Record<Stage, Support>>>({
    Mensurar: "Orientação",
  });
  const [scope, setScope] = useState("Uma unidade");
  const [specialistIds, setSpecialistIds] = useState<string[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const selected = stages.filter((stage) => selection[stage]);
  const matches = offers.filter((offer) => selected.includes(offer.front));

  return (
    <section
      aria-labelledby="partner-preview-title"
      className="overflow-hidden rounded-2xl border border-border bg-card"
    >
      <header className="space-y-3 border-t-4 border-[#bf9042] bg-[#102e24] p-5 text-white sm:p-8">
        <p className="text-sm font-semibold text-[#f2cd87]">
          Rede de Especialistas · Ensaio com perfis fictícios
        </p>
        <h3 id="partner-preview-title" className="font-serif text-3xl sm:text-4xl">
          Que apoio sua organização precisa?
        </h3>
        <p className="max-w-2xl text-white/90">
          Compare o trabalho da sua equipe com o apoio do IFT ou de parceiros e monte uma minuta
          para discutir o escopo.
        </p>
      </header>
      <div className="space-y-2 p-5 sm:px-8">
        <h4 className="font-semibold">O que o IFT pode fazer em cada ciclo?</h4>
        <p>
          Escopos para discussão. Confirme a disponibilidade dos instrumentos e as permissões antes
          de aplicar.
        </p>
        {[
          "Q1 · Preparar a avaliação das condições de trabalho com instrumentos, escuta e observação quando aplicável. Entrega: plano de prevenção para revisão técnica.",
          "Q2 · Planejar a escuta de bem-estar e governança. FIB-T em piloto condicionado à habilitação. Entrega: roteiro de prioridades.",
          "Q3 · Facilitar uma oficina de engajamento e vitalidade com PERMA-V. Entrega demonstrativa: plano de práticas.",
          "Q4 · Explorar forças VIA em equipe. Entrega demonstrativa: acordo de aplicação no trabalho.",
          "Q5 · Organizar evidências para a síntese ESG. Entrega proposta: relatório para revisão, sem certificação automática.",
        ].map((row) => (
          <p className="text-sm" key={row}>
            {row}
          </p>
        ))}
      </div>
      <form
        className="space-y-6 p-5 sm:p-8"
        onSubmit={(event) => {
          event.preventDefault();
          const option = modes.find((item) => item.id === mode) ?? modes[0];
          if (!selected.length) return;
          setDraft({
            mode: option,
            scope,
            fronts: selected.map((stage) => {
              const support = selection[stage] ?? supportLevels[0];
              const profiles = matches.filter(
                (item) => specialistIds.includes(item.id) && item.front === stage,
              );
              return {
                stage,
                support: mode === "platform" ? "Execução pela organização" : support,
                outcome:
                  mode === "platform"
                    ? stageGuide[stage].outcomes[0]
                    : stageGuide[stage].outcomes[supportLevels.indexOf(support)],
                profiles,
              };
            }),
          });
        }}
      >
        <fieldset className="space-y-3">
          <legend className="font-semibold">1. Escolha como operar</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {modes.map((option) => (
              <label
                key={option.id}
                className="flex min-w-0 cursor-pointer gap-3 rounded-xl border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
              >
                <input
                  type="radio"
                  name="rede-modalidade"
                  checked={mode === option.id}
                  onChange={() => {
                    setMode(option.id);
                    setSpecialistIds([]);
                    setDraft(null);
                  }}
                  className="mt-1 self-start"
                />
                <span>
                  <strong className="block">{option.title}</strong>
                  <span className="mt-1 block text-sm font-medium">{option.summary}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{option.scope}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="space-y-4">
          <legend className="mb-3 font-semibold">2. O que você quer fazer?</legend>
          <p className="text-sm text-muted-foreground">
            Selecione as frentes necessárias. Você pode combinar uma ou várias. Em cada uma, escolha
            o entregável desejado. A gestão da VitalOS pode buscar um especialista complementar nos
            dois planos.
          </p>
          {mode !== "platform" && (
            <p className="text-sm">
              Orientação: sua equipe executa com um roteiro. Coexecução: a equipe e o especialista
              dividem tarefas. Condução acompanhada: o especialista conduz o escopo pactuado com
              participação e aceite da organização.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {stages.map((stage) => {
              const guide = stageGuide[stage];
              const support = selection[stage];
              return (
                <div key={stage} className="min-w-0 space-y-3 rounded-xl border p-4">
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
                    <input
                      type="checkbox"
                      checked={Boolean(support)}
                      onChange={(event) => {
                        setSelection({
                          ...selection,
                          [stage]: event.target.checked ? supportLevels[0] : undefined,
                        });
                        if (!event.target.checked) {
                          const remaining = selected.filter((item) => item !== stage);
                          setSpecialistIds((ids) =>
                            ids.filter((id) =>
                              offers.some(
                                (item) => item.id === id && remaining.includes(item.front),
                              ),
                            ),
                          );
                        }
                        setDraft(null);
                      }}
                    />
                    {stage}
                  </label>
                  <p className="text-sm text-muted-foreground">{guide.purpose}</p>
                  <InstructionalDialog
                    label={`Ver exemplo de ${stage}`}
                    title={`${stage}: o que acontece nesta etapa?`}
                    icon={Info}
                    eyebrow="Exemplo aplicado"
                  >
                    <LearningPanel icon={Compass} title="O que a organização faz">
                      <p>{guide.example}</p>
                    </LearningPanel>
                    <LearningPanel icon={ClipboardList} title="O que pode entrar no escopo">
                      <p>{guide.outcomes[supportLevels.indexOf(support ?? "Orientação")]}</p>
                    </LearningPanel>
                    <LearningPanel icon={BadgeCheck} title="O que a proposta deve esclarecer">
                      <p>
                        Atividades, entregável, participação da equipe, responsável e limite do
                        apoio contratado.
                      </p>
                    </LearningPanel>
                  </InstructionalDialog>
                  {support && mode !== "platform" && (
                    <label className="block space-y-1 text-sm">
                      <span>Como o IFT participa em {stage}?</span>
                      <select
                        className={fieldClass}
                        value={support}
                        onChange={(event) => {
                          const value = supportLevels.find((level) => level === event.target.value);
                          if (value) setSelection({ ...selection, [stage]: value });
                          setDraft(null);
                        }}
                      >
                        {supportLevels.map((level) => (
                          <option key={level}>{level}</option>
                        ))}
                      </select>
                      <span className="block text-muted-foreground" aria-live="polite">
                        {guide.outcomes[supportLevels.indexOf(support)]}
                      </span>
                    </label>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <InstructionalDialog
              label="Como funciona a contratação?"
              title="Escolha o formato de apoio para cada frente"
              icon={Info}
              eyebrow="Modelo de contratação"
            >
              <p className="text-sm">
                A escolha define quem faz o trabalho e o que entra na proposta. Você pode usar
                formatos diferentes em cada frente.
              </p>
              {supportLevels.map((level, index) => (
                <LearningPanel
                  key={level}
                  icon={index === 0 ? Compass : index === 1 ? ClipboardList : BadgeCheck}
                  title={level}
                >
                  <p>
                    {
                      [
                        "O especialista orienta e entrega um roteiro. Sua equipe aplica.",
                        "O especialista e sua equipe dividem as tarefas e revisam juntos o resultado.",
                        "O especialista conduz as etapas previstas no escopo, com decisões e aprovações da organização.",
                      ][index]
                    }
                  </p>
                </LearningPanel>
              ))}
              <LearningPanel icon={BadgeCheck} title="Você revisa antes de contratar">
                <p>
                  A minuta reúne frentes, participação, entregáveis e perfis escolhidos. Preço,
                  prazo e responsabilidades são definidos em proposta formal.
                </p>
              </LearningPanel>
            </InstructionalDialog>
            <p className="text-sm text-muted-foreground">
              A janela explica o que muda na prática em cada formato.
            </p>
          </div>
          <label className="block space-y-1 text-sm font-medium">
            <span>Escopo do exemplo</span>
            <select
              className={fieldClass}
              value={scope}
              onChange={(event) => {
                setScope(event.target.value);
                setDraft(null);
              }}
            >
              <option>Uma unidade</option>
              <option>Várias unidades</option>
            </select>
          </label>
        </fieldset>
        {selected.length > 0 && (
          <fieldset className="space-y-3">
            <legend className="font-semibold">3. Quer complementar o escopo?</legend>
            <p className="text-sm text-muted-foreground">
              Selecione todas as atuações que gostaria de combinar. Cada preferência entra nas
              frentes compatíveis. A escolha é opcional e depende de confirmação pela gestão.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {matches.map((item) => (
                <article
                  key={item.id}
                  className="flex min-w-0 items-start gap-2 rounded-xl border p-4 has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                    <input
                      aria-label={item.title}
                      type="checkbox"
                      checked={specialistIds.includes(item.id)}
                      onChange={(event) => {
                        const checked = event.target.checked;
                        setSpecialistIds((ids) =>
                          checked ? [...ids, item.id] : ids.filter((id) => id !== item.id),
                        );
                        setDraft(null);
                      }}
                      className="mt-1"
                    />
                    <span className="min-w-0">
                      <strong className="block">{item.title}</strong>
                      <span className="block text-sm font-medium">
                        {item.name} · {item.modality}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {item.outcome}
                      </span>
                      <span className="mt-1 block text-sm">Atua em {item.front}.</span>
                    </span>
                  </label>
                  <InstructionalDialog
                    label={<span className="sr-only">Por que aparece {item.title}</span>}
                    title={item.title}
                    eyebrow="Origem · Escopo escolhido por você"
                    icon={Info}
                    triggerClassName="grid size-11 shrink-0 place-items-center rounded-full border border-border text-primary hover:bg-primary/10 focus-visible:outline focus-visible:outline-2"
                  >
                    <LearningPanel icon={Compass} title="Por que aparece">
                      <p>Você incluiu {item.front}. Esta oferta fictícia atua nessa frente.</p>
                    </LearningPanel>
                    <LearningPanel icon={ClipboardList} title="Entregável e perfil">
                      <p>{item.outcome}</p>
                      <p>
                        {item.name} · {item.area} · {item.modality}
                      </p>
                    </LearningPanel>
                    <LearningPanel icon={BookOpen} title="Como investigar">
                      <p>
                        {context(item.front).source} · {context(item.front).driver} ·{" "}
                        {context(item.front).lens}
                      </p>
                      <p>
                        Sem leitura autorizada. Que mudança você quer observar?{" "}
                        {context(item.front).question} Confirme o entregável com a gestão. As lentes
                        são temas relacionados, sem equivalência de escores ou atribuição técnica.
                      </p>
                    </LearningPanel>
                    {educationalReference(item.id) && (
                      <LearningPanel icon={BookOpen} title="Evidência e limites">
                        <p>
                          Passaporte educativo · RH fictício · Registro v
                          {educationalReference(item.id)?.version} ·{" "}
                          {educationalReference(item.id)?.id}. {educationalReference(item.id)?.text}{" "}
                          A revisão não prevê o efeito nesta equipe.
                        </p>
                        <a
                          className="font-semibold text-primary underline"
                          href="https://doi.org/10.1080/00140139.2017.1303085"
                        >
                          Consultar a revisão de Daniels e colegas
                        </a>
                      </LearningPanel>
                    )}
                    <LearningPanel icon={BadgeCheck} title="O que confirmar">
                      <p>
                        Disponibilidade, escopo, credenciais e responsabilidade técnica aplicável
                        antes de contratar.
                      </p>
                    </LearningPanel>
                  </InstructionalDialog>
                </article>
              ))}
            </div>
          </fieldset>
        )}
        {!selected.length && (
          <p className="text-sm" role="status">
            Escolha ao menos uma frente para montar a minuta.
          </p>
        )}
        <button
          type="submit"
          disabled={!selected.length}
          className="min-h-11 rounded-lg bg-[#153b2e] px-4 py-2 font-semibold text-white hover:bg-[#215240] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-50"
        >
          Montar minuta de ensaio
        </button>
        <div aria-live="polite">
          {draft && (
            <section
              aria-labelledby="partner-draft-title"
              className="space-y-2 rounded-xl border border-border bg-primary/5 p-4"
            >
              <h4 id="partner-draft-title" className="font-serif text-xl">
                Minuta fictícia para conversar sobre o escopo
              </h4>
              <p>
                {draft.mode.title} · {draft.scope}
              </p>
              <ul className="space-y-2">
                {draft.fronts.map((front) => (
                  <li key={front.stage}>
                    <strong>{front.stage}</strong> · {front.support}
                    <span className="block text-sm text-muted-foreground">{front.outcome}</span>
                    <span className="block text-sm">
                      {front.profiles
                        .filter((profile) => offers.includes(profile))
                        .map((profile) => profile.title)
                        .join(" + ") || "Sem complemento"}
                    </span>
                  </li>
                ))}
              </ul>
              <p>
                <b>Composição do preço</b> · {draft.mode.price}
              </p>
              <p className="text-sm text-muted-foreground">
                A minuta é exibida nesta sessão. Contratação, designação e eventual assinatura
                seguem avaliação e proposta formal.
              </p>
              <p>
                Responsáveis: a organização aprova e acompanha.{" "}
                {draft.mode.id === "assisted"
                  ? "O IFT executa o apoio pactuado."
                  : "A equipe própria executa."}{" "}
                A VitalOS coordena a seleção. Parceiros executam apenas o complemento formalizado.
              </p>
            </section>
          )}
        </div>
      </form>
      {draft && (
        <div className="px-5 pb-6 sm:px-8">
          {draft.fronts.some((f) => f.profiles.some((p) => !offers.includes(p))) ? (
            <p role="alert">Oferta suspensa. Refaça a minuta.</p>
          ) : (
            <NetworkDesk
              role="Cliente"
              tickets={tickets}
              update={update}
              ids={draft.fronts.flatMap((f) => f.profiles.map((p) => p.id))}
              scope={[
                draft.mode.title,
                draft.scope,
                ...draft.fronts.map((f) =>
                  [f.stage, f.support, f.outcome, ...f.profiles.map((p) => p.title)].join(" · "),
                ),
              ].join(" / ")}
            />
          )}
        </div>
      )}
    </section>
  );
}
