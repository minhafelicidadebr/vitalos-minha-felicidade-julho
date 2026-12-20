import { useRef, useState } from "react";
import { fileLimit, parseSource, selectable, type Excerpt } from "./studio-source";
export function StudioImport({ apply }: { apply: (rows: Excerpt[]) => void }) {
  const [rows, setRows] = useState<Excerpt[]>([]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [notice, setNotice] = useState("");
  const sequence = useRef(0);
  return (
    <details className="rounded-xl border p-3 text-sm">
      <summary className="cursor-pointer py-2 font-semibold">
        Importar texto ou legendas · TXT, SRT, VTT
      </summary>
      <p className="my-2">
        Somente exemplos fictícios em UTF-8, até 128 KB e 300 trechos. O arquivo é lido neste
        navegador. Selecione três ações em ordem para substituir o texto e o rascunho.
      </p>
      <input
        type="file"
        aria-label="Arquivo fictício"
        className="min-h-11 w-full min-w-0"
        accept=".txt,.srt,.vtt"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          e.target.value = "";
          const request = ++sequence.current;
          setChosen([]);
          setRows([]);
          setNotice("Lendo arquivo…");
          try {
            if (file.size > fileLimit) throw Error("Escolha um arquivo de até 128 KB.");
            const parsed = parseSource(file.name, await file.arrayBuffer());
            if (request !== sequence.current) return;
            setRows(parsed);
            setNotice(
              parsed.length +
                " trechos disponíveis. Linhas fora do limite de 8 a 220 caracteres ficam indisponíveis.",
            );
          } catch (error) {
            if (request === sequence.current)
              setNotice(error instanceof Error ? error.message : "Falha ao ler arquivo.");
          }
        }}
      />
      <p aria-live="polite">{notice}</p>
      {rows.length > 0 && (
        <>
          <div className="my-2 max-h-64 overflow-y-auto rounded-xl border">
            {rows.map((row, i) => (
              <label
                key={i}
                className="flex gap-2 border-b p-3 has-[:checked]:bg-primary/10 has-[:disabled]:opacity-60"
              >
                <input
                  type="checkbox"
                  checked={chosen.includes(i)}
                  disabled={
                    !chosen.includes(i) &&
                    (!selectable(row) ||
                      chosen.length === 3 ||
                      chosen.some((n) => rows[n]?.text === row.text))
                  }
                  onChange={() =>
                    setChosen((old) =>
                      old.includes(i)
                        ? old.filter((n) => n !== i)
                        : [...old, i].sort((a, b) => a - b),
                    )
                  }
                />
                <span>
                  <strong className="block text-xs">{row.ref}</strong>
                  {row.text}
                </span>
              </label>
            ))}
          </div>
          <button
            type="button"
            className="min-h-11 rounded-full bg-primary px-4 text-primary-foreground disabled:opacity-50"
            disabled={chosen.length !== 3}
            onClick={() => {
              apply(chosen.map((i) => rows[i]!));
              setRows([]);
              setChosen([]);
              setNotice("Três trechos aplicados na ordem da fonte. Confira também o título.");
            }}
          >
            Usar seleção · {chosen.length} de 3
          </button>
        </>
      )}
    </details>
  );
}
