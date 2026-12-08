"""Extrai a base de conhecimento TED (tese, insights, trecho) do texto do PDF.
Uso: python3 -I scripts/extract-ted-knowledge.py <ted.txt> <saida.json>"""
import json, re, sys

src, out = sys.argv[1], sys.argv[2]
text = open(src, encoding="utf-8").read().replace("​", "").replace(" ", " ")
lines = text.split("\n")
starts = [i for i, l in enumerate(lines) if re.match(r"^\[TED-\d{3}\]:", l.strip())]

def clean(s):
    s = re.sub(r"[●○]\s*", "", s)
    s = re.sub(r"[\U0001F1E6-\U0001F1FF\U0001F300-\U0001FAFF]", "", s)
    return re.sub(r"\s+", " ", s).strip()

def field(block, label, stops):
    m = re.search(re.escape(label) + r"\s*:?(.*?)(?=" + "|".join(map(re.escape, stops)) + r"|$)", block, re.S)
    return clean(m.group(1)) if m else ""

talks = []
for n, s in enumerate(starts):
    e = starts[n + 1] if n + 1 < len(starts) else len(lines)
    raw = lines[s:e]
    head = raw[0].strip()
    # título pode quebrar linha antes de "1. Metadados"
    j = 1
    while j < len(raw) and not raw[j].strip().startswith("1."):
        head += " " + raw[j].strip(); j += 1
    m = re.match(r"\[(TED-\d{3})\]:\s*(.*)", clean(head))
    tid, rest = m.group(1), m.group(2)
    title, _, speaker = rest.rpartition(" - ")
    block = "\n".join(raw)
    url = re.search(r"https://www\.ted\.com/talks/\S+", block)
    year = re.search(r"Ano:\s*(\d{4})", block)
    orig = field(block, "Título Original", ["Ano:"])
    thesis = field(block, "Tese Central", ["Insights Chave"])
    ins_block = re.search(r"Insights Chave \(Bullets\):(.*?)Trecho Destaque", block, re.S)
    insights = [clean(x) for x in re.split(r"○", ins_block.group(1)) if clean(x)] if ins_block else []
    quote = field(block, "Trecho Destaque (Transcrição)", ["3. Matriz"])
    quote = quote.strip().strip('"“”').strip()
    perma = field(block, "Predominante", ["Justificativa"])
    ods = field(block, "ODS Primário", ["Justificativa"])
    talks.append({
        "id": tid.lower(), "title": title or rest, "speaker": speaker,
        "originalTitle": orig, "year": int(year.group(1)) if year else None,
        "url": url.group(0) if url else None,
        "thesis": thesis, "insights": insights, "quote": quote,
        "permaPredominant": perma, "odsPrimary": ods,
    })

json.dump({"source": "Mapeamento do Ecossistema TED: A Base da Nova Ciência da Felicidade (PDF do fundador; transcrição SINTETIZADA, não integral)",
           "talks": talks}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(len(talks), "palestras;", sum(1 for t in talks if len(t["insights"]) < 3), "com <3 insights;",
      sum(1 for t in talks if not t["quote"]), "sem trecho")
