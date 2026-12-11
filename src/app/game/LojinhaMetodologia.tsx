import { useId, useState } from "react";
import { ArrowRight, Globe, UserRound, UsersRound } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { destinos, missoesPorSetor, type Destino } from "./lojinha-experiencias";

const icons = { pessoa: UserRound, equipe: UsersRound, comunidade: Globe };
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const control = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/40 px-4 py-2 text-sm font-semibold " + focus;

export function LojinhaMetodologia({
  onExplorar, setor, onSetor,
}: {
  onExplorar: (destino: Destino) => void;
  setor: keyof typeof missoesPorSetor | "";
  onSetor: (setor: keyof typeof missoesPorSetor | "") => void;
}) {
  const id = useId();
  const [resposta, setResposta] = useState("");
  const missao = setor ? missoesPorSetor[setor] : null;

  return (
    <section aria-labelledby={id} className="space-y-5 rounded-3xl border border-border bg-card p-4 sm:p-7">
      <div className="space-y-2">
        <h2 id={id} className="font-serif text-3xl">Como funciona o Game da Felicidade</h2>
        <p>Escolha um desafio, experimente uma prática e acompanhe o que você ou sua equipe pode desbloquear.</p>
      </div>

      <ul className="grid gap-3 md:grid-cols-3">
        {(Object.keys(destinos) as Destino[]).map((destino) => {
          const Icon = icons[destino];
          return (
            <li key={destino}>
              <button type="button" onClick={() => onExplorar(destino)}
                className={"flex h-full w-full flex-col items-start gap-2 rounded-2xl border border-border bg-background p-4 text-left hover:border-primary " + focus}>
                <Icon aria-hidden className="size-5 text-primary" />
                <span className="font-semibold">{destinos[destino].label}</span>
                <span className="flex-1 text-sm text-muted-foreground">{destinos[destino].exemplo}</span>
                <span className="flex items-center gap-2 text-sm font-semibold text-primary">
                  Explorar experiências <ArrowRight aria-hidden className="size-4" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm font-semibold">
          Meu setor <span className="font-normal text-muted-foreground">Setores fictícios</span>
          <select value={setor} className={"min-h-11 rounded-xl border border-border bg-background px-3 " + focus}
            onChange={(event) => {
              const value = event.currentTarget.value;
              if (!value || Object.hasOwn(missoesPorSetor, value)) onSetor(value as typeof setor);
            }}>
            <option value="">Missões abertas</option>
            {Object.keys(missoesPorSetor).map((nome) => <option key={nome}>{nome}</option>)}
          </select>
        </label>
        <Dialog onOpenChange={(open) => { if (!open) setResposta(""); }}>
          <DialogTrigger className={control}>Como as recompensas funcionam</DialogTrigger>
          <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto overscroll-contain border-t-4 border-t-amber-500 [&>button]:grid [&>button]:size-11 [&>button]:place-items-center">
            <DialogHeader>
              <DialogTitle>Como as recompensas funcionam</DialogTitle>
              <DialogDescription>Da escolha da prática à confirmação da entrega.</DialogDescription>
            </DialogHeader>
            <ol className="list-decimal space-y-3 pl-5 text-sm">
              <li><strong>Escolha um desafio.</strong> Explore uma prática individual pelas dimensões do bem-estar do PERMA+V. A equipe pode confirmar um tema sugerido por uma leitura agregada autorizada do FIB-T ou COPSOQ, ou escolher uma missão aberta.</li>
              <li><strong>Coloque a prática em ação.</strong> O desafio informa o que conta e até quando. Navegar no catálogo e responder à pesquisa não geram FT.</li>
              <li><strong>Acompanhe a recompensa.</strong> Confira quem recebe, o critério e quem faz a entrega. Meta alcançada, oferta confirmada e entrega comprovada são etapas distintas.</li>
            </ol>
            <dl className="space-y-2 rounded-xl border border-border p-3 text-sm">
              <div><dt className="font-semibold">FT concedido</dt><dd>Exemplo fictício: 10 FT por participação elegível, no seu saldo privado.</dd></div>
              <div><dt className="font-semibold">Meta coletiva</dt><dd>Exemplo fictício: 300 FT coletivos para alcançar o marco da equipe.</dd></div>
              <div><dt className="font-semibold">Custo de resgate</dt><dd>Exemplo fictício: a oficina coletiva custa 0 FT por pessoa. Se uma troca tiver custo, ele aparece antes da confirmação.</dd></div>
            </dl>
            <fieldset className="rounded-xl border border-border p-3 text-sm">
              <legend className="max-w-full px-1 font-semibold">A meta chegou a 100%. A oficina já aconteceu?</legend>
              {["Sim, a entrega já aconteceu", "Ainda precisamos confirmar a entrega"].map((opcao) => (
                <label className="flex min-h-11 items-center gap-2" key={opcao}>
                  <input type="radio" name={id + "-checagem"} checked={resposta === opcao} onChange={() => setResposta(opcao)} />
                  {opcao}
                </label>
              ))}
              <p role="status">{resposta && (resposta.startsWith("Ainda")
                ? "Correto. A meta foi alcançada. A oferta e a entrega têm confirmações próprias."
                : "A barra confirma o avanço da meta. Verifique separadamente a oferta e a entrega.")}</p>
            </fieldset>
            <details className="rounded-xl border border-border p-3 text-sm">
              <summary className={"min-h-11 cursor-pointer py-2 font-semibold " + focus}>Conhecer os princípios da gamificação</summary>
              <ul className="list-disc space-y-2 pl-5">
                <li>Participe por escolha própria e use uma alternativa acessível quando precisar.</li>
                <li>Acompanhe o seu saldo em privado. A equipe vê apenas o progresso agregado autorizado.</li>
                <li>Confira o critério antes de participar. Respostas individuais, peso e escores ficam fora das regras de recompensa.</li>
                <li>Apoios essenciais e medidas de prevenção são direitos e responsabilidades do programa.</li>
              </ul>
              <p className="mt-3">Elementos diferentes do jogo podem influenciar a motivação de formas distintas. A aplicação ao trabalho e o efeito sobre bem-estar precisam ser avaliados no piloto.</p>
              <a className="inline-flex min-h-11 items-center text-primary underline" href="https://epub.ub.uni-muenchen.de/53202/index.html">Consultar Sailer et al. (2017)</a>
            </details>
          </DialogContent>
        </Dialog>
      </div>
      {missao && (
        <div className="space-y-2 rounded-xl border border-border p-4">
          <h3 className="font-semibold">{missao.titulo}</h3>
          <p className="text-sm">{missao.pratica}</p>
          <p className="text-sm text-muted-foreground">A missão registra o teste e a decisão da equipe. Avaliar o efeito exige acompanhamento posterior.</p>
        </div>
      )}
    </section>
  );
}
