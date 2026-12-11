import { useId, useRef } from "react";
import { BookOpen, Compass, Lightbulb, X } from "lucide-react";
import type { LabLens, LabRole } from "./DecisionLab";
import q1Image from "../../assets/academia-lab-q1.webp";
import q2Image from "../../assets/academia-lab-q2.webp";
import q3Image from "../../assets/academia-lab-q3.webp";
import q4Image from "../../assets/academia-lab-q4.webp";
import q5Image from "../../assets/academia-lab-q5.webp";

type IntroLens = LabLens | "q3" | "q4" | "q5";
type IntroRoles = Partial<Record<LabRole, string>>;

const visuals: Record<IntroLens, { image: string; title: string; why: string }> = {
  q5: { image: q5Image, title: "Do registro à decisão", why: "A síntese ajuda a distinguir o que foi feito, o que a equipe aprendeu e o que ainda precisa ser avaliado antes de planejar o próximo ciclo." },
  q3: { image: q3Image, title: "Relações de trabalho no PERMA", why: "O exercício usa a dimensão Relações para praticar como duas equipes dão e recebem informações ao compartilhar uma entrega." },
  q4: { image: q4Image, title: "Forças de caráter na prática", why: "O exercício ajuda a transformar uma força em um comportamento concreto e voluntário no trabalho." },
  q1: { image: q1Image, why: "Uma leitura coletiva pode sinalizar pressão de tempo. O exercício ajuda você a investigar como prazos, prioridades e recursos se combinam antes de propor uma medida.", title: "Da pressão no trabalho à prevenção" },
  q2: { image: q2Image, why: "Quando a equipe sabe quem decide, o que foi encaminhado e quando haverá retorno, ela consegue acompanhar o destino de suas contribuições. O exercício ensaia essa passagem.", title: "Da escuta à devolutiva" },
};

const caseBrief = {
  q5: {
    observation: "A liderança publicou duas devolutivas.",
    report: "Parte da equipe teve dificuldade para encontrá-las.",
    tasks: { rh: "Classifique as informações e escolha o que levar à próxima conversa com a equipe." },
  },
  q3: {
    observation: "Duas equipes compartilham uma entrega.",
    report: "Quem recebe a tarefa nem sempre sabe o que mudou ou o que precisa fazer.",
    tasks: {
      rh: "Identifique como ouvir os dois times para localizar onde a informação se perde.",
      lideranca: "Decida que acordo ajuda a equipe a fazer uma passagem clara.",
      colaborador: "Escolha como confirmar a informação de que você precisa para continuar.",
    },
  },
  q4: {
    observation: "Uma equipe foi convidada a experimentar forças de caráter em tarefas do dia a dia.",
    report: "Cada pessoa pode participar e escolher como quer praticar.",
    tasks: {
      rh: "Organize uma oportunidade de prática que preserve a escolha individual.",
      lideranca: "Escolha como convidar a equipe a praticar sem atribuir rótulos às pessoas.",
      colaborador: "Escolha uma força e imagine um comportamento que você queira experimentar.",
    },
  },
  q1: {
    observation: "A leitura fictícia do grupo sinalizou pressão de tempo.",
    report: "A equipe relata que duas entregas críticas disputam o mesmo horário.",
    tasks: {
      rh: "Decida como aprofundar o sinal antes de recomendar uma medida à gestão.",
      gestor: "Decida como investigar o conflito antes de mudar metas ou recursos.",
      lideranca: "Decida como esclarecer as prioridades com quem realiza as entregas.",
      colaborador: "Decida como levar o conflito de prazos à liderança pelo canal disponível.",
    },
  },
  q2: {
    observation: "A equipe fictícia já tem um canal de sugestões.",
    report: "As pessoas raramente sabem o que aconteceu depois de contribuir.",
    tasks: {
      rh: "Decida como identificar onde o encaminhamento perde continuidade.",
      gestor: "Decida como tratar uma pendência que depende de mais de uma área.",
      lideranca: "Decida que retorno a equipe precisa receber para acompanhar a sugestão.",
      colaborador: "Decida como pedir clareza sobre o destino da contribuição.",
    },
  },
} satisfies Record<IntroLens, { observation: string; report: string; tasks: IntroRoles }>;

