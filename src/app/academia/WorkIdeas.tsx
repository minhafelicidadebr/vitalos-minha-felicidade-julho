import { useState } from "react";
import { Lightbulb } from "lucide-react";

const key = "vitalos:work-ideas:preview:v1";
const button = "min-h-11 rounded-xl border border-primary/40 px-3 py-2 font-semibold focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";
const field = "w-full rounded-lg border border-border bg-background p-2";
const sectors = ["Operações", "Atendimento", "Pessoas e Cultura"];
type Idea = { id: string; topic: string; sector: string; author: string; change: string; trial: string; signal: string };
const examples: Idea[] = [
  { id: "example", topic: "Flow, o segredo da felicidade", sector: "Operações", author: "", change: "Dois pedidos urgentes costumam chegar com o mesmo prazo.", trial: "Testar um canal único para definir a ordem das entregas por uma semana.", signal: "Verificar se a equipe conseguiu identificar a prioridade sem recorrer a vários canais." },
];

function readIdeas(): Idea[] {
  const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (!Array.isArray(value)) return [];
  return value.filter((idea) => idea && ["id", "topic", "sector", "author", "change", "trial", "signal"].every((field) => typeof idea[field] === "string"));
}

export function WorkIdeasBoard() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [sector, setSector] = useState("");
  return <details className="space-y-3 rounded-xl border border-[#c9a227]/40 bg-card p-4" onToggle={(event) => {
    if (!event.currentTarget.open) return;
    try { setIdeas(readIdeas()); } catch { setIdeas([]); }
  }}>
    <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">Acessar o banco de ideias compartilhadas</summary>
    <p className="text-sm text-muted-foreground">Prévia com setores fictícios. As contribuições desta prévia ficam neste navegador.</p>
    <label className="grid gap-1 text-sm">Filtrar por setor
      <select className={field} value={sector} onChange={(event) => setSector(event.target.value)}>
        <option value="">Todos os setores</option>
        {sectors.map((item) => <option key={item}>{item}</option>)}
      </select>
    </label>
    <div className="grid gap-3 sm:grid-cols-2">
      {[...ideas, ...examples].filter((idea) => !sector || idea.sector === sector).map((idea) => (
        <div key={idea.id} className="min-w-0 space-y-2 rounded-xl border border-border border-t-2 border-t-[#c9a227] bg-background p-4 [overflow-wrap:anywhere]">
          <p className="text-xs font-semibold text-primary">{idea.sector} · {idea.author || "Autoria oculta"}{idea.id === "example" ? " · Exemplo" : ""}</p>
          <h4 className="font-serif text-lg">{idea.change}</h4>
          <dl className="space-y-2 text-sm">
            <div><dt className="font-semibold">O que testar</dt><dd>{idea.trial}</dd></div>
            <div><dt className="font-semibold">O que observar</dt><dd>{idea.signal}</dd></div>
          </dl>
          <p className="text-xs text-muted-foreground">Inspirada por {idea.topic}</p>
        </div>
      ))}
      {sector && ![...ideas, ...examples].some((idea) => idea.sector === sector) && <p>Nenhuma proposta compartilhada neste setor.</p>}
    </div>
  </details>;
}

export function WorkIdeaComposer({ topic, reflection }: { topic: string; reflection: string }) {
  const [stage, setStage] = useState<"invite" | "edit" | "review" | "done">("invite");
  const [change, setChange] = useState("");
  const [trial, setTrial] = useState("");
  const [signal, setSignal] = useState("");
  const [sector, setSector] = useState(sectors[0]);
  const [named, setNamed] = useState(false);
  const [author, setAuthor] = useState("");
  const [error, setError] = useState("");
  const valid = Boolean(change.trim() && trial.trim() && signal.trim() && (!named || author.trim()));

  function publish() {
    if (stage !== "review" || !valid) return;
    try {
      const idea = { id: crypto.randomUUID(), topic, sector, author: named ? author.trim() : "", change: change.trim(), trial: trial.trim(), signal: signal.trim() };
      localStorage.setItem(key, JSON.stringify([idea, ...readIdeas()]));
      setStage("done");
    } catch {
      setError("Não foi possível salvar a ideia neste navegador. Seu rascunho continua aqui.");
    }
  }

  return <div className="space-y-3 rounded-xl border border-[#c9a227]/40 bg-card p-4">
    <h3 className="flex items-center gap-2 font-serif text-lg"><Lightbulb aria-hidden className="size-5 text-primary" /> Sua ideia pode inspirar outras equipes</h3>
    <details><summary className="cursor-pointer font-semibold">Por que compartilhar?</summary>
      <p className="mt-2">Quando você descreve o que testar e o que observar, colegas podem adaptar a ideia à realidade deles. Você escolhe o que entra no banco. A reflexão privada e o diploma seguem independentes do envio.</p>
    </details>
    {stage === "invite" && <button type="button" className={button} onClick={() => setStage("edit")}>Preparar ideia</button>}
    {stage === "edit" && <div className="grid gap-3">
      {reflection.trim() && <button type="button" className={button} onClick={() => setTrial(reflection.slice(0, 600))}>Usar minha reflexão como rascunho do teste</button>}
      <label className="grid gap-1">O que poderia mudar?<textarea className={field} maxLength={240} value={change} onChange={(event) => setChange(event.target.value)} /></label>
      <label className="grid gap-1">Qual teste pequeno você sugere?<textarea className={field} maxLength={600} value={trial} onChange={(event) => setTrial(event.target.value)} /></label>
      <label className="grid gap-1">Como saberíamos se ajudou?<textarea className={field} maxLength={400} value={signal} onChange={(event) => setSignal(event.target.value)} /></label>
      <label className="grid gap-1">Setor fictício<select className={field} value={sector} onChange={(event) => setSector(event.target.value)}>{sectors.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={named} onChange={(event) => setNamed(event.target.checked)} /> Mostrar nome de demonstração</label>
      {named && <label className="grid gap-1">Nome fictício<input className={field} maxLength={80} value={author} onChange={(event) => setAuthor(event.target.value)} /></label>}
      <button type="button" className={button} disabled={!valid} onClick={() => setStage("review")}>Revisar antes de compartilhar</button>
    </div>}
    {stage === "review" && <div className="space-y-3 [overflow-wrap:anywhere]">
      <p className="font-semibold">Confira o que aparecerá no banco da prévia</p>
      <dl className="space-y-2">
        <div><dt className="font-semibold">Mudança desejada</dt><dd>{change.trim()}</dd></div>
        <div><dt className="font-semibold">Teste sugerido</dt><dd>{trial.trim()}</dd></div>
        <div><dt className="font-semibold">Sinal a observar</dt><dd>{signal.trim()}</dd></div>
      </dl>
      <p>{sector} · {named ? author.trim() : "Autoria oculta"} · {topic}</p>
      <p className="text-muted-foreground">Remova nomes de terceiros, informações sensíveis e detalhes que possam identificar alguém.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => { setError(""); setStage("edit"); }}>Voltar e editar</button>
        <button type="button" className={button} onClick={publish}>Compartilhar na prévia</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>}
    {stage === "done" && <p role="status">Ideia registrada! Você já pode encontrá-la no banco de ideias da prévia.</p>}
    <WorkIdeasBoard key={stage === "done" ? "updated" : "initial"} />
  </div>;
}
