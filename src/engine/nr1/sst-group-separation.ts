// Q1 · SST designado · CADASTRO de grupos expostos separado do ESTADO DE PUBLICAÇÃO (P-S-1).
//
// Cadastro = os grupos declarados na preparação, na ordem declarada, sem nenhum atributo que
// dependa das respostas. Publicação = se a leitura POR GRUPO sai neste ciclo. Regra tudo-ou-nada:
// se qualquer recorte da partição precisaria ser suprimido (n < k ou por diferença), nenhum grupo
// recebe leitura própria (adesão, sinal do inventário, triagem) e só sai o agregado. Assim, cruzar
// o cadastro com a publicação não aponta qual grupo foi suprimido: nem por diferença, nem pela
// ordem, nem pela quantidade de linhas, nem entre ciclos (o estado "retido" tem sempre a mesma forma).

import type { CoverageResult } from "./coverage-engine";
import type { InventoryGroupInput } from "./inventory-draft-engine";
import { publishCoverage, type PublishedCoverage } from "./publication-projection";
import type { SentinelResult } from "./sentinel-triage-engine";
import type { PublishedSentinel } from "./publication-projection";

export type GroupPublication = "publicado" | "retido";

export interface SstGroupViews {
  /** Cadastro: ids na ordem declarada. Não muda com as respostas. */
  cadastro: string[];
  publication: GroupPublication;
  coverage: PublishedCoverage;
}

export function groupPublicationOf(coverage: CoverageResult): GroupPublication {
  return coverage.recortes.some((r) => r.cell.state === "protected") ? "retido" : "publicado";
}

export function splitCadastroPublicacao(declaredOrder: readonly string[], coverage: CoverageResult): SstGroupViews {
  const publication = groupPublicationOf(coverage);
  const pub = publishCoverage(coverage);
  return {
    cadastro: [...declaredOrder],
    publication,
    coverage: publication === "publicado" ? pub : { ...pub, recortes: [] },
  };
}

/** Inventário: com publicação retida, nenhum grupo recebe carga (todos ficam iguais). */
export function maskInventoryGroups(groups: readonly InventoryGroupInput[], publication: GroupPublication): InventoryGroupInput[] {
  return publication === "publicado"
    ? groups.map((g) => ({ ...g }))
    : groups.map((g) => ({ groupId: g.groupId, visible: false, dimensions: [] }));
}

/** Triagem: tudo-ou-nada na partição divulgada; com qualquer recorte protegido, só o total sai. */
export function publishSentinelAllOrNothing(r: SentinelResult): PublishedSentinel {
  if (r.status !== "computed") return r;
  const anyProtected = r.partitions.some((p) => p.recortes.some((x) => x.disclosure.state === "protected"));
  return {
    ...r,
    partitions: r.partitions.map((p) => ({
      partitionId: p.partitionId,
      recortes: anyProtected
        ? []
        : p.recortes.filter((x) => x.disclosure.state !== "not_disclosed").map((x) => ({ key: x.key, disclosure: x.disclosure })),
    })),
  };
}
