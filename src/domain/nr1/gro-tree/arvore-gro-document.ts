// Documento da Árvore GRO do Q1 GERADO a partir do catálogo (arvore-gro-q1.v1.json).
// Nada aqui é digitado à mão além dos rótulos das situações: folhas, exigências, contagens e
// fatias vêm do catálogo. O arquivo versionado em docs/vitalos/nr1/ é a saída deste gerador; o
// teste de paridade compara as duas coisas e recalcula as contagens a partir das tabelas.

import { resumirArvoreGro, SITUACOES_GRO, type ArvoreGro, type SituacaoGro } from "./arvore-gro";

export const ARVORE_GRO_DOC_PATH = "docs/vitalos/nr1/ARVORE_GRO_Q1.md";

export const SITUACAO_LABEL: Record<SituacaoGro, string> = {
  diferencial: "Diferencial",
  ja_fazemos: "Já fazemos",
  parcial: "Parcial",
  lacuna: "Lacuna",
};

export const SITUACAO_SIGNIFICADO: Record<SituacaoGro, string> = {
  diferencial: "A VitalOS vai além do que a exigência pede.",
  ja_fazemos: "A evidência já é produzida hoje.",
  parcial: "Existe parte da evidência; a fatia indicada completa.",
  lacuna: "Ainda não há evidência; a fatia indicada cria.",
};

const cell = (s: string) => s.replace(/\|/g, "\\|");

export function renderArvoreGroDocument(a: ArvoreGro): string {
  const r = resumirArvoreGro(a);
  const out: string[] = [];
  out.push(`# Árvore GRO do Q1 · ${a.versao}`);
  out.push("");
  out.push(`> Documento GERADO de \`src/domain/nr1/gro-tree/arvore-gro-q1.v1.json\` por`);
  out.push(`> \`bun run docs:arvore-gro\`. Não edite à mão: o teste de paridade falha se divergir.`);
  out.push("");
  out.push(`- **Data do catálogo:** ${a.data}`);
  out.push(`- **Fonte:** ${a.fonte}`);
  out.push(
    "- **Leitura:** cada folha liga uma exigência à evidência que a VitalOS produz ou vai produzir. " +
      "O mapa mostra evidência; ele não atesta conformidade legal. A avaliação para GRO/PGR é do " +
      "profissional legalmente habilitado.",
  );
  out.push("");

  out.push("## 1. Situações");
  out.push("");
  out.push("| Código | Situação | Significado | Folhas |");
  out.push("|---|---|---|---|");
  for (const s of SITUACOES_GRO) out.push(`| ${s} | ${SITUACAO_LABEL[s]} | ${SITUACAO_SIGNIFICADO[s]} | ${r.porSituacao[s]} |`);
  out.push(`| total | | | ${r.total} |`);
  out.push("");

  out.push("## 2. Resumo por ramo");
  out.push("");
  out.push(`| Ramo | Nome | ${SITUACOES_GRO.map((s) => SITUACAO_LABEL[s]).join(" | ")} | Total |`);
  out.push(`|---|---|${SITUACOES_GRO.map(() => "---").join("|")}|---|`);
  for (const p of r.porRamo)
    out.push(`| ${p.ramo} | ${cell(p.nome)} | ${SITUACOES_GRO.map((s) => p.porSituacao[s]).join(" | ")} | ${p.total} |`);
  out.push("");

  out.push("## 3. Folhas");
  out.push("");
  for (const ramo of a.ramos) {
    out.push(`### Ramo ${ramo.id} · ${ramo.nome}`);
    out.push("");
    out.push("| Folha | Título | Exigência | Situação | Fatias | Evidência esperada |");
    out.push("|---|---|---|---|---|---|");
    for (const f of a.folhas.filter((x) => x.ramo === ramo.id))
      out.push(
        `| ${f.id} | ${cell(f.titulo)} | ${cell(f.exigencia)} | ${f.situacao} | ${f.fatias.join(", ") || "—"} | ${cell(f.evidencia)} |`,
      );
    out.push("");
  }

  out.push("## 4. Fatias");
  out.push("");
  out.push("| Fatia | Nome | Folhas que ajuda a fechar |");
  out.push("|---|---|---|");
  for (const [code, nome] of Object.entries(a.fatias))
    out.push(`| ${code} | ${cell(nome)} | ${r.folhasPorFatia[code]!.join(", ") || "—"} |`);
  out.push("");
  out.push("Subitens citados devem ser conferidos na NR-1 vigente antes de qualquer uso externo.");
  out.push("");
  return out.join("\n");
}
