import { useId, useRef, useState } from "react";
import { BookOpen, Clapperboard, X } from "lucide-react";
import hero from "../../assets/academia-lab-q2.webp";
import { PrivatePracticeCase } from "../../components/ivo/PrivatePracticeCase";
import { employeeVoiceEvidence } from "./decision-lab-evidence";

const episodes = [
  {
    id: "retorno",
    title: "Quem responde à equipe?",
    role: "lideranca",
    roleLabel: "Liderança",
    competency: "Dar retorno sobre uma decisão pendente",
    situation: "O prazo combinado chegou. A proposta da equipe depende de duas áreas e a decisão ainda está em aberto.",
    action: "Explicar a pendência, quem decide e quando haverá nova atualização.",
    feedback: "A equipe recebe um encaminhamento que pode acompanhar, mesmo com a decisão em aberto.",
  },
  {
    id: "encaminhamento",
    title: "O que aconteceu com a minha sugestão?",
    role: "colaborador",
    roleLabel: "Colaborador",
    competency: "Pedir clareza pelo canal combinado",
    situation: "Você enviou uma sugestão pelo canal da equipe. Recebeu um agradecimento, mas ainda não sabe quem acompanha o assunto.",
    action: "Perguntar pelo canal combinado quem acompanha e quando haverá retorno.",
    feedback: "A pergunta pode esclarecer o encaminhamento sem expor outras pessoas ou presumir uma decisão.",
  },
] as const;

