import { useState, type ReactNode, type Ref } from "react";
import { ArrowRight, BookOpen, Building2, Gift, Handshake, Search } from "lucide-react";
import cultureImage from "@/assets/academia/aprendizado-editorial.jpg";
import teamImage from "@/assets/academia/q1-themes/interpersonal_relationships.jpg";
import communityImage from "@/assets/academia-lab-q5.webp";
import { InstructionalDialog, LearningPanel } from "@/components/ui/InstructionalDialog";
import { NextKindness } from "./NextKindness";
import {
  benefitRepertoire,
  experienceToDraft,
  repertoireKinds,
  repertoireTargets,
  type RepertoireKind,
  type RepertoireTarget,
} from "./benefit-repertoire";
import type { DemoOfferDraft } from "./vitrine-demo-transfer";

const shelves = [
  { kind: "digital", icon: Gift, image: cultureImage },
  { kind: "institution", icon: Building2, image: teamImage },
  { kind: "partner", icon: Handshake, image: communityImage },
] as const;

const button =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-primary/35 px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const field = "min-h-11 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm";
const searchable = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export function BenefitRepertoire({ onPrepare, scope, headingRef, related, onClearScope }: {
  onPrepare: (draft: DemoOfferDraft) => void;
  scope?: { label: string; targets: readonly RepertoireTarget[] };
  headingRef?: Ref<HTMLHeadingElement>;
  related?: ReactNode;
  onClearScope?: () => void;
}) {
  const [kind, setKind] = useState<RepertoireKind | "">(scope ? "" : "digital");
  const [target, setTarget] = useState<RepertoireTarget | "">("");
  const [query, setQuery] = useState("");
  const [dimension, setDimension] = useState("");
  const images = Object.fromEntries(shelves.map((shelf) => [shelf.kind, shelf.image]));
  const dimensions = Array.from(
    new Set(benefitRepertoire.flatMap((item) => [`PERMA+V · ${item.perma}`, `FIB · ${item.fib}`])),
  );
  const items = benefitRepertoire.filter(
    (item) =>
      (!kind || item.kind === kind) &&
      (!scope || scope.targets.includes(item.target)) &&
      (!target || item.target === target) &&
      (!dimension || [`PERMA+V · ${item.perma}`, `FIB · ${item.fib}`].includes(dimension)) &&
      searchable(`${item.title} ${item.description} ${item.perma} ${item.fib}`).includes(
        searchable(query.trim()),
      ),
  );

  return (
    <section
      id="repertorio-do-bem"
      aria-labelledby="repertorio-title"
      className="scroll-mt-24 overflow-hidden rounded-3xl border border-primary/25 bg-card"
    >
      <header className="grid items-stretch bg-[#142820] text-[#fcfaf4] md:grid-cols-[1fr_0.85fr]">
        <div className="space-y-3 p-5 sm:p-8">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-200">
            <Gift aria-hidden className="size-4" /> Lojinha do Bem Comum
          </p>
          <h2 ref={headingRef} tabIndex={-1} id="repertorio-title" className="font-serif text-3xl sm:text-4xl">
            {scope ? `Experiências ${scope.label.toLowerCase()}` : "Presentes que viram gestos"}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-stone-100 sm:text-base">
            Crie algo para compartilhar hoje ou descubra o que sua organização pode oferecer com a
            equipe e seus parceiros.
          </p>
        </div>
        <img
          src={cultureImage}
          alt=""
          loading="lazy"
          width="640"
          height="360"
          className="aspect-[3/1] w-full object-cover md:h-full md:aspect-auto"
        />
      </header>
      <div className="space-y-4 p-4 sm:p-6">
        {scope && <div className="flex flex-wrap gap-2">
          <button type="button" className={button} aria-pressed={!kind} onClick={() => setKind("")}>Ver todos os formatos</button>
          {related && <a className={button} href="#beneficios-do-destino">Ver desafios e benefícios</a>}
          <button type="button" className={button} onClick={onClearScope}>Explorar todos os destinos</button>
        </div>}
        <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="O que você quer fazer?">
          {shelves.map(({ kind: id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={kind === id}
              className={
                button + (kind === id ? " bg-primary text-primary-foreground" : " bg-background")
              }
              onClick={() => {
                setKind(id);
                setTarget("");
                setDimension("");
                setQuery("");
              }}
            >
              <Icon aria-hidden className="size-4 shrink-0" />
              {repertoireKinds[id].label}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">{kind ? repertoireKinds[kind].note : "Veja o que já pode criar e o que pode ser organizado para este destino."}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold">
            <span className="flex items-center gap-2">
              <Search aria-hidden className="size-4" /> Buscar no repertório
            </span>
            <input
              type="search"
              className={field}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ex.: cultura, foco ou escuta"
            />
          </label>
          {!scope && <label className="grid gap-1 text-sm font-semibold">
            Para quem?
            <select
              className={field}
              value={target}
              onChange={(event) => setTarget(event.target.value as RepertoireTarget | "")}
            >
              <option value="">Todos os destinos</option>
              {Object.entries(repertoireTargets).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>}
        </div>
        <details className="rounded-xl border border-border px-3">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">
            Explorar por dimensão de bem-estar
          </summary>
          <label className="grid gap-1 pb-3 text-sm font-semibold">
            Dimensão
            <select
              className={field}
              value={dimension}
              onChange={(event) => setDimension(event.target.value)}
            >
              <option value="">Todas as dimensões</option>
              {dimensions.map((label) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </label>
        </details>
        <p role="status" className="text-sm text-muted-foreground">
          {items.length
            ? `${items.length} ${items.length === 1 ? "ideia no repertório" : "ideias no repertório"}`
            : "Nenhuma ideia com esses filtros."}
        </p>
        {!items.length && (
          <button
            className={button}
            type="button"
            onClick={() => {
              setTarget("");
              setDimension("");
              setQuery("");
            }}
          >
            Limpar filtros do repertório
          </button>
        )}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border bg-background p-4"
            >
              <div className="flex items-center gap-3">
                <img
                  src={images[item.kind]}
                  alt=""
                  loading="lazy"
                  width="64"
                  height="64"
                  className="size-14 shrink-0 rounded-xl object-cover"
                />
                <div>
                  <p className="text-xs font-semibold text-primary">
                    {repertoireTargets[item.target]} · {repertoireKinds[item.kind].status}
                  </p>
                  <h3 className="font-serif text-xl leading-tight">{item.title}</h3>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{item.description}</p>
              <div className="mt-auto flex flex-wrap gap-2">
                <InstructionalDialog
                  label="Por que isso importa?"
                  title={item.title}
                  icon={BookOpen}
                >
                  <LearningPanel title="Uma forma de experimentar" icon={BookOpen}>
                    <p>{item.practice}</p>
                  </LearningPanel>
                  <p className="text-sm">
                    <strong>Curadoria editorial</strong>
                    <br />
                    PERMA+V · {item.perma}
                    <br />
                    FIB · {item.fib}
                  </p>
                  {item.kind !== "digital" && (
                    <LearningPanel title="O que precisa ser combinado" icon={Handshake}>
                      <p>{item.commitment}</p>
                    </LearningPanel>
                  )}
                </InstructionalDialog>
                {item.kind === "digital" ? (
                  <NextKindness
                    preset={{ target: item.target, title: item.title, message: item.message }}
                  />
                ) : (
                  <button
                    className={button}
                    type="button"
                    onClick={() => onPrepare(experienceToDraft(item))}
                  >
                    Usar como modelo <ArrowRight aria-hidden className="size-4" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
        <NextKindness />
      </div>
      {related}
    </section>
  );
}
