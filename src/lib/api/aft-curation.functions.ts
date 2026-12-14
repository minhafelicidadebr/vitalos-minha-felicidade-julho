// Server functions da curadoria AFT. POST; o payload é validado com `.strict()` dentro do módulo de
// servidor (organização, papel e horário do cliente são recusados). Autorização, licença e
// elegibilidade em src/lib/academia/aft-curation.server.ts. Sem store aprovado, respondem
// "desligado"/"indisponível": a capacidade ACADEMIA_DISTRIBUTION segue desligada.
import { createServerFn } from "@tanstack/react-start";

const passThrough = (data: unknown) => data;

export const readAftFeedFn = createServerFn({ method: "POST" })
  .inputValidator(passThrough)
  .handler(async ({ data }) =>
    (await import("@/lib/academia/aft-curation.server")).readAftFeed(data),
  );

export const openAftEditionFn = createServerFn({ method: "POST" })
  .inputValidator(passThrough)
  .handler(async ({ data }) =>
    (await import("@/lib/academia/aft-curation.server")).openAftEdition(data),
  );

export const readAftCurationFn = createServerFn({ method: "POST" })
  .inputValidator(passThrough)
  .handler(async ({ data }) =>
    (await import("@/lib/academia/aft-curation.server")).readAftCuration(data),
  );

export const runAftCommandFn = createServerFn({ method: "POST" })
  .inputValidator(passThrough)
  .handler(async ({ data }) =>
    (await import("@/lib/academia/aft-curation.server")).runAftCommand(data),
  );
