import { createContext, useContext, useId, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Download,
  Gift,
  Globe2,
  HeartHandshake,
  Leaf,
  Shuffle,
  Users,
} from "lucide-react";
import { InstructionalDialog } from "@/components/ui/InstructionalDialog";

const targets = [
  { id: "self", label: "Para mim", icon: Leaf, title: "Ideia para praticar" },
  { id: "colleague", label: "Para um colega", icon: HeartHandshake, title: "Cartão de gentileza" },
  { id: "family", label: "Para a família", icon: Gift, title: "Pergunta para conversar" },
  { id: "team", label: "Para a equipe", icon: Users, title: "Convite para agir juntos" },
  { id: "community", label: "Para a comunidade", icon: Globe2, title: "Ideia para contribuir" },
] as const;

type Target = (typeof targets)[number]["id"];
export type KindnessTheme = "workload" | "voice" | "reflection";

const suggestions: Record<KindnessTheme, Record<Target, string>> = {
  workload: {
    self: "Quando duas demandas disputarem o mesmo horário, vou descrever o conflito e perguntar qual delas pode mudar de prazo.",
    colleague:
      "Obrigado por avisar quando as duas entregas ficaram para o mesmo horário. Isso nos ajudou a conversar sobre as prioridades antes que alguém precisasse decidir tudo sozinho.",
    family:
      "O que poderíamos combinar quando duas coisas importantes precisam da nossa atenção ao mesmo tempo?",
    team: "Na próxima reunião, vamos escolher um conflito de prioridades e combinar o que pode mudar de prazo, quem decide e quando vamos conferir se a mudança ajudou.",
    community:
      "Antes de oferecer ajuda a uma iniciativa do bairro, vou perguntar qual contribuição cabe no prazo e nos recursos que ela tem.",
  },
  voice: {
    self: "Na próxima sugestão que eu receber, vou combinar quem pode responder e em que dia dou retorno à pessoa que trouxe a ideia.",
    colleague:
      "Obrigado por retomar a sugestão da equipe e explicar o que aconteceu depois. Seu retorno ajudou todo mundo a entender o próximo passo.",
    family:
      "Quando foi que alguém ouviu uma ideia sua e voltou para contar o que fez com ela? Como você se sentiu?",
    team: "Vamos escolher uma sugestão em aberto e combinar quem pode avaliá-la, por qual canal e até quando a equipe terá uma devolutiva.",
    community:
      "Vamos ouvir uma associação do bairro sobre o que ela precisa. Depois, voltaremos para explicar que apoio conseguimos oferecer.",
  },
  reflection: {
    self: "Escolha uma ideia da atividade e complete: quando eu estiver em uma situação parecida, vou experimentar…",
    colleague:
      "Quero reconhecer uma atitude sua que me ajudou. Quando você [conte o que aconteceu], isso fez diferença porque [diga o que mudou para você].",
    family:
      "Que ideia desta atividade lembra algo que já vivemos juntos? O que poderíamos experimentar de outro jeito na próxima vez?",
    team: "Na próxima conversa, vamos escolher uma ideia desta atividade e pensar em uma situação em que ela poderia ajudar a equipe.",
    community:
      "Escolha uma ideia da atividade. Em que situação ela ajudaria uma iniciativa local? Pergunte primeiro o que as pessoas precisam.",
  },
};

const everyday: Record<Target, string> = {
  self: "Hoje vou reservar cinco minutos para fazer com calma uma coisa que costumo fazer no automático. Depois, vou perceber como foi.",
  colleague: suggestions.reflection.colleague,
  family: "O que aconteceu nesta semana que deixou você feliz ou fez você se sentir acolhido?",
  team: "Na próxima conversa da equipe, vamos lembrar de uma atitude que facilitou o trabalho de todos e pensar como repeti-la.",
  community:
    "Vou perguntar a uma iniciativa do bairro de que ajuda ela precisa e escolher uma contribuição que consigo cumprir.",
};

const familyPoems: Record<KindnessTheme, string> = {
  workload:
    "Quando o dia pede tudo,\na mesa nos convida a escolher.\nUm combinado feito juntos\ndá a cada coisa o seu tempo de acontecer.",
  voice:
    "Eu ouvi sua ideia hoje\ne guardei um tempo pra voltar.\nPalavra que encontra resposta\ndá coragem pra gente falar.",
  reflection:
    "O tempo vai depressa,\nmas cabe uma pausa no dia.\nQuando a gente para e escuta,\numa história vira companhia.",
};

const action =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/35 px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50";
const lengthLimit = 420;

