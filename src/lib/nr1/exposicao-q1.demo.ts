// Exposição de DEMONSTRAÇÃO: a persona de setor do pack ativo, sempre com selo "demonstração".
// Nunca importado pelo caminho real (teste de origem em exposicao-q1.test.ts).
import { getSectorExposure } from "@/mocks/nr1-sector-exposure";
import { NR1_CROSSWALK } from "@/mocks/nr1-crosswalk-mock";
import { exposicoesPublicaveis, type ExposicaoQ1 } from "./exposicao-q1";

export function exposicaoDemo(packId: string): ExposicaoQ1 {
  const dims = getSectorExposure(packId).map((e) => ({ dimensionId: e.dimensionId, loadScore: e.load, visible: e.visible !== false }));
  const { exposures, protegidas } = exposicoesPublicaveis(dims);
  return { origem: "demo_setor", packId, exposures, protegidas, matrixVersion: NR1_CROSSWALK.version };
}
