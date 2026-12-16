// Gera docs/vitalos/nr1/ARVORE_GRO_Q1.md a partir do catálogo da árvore GRO do Q1.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { ARVORE_GRO_Q1_V1 } from "../src/domain/nr1/gro-tree/arvore-gro";
import { ARVORE_GRO_DOC_PATH, renderArvoreGroDocument } from "../src/domain/nr1/gro-tree/arvore-gro-document";

mkdirSync(dirname(ARVORE_GRO_DOC_PATH), { recursive: true });
writeFileSync(ARVORE_GRO_DOC_PATH, renderArvoreGroDocument(ARVORE_GRO_Q1_V1));
console.log(`gerado ${ARVORE_GRO_DOC_PATH}`);