export function NextKindness({
  activity,
  theme = "reflection",
  practicePrompt,
  preset,
}: {
  activity?: string;
  theme?: KindnessTheme;
  practicePrompt?: string;
  preset?: { target: Target; title: string; message: string };
}) {
  const fieldId = useId();
  const [selected, setSelected] = useState<Target | undefined>(preset?.target);
  const [drafts, setDrafts] = useState<Partial<Record<Target, string>>>(() =>
    preset ? { [preset.target]: preset.message } : {},
  );
  const [poem, setPoem] = useState(false);
  const [poemDraft, setPoemDraft] = useState<string>();
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [spins, setSpins] = useState(0);
  const choice = targets.find(({ id }) => id === selected);
  const familyAsPoem = selected === "family" && poem;
  const draft = familyAsPoem
    ? (poemDraft ?? familyPoems[theme])
    : selected
      ? (drafts[selected] ?? (activity ? suggestions[theme][selected] : everyday[selected]))
      : "";
  const giftTitle = familyAsPoem ? "Poema para a família" : preset && selected === preset.target ? preset.title : choice?.title;
  const ready = Boolean(draft.trim()) && !/\[[^\]]+\]/.test(draft);

  function choose(id: Target) {
    setSelected(id);
    setStatus("");
  }

  async function download() {
    if (!choice || !giftTitle || !ready || pending) return;
    setPending(true);
    setStatus("");
    try {
      const { createFlorescerGiftPdf } = await import("./florescer-pdf");
      createFlorescerGiftPdf({
        title: giftTitle,
        destination: choice.label,
        activity,
        message: draft.trim(),
      }).save("gesto-do-bem-vitalos.pdf");
      setStatus("Seu PDF está pronto. Você decide se quer compartilhar.");
    } catch {
      setStatus("O PDF não ficou pronto. Você pode selecionar o texto ou tentar de novo.");
    } finally {
      setPending(false);
    }
  }

  return (
    <InstructionalDialog
      label={preset ? "Personalizar presente" : "Escolher um próximo gesto"}
      title="Leve o aprendizado adiante"
      eyebrow="Game da Felicidade"
      icon={Gift}
      triggerClassName={action + " w-full bg-primary/10 text-primary sm:w-auto"}
    >
      <p>
        Escolha para quem é o gesto. Você pode editar a sugestão e guardar o PDF para usar quando
        quiser.
      </p>
      {activity && (
        <p className="break-words text-sm text-muted-foreground">
          Aprendizagem de origem · {activity}
        </p>
      )}
      {practicePrompt && (
        <details className="rounded-xl border border-border px-3 py-1">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
            Relembrar a prática
          </summary>
          <p className="pb-3 text-sm text-muted-foreground">{practicePrompt}</p>
        </details>
      )}
      <div role="group" aria-label="Para quem é o gesto?" className="grid gap-2 sm:grid-cols-2">
        {targets.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            disabled={pending}
            className={
              action +
              " justify-start " +
              (selected === id
                ? "border-primary bg-primary/15 text-primary"
                : "bg-background hover:bg-primary/5")
            }
            aria-pressed={selected === id}
            onClick={() => choose(id)}
          >
            <Icon aria-hidden className="size-4 shrink-0" />
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        className={action}
        disabled={pending}
        onClick={() => {
          const alternatives = targets.filter(({ id }) => id !== selected);
          choose(alternatives[Math.floor(Math.random() * alternatives.length)].id);
          setSpins((count) => count + 1);
        }}
      >
        <Shuffle key={spins} aria-hidden className={spins ? "size-4 motion-safe:animate-spin [animation-duration:400ms] [animation-iteration-count:1]" : "size-4"} />
        Surpreenda-me com uma ideia
      </button>
      <p className="text-xs text-muted-foreground">
        A roleta sugere um gesto da curadoria. Você pode escolher diretamente, editar a ideia ou sair. A participação é gratuita.
      </p>
      {choice && (
        <div className="space-y-3 rounded-2xl border border-primary/30 bg-background p-3 sm:p-4">
          {choice.id === "family" && (
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={poem}
                disabled={pending}
                onChange={(event) => {
                  setPoem(event.target.checked);
                  setStatus("");
                }}
              />
              Prefiro um poema curto
            </label>
          )}
          <h3 className="font-serif text-xl">{giftTitle}</h3>
          {choice.id === "colleague" && (
            <p className="text-sm text-muted-foreground">
              Conte o que a pessoa fez e a diferença que isso teve para você.
            </p>
          )}
          <label htmlFor={fieldId} className="block text-sm font-semibold">
            Escreva do seu jeito
          </label>
          <textarea
            id={fieldId}
            rows={4}
            maxLength={lengthLimit}
            value={draft}
            disabled={pending}
            className="w-full rounded-xl border border-border bg-card p-3 text-sm"
            onChange={(event) => {
              const value = event.target.value;
              if (familyAsPoem) setPoemDraft(value);
              else setDrafts((current) => ({ ...current, [choice.id]: value }));
              setStatus("");
            }}
          />
          {!ready && (
            <p className="text-sm text-muted-foreground">
              Escreva uma mensagem e substitua os trechos entre colchetes para baixar.
            </p>
          )}
          <button
            type="button"
            className={action + " bg-primary text-primary-foreground"}
            disabled={!ready || pending}
            onClick={() => {
              void download();
            }}
          >
            <Download aria-hidden className="size-4" />
            {pending ? "Preparando PDF…" : "Baixar meu gesto em PDF"}
          </button>
        </div>
      )}
      <p role="status" className="text-sm text-muted-foreground">
        {status}
      </p>
    </InstructionalDialog>
  );
}

const KindnessCatalogHref = createContext("/vitrine?etapa=educar#vitrine-catalogo");

export function KindnessCatalogLinkProvider({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return <KindnessCatalogHref.Provider value={href}>{children}</KindnessCatalogHref.Provider>;
}

export function KindnessInvitation({
  activity,
  theme,
  practicePrompt,
}: {
  activity: string;
  theme?: KindnessTheme;
  practicePrompt?: string;
}) {
  const catalogHref = useContext(KindnessCatalogHref);
  return (
    <div className="space-y-2 rounded-xl border border-primary/25 bg-background p-3">
      <h4 className="font-serif text-lg">Um gesto pode continuar a sua prática</h4>
      <p className="text-muted-foreground">
        Leve uma ideia à família, reconheça um colega ou proponha uma ação à equipe.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <NextKindness activity={activity} theme={theme} practicePrompt={practicePrompt} />
        <a href={catalogHref} className={action}>
          Ver desafios e benefícios <ArrowRight aria-hidden className="size-4 shrink-0" />
        </a>
      </div>
    </div>
  );
}
