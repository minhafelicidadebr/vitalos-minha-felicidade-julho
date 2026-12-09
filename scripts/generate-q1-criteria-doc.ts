// Gera docs/vitalos/criterios/Q1_CRITERIOS_V1.md a partir do contrato do motor.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { Q1_CRITERIA_V1 } from "../src/engine/nr1/q1-criteria";
import { Q1_CRITERIA_DOC_PATH, renderQ1CriteriaDocument } from "../src/domain/nr1/q1-criteria-document";

mkdirSync(dirname(Q1_CRITERIA_DOC_PATH), { recursive: true });
writeFileSync(Q1_CRITERIA_DOC_PATH, renderQ1CriteriaDocument(Q1_CRITERIA_V1));
console.log(`gerado ${Q1_CRITERIA_DOC_PATH}`);
