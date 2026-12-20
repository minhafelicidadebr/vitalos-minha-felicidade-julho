import { useEffect, useRef, useState } from "react";
import { House, Users, Leaf, Bookmark, Compass } from "lucide-react";
import { WheelFace } from "./WheelFace";
import { duration } from "./wheel-sound";
import type { Film } from "./cine-search";
import { options, drawImpact, invitationFor, exploreAfter } from "./impact";

const icons = [House, Users, Leaf, Bookmark, Compass];
const colors = ["#0b503e", "#d29d37", "#266e70", "#986328", "#11404c"];
const arc = 360 / options.length;
const wheel = colors.map((c, i) => c + " " + i * arc + "deg " + (i + 1) * arc + "deg").join(",");
const action =
  "min-h-11 rounded-full bg-[#ffdd8c] px-4 py-2 text-sm font-semibold text-[#10352d] focus-visible:ring-2";
export function ImpactWheel({
  film,
  marks,
  play,
  visit,
  saved,
  toggle,
}: {
  film: Film;
  marks: ReadonlySet<string>;
  play: (steps: number) => void;
  visit: (f: Film) => void;
  saved: boolean;
  toggle: () => void;
}) {
  const [spin, setSpin] = useState({ turn: 0, index: -1 });
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  function choose(index: number, random: boolean) {
    if (busy) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (random) play(2 * options.length + Math.max(0, spin.index) - index);
    setSpin({ turn: spin.turn + (random ? 1 : 0), index });
    if (random && !reduced) {
      setBusy(true);
      timer.current = setTimeout(() => setBusy(false), duration * 1000);
    }
  }
  const result = busy ? -1 : spin.index;
  const next = exploreAfter(film, marks);
  return (
    <section
      aria-label="Roleta de Impacto Positivo"
      className="mt-4 rounded-2xl bg-gradient-to-br from-[#103f36] to-[#052522] p-4 text-white"
    >
      <h3 className="font-serif text-2xl text-amber-100">Roleta de Impacto Positivo</h3>
      <p className="my-2 text-sm">
        Gire ou escolha uma ideia. Participar é opcional e não altera seu selo.
      </p>
      <div className="grid items-center gap-4 sm:grid-cols-[210px_1fr]">
        <div className="text-center" data-impact-spinning={busy}>
          <WheelFace
            labels={icons.map((Icon, i) => (
              <Icon key={i} size={16} />
            ))}
            wheel={wheel}
            angle={spin.turn * 720 - (Math.max(0, spin.index) + 0.5) * arc}
          />
          <button
            type="button"
            className={action}
            aria-disabled={busy}
            onClick={() => choose(drawImpact(spin.index), true)}
          >
            {busy ? "Girando…" : spin.turn ? "Girar outra vez" : "Girar por uma ideia"}
          </button>
        </div>
        <div>
          {options.map((label, i) => {
            const Icon = icons[i]!;
            return (
              <button
                type="button"
                key={label}
                className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm hover:bg-white/10 aria-pressed:bg-amber-100 aria-pressed:text-[#10352d] focus-visible:ring-2"
                aria-pressed={i === result}
                disabled={busy}
                onClick={() => choose(i, false)}
              >
                <Icon size={18} aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
      </div>
      <div aria-live="polite" className="text-sm [overflow-wrap:anywhere]">
        {result >= 0 && (
          <div className="mt-4 space-y-3 rounded-xl bg-white/10 p-4">
            <h4 className="font-serif text-xl text-amber-100">{options[result]}</h4>
            {result < 2 && <Invitation key={result} text={invitationFor(film, result === 0)} />}
            {result === 2 && (
              <>
                <p>
                  Se puder, reserve um minuto. Afaste os olhos da tela e observe um detalhe do
                  ambiente. Ao voltar, escolha uma ideia para experimentar.
                </p>
                <p>{film.practice}</p>
              </>
            )}
            {result === 3 && (
              <>
                <p>{film.practice}</p>
                <button type="button" className={action} aria-pressed={saved} onClick={toggle}>
                  {saved ? "Retirar dos meus cartões" : "Guardar no Cine TED nesta visita"}
                </button>
              </>
            )}
            {result === 4 && (
              <>
                <p>
                  {marks.has(next.id)
                    ? "Revisite uma reflexão de outra coleção."
                    : next.pillars.includes(film.pillars[0]!)
                      ? "Outra coleção com a mesma dimensão PERMA+V."
                      : "Uma reflexão pendente em outra coleção."}
                </p>
                <button type="button" className={action} onClick={() => visit(next)}>
                  Explorar {next.id} · {next.title}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
function Invitation({ text }: { text: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [note, setNote] = useState("");
  return (
    <>
      <p>Confira o convite. Você decide se quer enviá-lo por conta própria.</p>
      <textarea
        ref={ref}
        readOnly
        aria-label="Convite para copiar"
        value={text}
        rows={6}
        className="w-full rounded-lg bg-white p-3 text-[#10352d]"
      />
      <button
        type="button"
        className={action}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setNote("Convite copiado. Nenhuma mensagem enviada.");
          } catch {
            ref.current?.focus();
            ref.current?.select();
            setNote("Use a opção Copiar do dispositivo no texto selecionado.");
          }
        }}
      >
        Copiar convite
      </button>
      <p>{note}</p>
    </>
  );
}
