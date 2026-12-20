export type Excerpt = { ref: string; text: string };
export const fileLimit = 128 * 1024;
function seconds(timestamp: string) {
  const values = timestamp.replace(",", ".").split(":").map(Number);
  return values.reduce((total, n) => total * 60 + n, 0);
}

// Subconjunto de legendas com texto simples. Nunca interpreta HTML ou instruções.
export function parseSource(name: string, bytes: ArrayBuffer): Excerpt[] {
  if (bytes.byteLength > fileLimit) throw Error("Escolha um arquivo de até 128 KB.");
  if (!/\.(txt|srt|vtt)$/i.test(name)) throw Error("Use TXT, SRT ou VTT.");
  let raw: string;
  try {
    raw = new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/\r\n?/g, "\n");
  } catch {
    throw Error("Salve o texto em UTF-8 e tente novamente.");
  }
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(raw))
    throw Error("O arquivo precisa conter apenas texto.");
  const rows: Excerpt[] = [];
  if (/\.txt$/i.test(name)) {
    raw.split("\n").forEach((line, i) => {
      if (line.trim()) rows.push({ ref: "Linha " + (i + 1), text: line.trim() });
    });
  } else {
    const blocks = raw.trim().split(/\n[ \t]*\n+/);
    if (/\.vtt$/i.test(name)) {
      if (!/^WEBVTT(?:[ \t][^\n]*)?$/.test(blocks.shift() ?? ""))
        throw Error("Confira o cabeçalho WEBVTT e a linha em branco.");
    }
    let previous = -1;
    for (const block of blocks) {
      const lines = block.split("\n");
      if (!lines[0]?.includes("-->")) lines.shift();
      const match = lines
        .shift()
        ?.match(
          /^((?:\d{2,}:)?[0-5]\d:[0-5]\d[.,]\d{3})\s+-->\s+((?:\d{2,}:)?[0-5]\d:[0-5]\d[.,]\d{3})\s*$/,
        );
      const text = lines.join(" ").trim();
      if (
        !match ||
        !text ||
        text.includes("-->") ||
        seconds(match[1]!) < previous ||
        seconds(match[2]!) <= seconds(match[1]!)
      )
        throw Error(
          "Confira a ordem, os tempos e as linhas em branco entre legendas. Use legendas simples.",
        );
      previous = seconds(match[1]!);
      rows.push({ ref: match[1] + " – " + match[2], text });
    }
  }
  if (rows.length > 300) throw Error("Divida a fonte em até 300 trechos por arquivo.");
  if (new Set(rows.filter(selectable).map((r) => r.text)).size < 3)
    throw Error("Inclua pelo menos três trechos distintos de 8 a 220 caracteres.");
  return rows;
}
export function selectable(row: Excerpt) {
  return row.text.length >= 8 && row.text.length <= 220;
}
