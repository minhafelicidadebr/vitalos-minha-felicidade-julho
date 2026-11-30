// URLs oficiais geradas só de identificadores validados; nunca de texto livre.
const SLUG = /^[a-z0-9_]{3,120}$/;

export function isValidProviderId(id: string): boolean {
  return SLUG.test(id);
}

export function watchUrl(providerId: string): string | null {
  return isValidProviderId(providerId) ? `https://www.ted.com/talks/${providerId}` : null;
}

/** `language=pt-br` é configuração candidata: o selo de legenda só vale depois de testar no player. */
export function embedUrl(providerId: string, language: string | null = "pt-br"): string | null {
  if (!isValidProviderId(providerId)) return null;
  if (language !== null && !/^[a-z]{2}(-[a-z]{2})?$/.test(language)) return null;
  return `https://embed.ted.com/talks/${providerId}${language ? `?language=${language}` : ""}`;
}
