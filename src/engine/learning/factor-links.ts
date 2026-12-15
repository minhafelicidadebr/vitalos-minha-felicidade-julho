// Vínculos editoriais VERIFICÁVEIS entre um fator publicado e um estudo da Academia. A tabela de produção está
// VAZIA de propósito: correspondência editorial de drivers não autoriza vínculo institucional. O vínculo
// SINTÉTICO serve só para exercitar o estado "prática motivada pela leitura" em ambiente local descartável.

export type FactorLinks = Readonly<
  Record<string, { theme: string; verifiableLink: string; estudoId: string }>
>;

export const ACADEMIA_FACTOR_LINKS: FactorLinks = {};
export const SYNTHETIC_LINK_KEY = "vitalos:academia:synthetic-link";

function syntheticLink(factor: string): FactorLinks {
  return {
    [factor]: {
      theme: "voz dos trabalhadores (vínculo sintético de teste)",
      verifiableLink: "https://doi.org/10.1111/1467-8551.12469",
      estudoId: "plano-se-entao",
    },
  };
}

/** Navegador: só no servidor de desenvolvimento, em localhost, com o fator gravado na chave de teste. */
export function resolveFactorLinks(env: {
  dev: boolean;
  hostname: string;
  syntheticFactor?: string;
}): { links: FactorLinks; synthetic: boolean } {
  const factor = env.syntheticFactor?.trim();
  if (!env.dev || !["localhost", "127.0.0.1"].includes(env.hostname) || !factor)
    return { links: ACADEMIA_FACTOR_LINKS, synthetic: false };
  return { links: syntheticLink(factor), synthetic: true };
}

/** Servidor: o sintético exige runtime E banco declarados locais; fora disso vale a tabela de produção. */
export function serverFactorLinks(env: Readonly<Record<string, string | undefined>>): FactorLinks {
  const factor = env.VITALOS_ACADEMIA_SYNTHETIC_FACTOR?.trim();
  return env.VITALOS_RUNTIME_ENV === "local" && env.VITALOS_DB_TARGET === "local" && factor
    ? syntheticLink(factor)
    : ACADEMIA_FACTOR_LINKS;
}
