// Vínculos editoriais VERIFICÁVEIS entre um fator publicado e um tema da Academia. A tabela de produção está
// VAZIA de propósito: a matriz de drivers é correspondência editorial e não autoriza vínculo institucional.
// Para exercitar o estado "recomendação ligada à leitura" existe um vínculo SINTÉTICO, que só vale no servidor
// de desenvolvimento, em localhost e com o nome do fator gravado nesta chave do navegador de teste.

export type FactorLinks = Readonly<Record<string, { theme: string; verifiableLink: string }>>;

export const ACADEMIA_FACTOR_LINKS: FactorLinks = {};
export const SYNTHETIC_LINK_KEY = "vitalos:academia:synthetic-link";

export function resolveFactorLinks(env: {
  dev: boolean;
  hostname: string;
  syntheticFactor?: string;
}): { links: FactorLinks; synthetic: boolean } {
  const factor = env.syntheticFactor?.trim();
  if (!env.dev || !["localhost", "127.0.0.1"].includes(env.hostname) || !factor)
    return { links: ACADEMIA_FACTOR_LINKS, synthetic: false };
  return {
    links: {
      [factor]: {
        theme: "voz dos trabalhadores (vínculo sintético de teste)",
        verifiableLink: "https://doi.org/10.1111/1467-8551.12469",
      },
    },
    synthetic: true,
  };
}