const control = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const primary = control + " border-primary bg-primary text-primary-foreground";
const searchable = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function WellbeingTv() {
  const [role, setRole] = useState("colaborador");
  const [mode, setMode] = useState<"all" | "suggested">("all");
  const [query, setQuery] = useState("");
  const [episode, setEpisode] = useState<(typeof episodes)[number] | null>(null);
  const catalog = useRef<HTMLElement>(null);
  const episodeHeading = useRef<HTMLHeadingElement>(null);
  const episodeTrigger = useRef<HTMLButtonElement>(null);
  const whyTrigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const results = episodes.filter((item) =>
    (mode === "all" || item.role === role) &&
    searchable([item.title, item.roleLabel, item.competency, "Q2 FIB-T escuta devolutiva"].join(" ")).includes(searchable(query)),
  );

  function browse(nextMode: typeof mode) {
    setMode(nextMode);
    setQuery("");
    catalog.current?.focus();
  }

  return (
    <div className="space-y-6">
      <section className="grid min-w-0 overflow-hidden rounded-3xl border border-primary/25 bg-card md:grid-cols-2">
        <div className="relative min-h-40 md:order-last">
          <img src={hero} alt="" className="absolute inset-0 size-full object-cover" />
        </div>
        <div className="space-y-4 p-5 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary"><Clapperboard aria-hidden="true" className="size-5" /> Academia Viva 2.0</p>
          <h2 className="font-serif text-4xl">Bem-Estar TV</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">Explore uma ideia, pratique uma decisão e leve uma pergunta para o trabalho.</p>
          <div className="flex flex-wrap gap-2">
            <button className={primary} type="button" onClick={() => browse("all")}>Explorar biblioteca</button>
            <button className={control} type="button" onClick={() => browse("suggested")}>Ver recomendações para mim</button>
          </div>
        </div>
      </section>
      <section ref={catalog} tabIndex={-1} aria-label="Catálogo Bem-Estar TV" className="space-y-4 rounded-2xl border border-border bg-card p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary sm:p-6">
        <h3 className="font-serif text-2xl">{mode === "all" ? "Biblioteca de práticas" : "Sugestões para seu perfil"}</h3>
        <p className="text-sm text-muted-foreground">Piloto Q2 · fichas editoriais e casos fictícios. A curadoria usa o perfil escolhido para a simulação.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid min-w-0 gap-1 text-sm font-medium">Buscar tema ou competência
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 min-w-0 rounded-lg border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" />
          </label>
          {mode === "suggested" && <label className="grid gap-1 text-sm font-medium">Perfil da simulação
            <select value={role} onChange={(event) => setRole(event.target.value)} className="min-h-11 rounded-lg border border-border bg-background px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
              <option value="colaborador">Colaborador</option><option value="lideranca">Liderança</option>
            </select>
          </label>}
        </div>
        <p role="status" className="text-sm text-muted-foreground">{results.length === 1 ? "1 ficha encontrada" : results.length + " fichas encontradas"}</p>
        {results.length === 0 && <button type="button" className={control} onClick={() => setQuery("")}>Limpar busca</button>}
        <div className="grid gap-3 sm:grid-cols-2">
          {results.map((item) => (
            <article key={item.id} className="min-w-0 space-y-2 rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold text-primary">Q2 · {item.roleLabel} · Ficha editorial</p>
              <h4 className="font-serif text-xl">{item.title}</h4>
              <p className="text-sm text-muted-foreground">{item.competency}</p>
              <button className={control} type="button" onClick={(event) => {
                episodeTrigger.current = event.currentTarget;
                setEpisode(item);
                requestAnimationFrame(() => episodeHeading.current?.focus());
              }}>Abrir ficha e praticar <span className="sr-only">{item.title}</span></button>
            </article>
          ))}
        </div>
      </section>
      {episode && <section aria-label="Ficha de aprendizagem" className="space-y-4 rounded-2xl border border-primary/25 bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 ref={episodeHeading} tabIndex={-1} className="rounded font-serif text-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{episode.title}</h3>
          <button className={control} type="button" onClick={() => {
            setEpisode(null);
            (episodeTrigger.current?.isConnected ? episodeTrigger.current : catalog.current)?.focus();
          }}>Fechar ficha</button>
        </div>
        <p className="text-sm"><strong>Competência:</strong> {episode.competency}.</p>
        <button ref={whyTrigger} className={control} type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}><BookOpen aria-hidden="true" className="size-4" /> Por que isso importa?</button>
        <dialog ref={dialog} aria-labelledby={dialogTitle} onClose={() => whyTrigger.current?.focus()} className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl space-y-4 overflow-auto rounded-2xl border border-border bg-card p-5 text-foreground backdrop:bg-black/60">
          <div className="flex items-center justify-between gap-3">
            <h4 id={dialogTitle} className="font-serif text-xl">Por que isso importa?</h4>
            <button type="button" className={control} aria-label="Fechar explicação" onClick={() => dialog.current?.close()}><X aria-hidden="true" className="size-4" /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <p className="rounded-xl border border-border p-3 text-sm"><strong>Competência</strong><br />{episode.competency}.</p>
            <p className="rounded-xl border border-border p-3 text-sm"><strong>Origem da sugestão</strong><br />Curadoria geral de Q2 para {episode.roleLabel.toLocaleLowerCase("pt-BR")}.</p>
            <p className="rounded-xl border border-border p-3 text-sm"><strong>O que foi estudado</strong><br />{employeeVoiceEvidence.investigated}</p>
            <p className="rounded-xl border border-border p-3 text-sm"><strong>Limite da aplicação</strong><br />{employeeVoiceEvidence.limits}</p>
          </div>
          <a href={employeeVoiceEvidence.url} target="_blank" rel="noreferrer" className={control}>Consultar o estudo original</a>
        </dialog>
        <PrivatePracticeCase key={episode.id} example={{
          recall: "Pense no que torna um encaminhamento fácil de acompanhar.",
          situation: episode.situation,
          question: "Qual é o próximo passo que cabe ao seu papel?",
          options: [
            { label: episode.action, feedback: episode.feedback },
            { label: "Esperar a decisão final sem combinar novo contato.", feedback: "Sem um encaminhamento, a equipe continua sem saber onde acompanhar o assunto ou quando terá retorno." },
          ],
        }} />
      </section>}
    </div>
  );
}
