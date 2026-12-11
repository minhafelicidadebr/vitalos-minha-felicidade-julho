import { useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import hero from "@/assets/vitrine-hero.jpg";
import { LojinhaMetodologia } from "./LojinhaMetodologia";
import { destinos, dimensoes, experiencias, missoesPorSetor, type Destino } from "./lojinha-experiencias";

export function LojinhaExperienciasDemo() {
  const titulo = useRef<HTMLHeadingElement>(null);
  const [destino, setDestino] = useState<Destino | "">("");
  const [setor, setSetor] = useState<keyof typeof missoesPorSetor | "">("");
  const [dimensao, setDimensao] = useState("");
  const visiveis = experiencias.filter(([d, tema]) =>
    (!destino || destino === d) && (!dimensao || dimensao === tema),
  );

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="overflow-hidden rounded-3xl border border-amber-400/20 bg-emerald-950 text-stone-100 lg:grid lg:grid-cols-[1fr_1.12fr]">
        <div className="flex flex-col items-start justify-center gap-4 p-5 sm:p-8">
          <p className="text-sm font-semibold text-amber-200">Comunidade · Demonstração</p>
          <h1 className="font-serif text-4xl leading-tight sm:text-5xl">Lojinha do Bem Comum</h1>
          <p className="max-w-md text-stone-200">Escolha uma experiência para você, para a sua equipe ou para a sua comunidade.</p>
          <a className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-amber-300 bg-amber-200 px-4 text-sm font-semibold text-emerald-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
            href="#vitrine-catalogo" onClick={() => titulo.current?.focus()}>
            Explorar experiências <ArrowDown aria-hidden className="size-4" />
          </a>
        </div>
        <img src={hero} alt="" width="1536" height="1024" fetchPriority="high"
          className="aspect-[2/1] h-full w-full object-cover object-[center_55%] lg:aspect-auto" />
      </header>
      <LojinhaMetodologia setor={setor} onSetor={setSetor} onExplorar={(escolha) => {
        setDestino(escolha);
        setDimensao("");
        titulo.current?.focus();
      }} />
      <section id="vitrine-catalogo" aria-labelledby="experiencias-titulo" className="space-y-4">
        <h2 id="experiencias-titulo" ref={titulo} tabIndex={-1} className="font-serif text-3xl">Catálogo demonstrativo</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1">Destino
            <select className="min-h-11 rounded-xl border bg-background px-3" value={destino}
              onChange={(event) => setDestino(event.currentTarget.value as typeof destino)}>
              <option value="">Todos os destinos</option>
              {Object.entries(destinos).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className="grid gap-1">Dimensão do bem-estar
            <select className="min-h-11 rounded-xl border bg-background px-3" value={dimensao}
              onChange={(event) => setDimensao(event.currentTarget.value)}>
              <option value="">Todas as dimensões</option>
              {dimensoes.map((tema) => <option key={tema}>{tema}</option>)}
            </select>
          </label>
          {(destino || dimensao) && <button type="button" className="min-h-11 rounded-xl border px-3"
            onClick={() => { setDestino(""); setDimensao(""); titulo.current?.focus(); }}>Limpar filtros</button>}
        </div>
        <p role="status">{visiveis.length === 1 ? "1 experiência demonstrativa" : visiveis.length + " experiências demonstrativas"}</p>
        {visiveis.length === 0 && <p>Escolha outra dimensão ou limpe os filtros para ver o catálogo completo.</p>}
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visiveis.map(([d, tema, pratica, experiencia]) => (
            <li key={experiencia} className="space-y-2 rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-semibold text-primary">{destinos[d].label} · {tema}</p>
              <h3 className="font-serif text-xl">{experiencia}</h3>
              <p className="text-sm"><strong>Prática:</strong> {pratica}</p>
              <p className="text-sm text-muted-foreground">Cenário fictício. Condições e disponibilidade a definir para o piloto.</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