const rolePractice = {
  q5: { rh: "Separe execução, aprendizagem e efeito antes de propor manter, ajustar ou encerrar a prática." },
  q3: {
    rh: "Facilite um acordo sobre o que informar, por qual canal e como confirmar.",
    lideranca: "Pratique um repasse com responsável e confirmação de entendimento.",
    colaborador: "Confirme o próximo passo ou peça esclarecimento sobre a entrega.",
  },
  q4: {
    rh: "Proponha exemplos e preserve a privacidade das escolhas.",
    lideranca: "Ofereça espaço para a pessoa experimentar um comportamento escolhido por ela.",
    colaborador: "Transforme uma força em uma pequena ação que você possa experimentar.",
  },
  q1: {
    rh: "Combine escuta coletiva e análise da atividade com SST.",
    gestor: "Identifique que mudança em metas ou recursos depende da gestão.",
    lideranca: "Explicite a prioridade e negocie os conflitos de prazo com a equipe.",
    colaborador: "Descreva quais tarefas competem pelo tempo e peça orientação.",
  },
  q2: {
    rh: "Defina como encaminhar as contribuições e acompanhar as respostas.",
    gestor: "Destrave pendências entre áreas e garanta condições para o retorno.",
    lideranca: "Explique quem decide e quando a equipe receberá uma atualização.",
    colaborador: "Identifique o canal adequado e o que esperar da devolutiva.",
  },
} satisfies Record<IntroLens, IntroRoles>;

export function DecisionLabIntro({ lens, role = "rh", profile }: { lens: IntroLens; role?: LabRole; profile?: string }) {
  const visual = visuals[lens];
  const brief: { observation: string; report: string; tasks: IntroRoles } = caseBrief[lens];
  const practices: IntroRoles = rolePractice[lens];
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  return (
    <div className="mt-4 grid overflow-hidden rounded-2xl border border-primary/25 bg-background md:grid-cols-[1.15fr_1fr]">
      <div className="relative order-first aspect-[5/2] overflow-hidden md:order-last md:aspect-auto md:min-h-40">
        <img src={visual.image} alt="" className="absolute inset-0 size-full object-cover" decoding="async" />
      </div>
      <div className="flex min-w-0 flex-col items-start justify-center gap-3 p-4 sm:p-5">
        <p className="flex items-center gap-2 font-serif text-xl"><Compass aria-hidden="true" className="size-5 shrink-0 text-primary" />{visual.title}</p>
        <dl className="grid w-full gap-2 text-sm leading-relaxed sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-3"><dt className="font-semibold">{lens === "q5" ? "O que foi registrado" : "O que sabemos"}</dt><dd className="mt-1">{brief.observation}</dd></div>
          <div className="rounded-xl border border-border bg-card p-3"><dt className="font-semibold">O que a equipe relata</dt><dd className="mt-1">{brief.report}</dd></div>
          {lens === "q5" && <div className="rounded-xl border border-border bg-card p-3 sm:col-span-2 md:col-span-1 xl:col-span-2"><dt className="font-semibold">O que falta avaliar</dt><dd className="mt-1">O bem-estar ainda não foi medido novamente.</dd></div>}
        </dl>
        <div className="w-full rounded-xl border border-primary/30 bg-primary/5 p-3 text-sm">
          <p className="font-semibold">Sua tarefa{profile && " · " + profile}</p>
          <p className="mt-1 leading-relaxed">{brief.tasks[role]}</p>
        </div>
        <button ref={trigger} type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/35 px-3 text-left text-sm font-semibold hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          <Lightbulb aria-hidden="true" className="size-4 shrink-0 text-primary" /> Por que isso importa?
        </button>
      </div>
      <dialog ref={dialog} aria-labelledby={titleId} onClose={() => trigger.current?.focus()} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground shadow-xl backdrop:bg-black/60">
        <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-border bg-card p-4 sm:p-5">
          <h3 id={titleId} className="font-serif text-xl">Por que isso importa?</h3>
          <form method="dialog">
            <button type="submit" aria-label="Fechar explicação" className="inline-flex size-11 items-center justify-center rounded-full border border-border focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><X aria-hidden="true" className="size-5" /></button>
          </form>
        </div>
        <dl className="grid gap-3 p-4 text-sm leading-relaxed sm:p-5 [&>div]:rounded-xl [&>div]:border [&>div]:border-border [&>div]:p-3 [&_dt]:font-semibold [&_dd]:mt-1">
          <div><dt className="flex items-center gap-2"><Lightbulb aria-hidden="true" className="size-4 text-primary" /> Para que serve esta missão</dt><dd>{visual.why}</dd></div>
          <div><dt className="flex items-center gap-2"><Compass aria-hidden="true" className="size-4 text-primary" /> O que você pratica{profile && " · " + profile}</dt><dd>{practices[role]}</dd></div>
          <div><dt className="flex items-center gap-2"><BookOpen aria-hidden="true" className="size-4 text-primary" /> Como funciona a aprendizagem</dt><dd>{lens === "q5" ? "Você classifica os fatos, confere sua leitura e usa a síntese para propor o próximo passo." : "Você decide antes de ver a explicação e pratica o mesmo raciocínio em outra situação."}</dd></div>
        </dl>
      </dialog>
    </div>
  );
}







