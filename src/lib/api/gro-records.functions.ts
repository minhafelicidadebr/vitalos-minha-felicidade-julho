// Server functions da tela GRO (RH/SST) e da leitura pública por link.
// Autorização e regras ficam em `@/lib/nr1/gro-workspace.server`; aqui só o contrato de entrada.
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const base = {
  accessToken: z.string().min(10).optional(),
  cycle: z.string().regex(/^(20[0-9]{2}|2100)-T[1-4]$/).optional(),
};
const kind = z.enum(["inventario", "plano", "transparencia", "criterios"]);
const audience = z.enum(["trabalhadores", "sindicato", "inspecao"]);

export const loadGroWorkspaceFn = createServerFn({ method: "POST" })
  .inputValidator(z.object(base).strict())
  .handler(async ({ data }) => (await import("@/lib/nr1/gro-workspace.server")).loadGroWorkspace(data));

// A ficha passa por `lerFichaAbertura` no servidor (validação estrutural completa).
export const saveGroFormFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ ...base, ficha: z.record(z.unknown()) }).strict())
  .handler(async ({ data }) => (await import("@/lib/nr1/gro-workspace.server")).saveGroForm(data));

export const emitGroDocumentFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ ...base, kind, canalResposta: z.string().max(300).optional() }).strict())
  .handler(async ({ data }) => (await import("@/lib/nr1/gro-workspace.server")).emitGroDocument(data));

export const signGroDocumentFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ ...base, versionId: z.string().uuid(), signerName: z.string().max(160) }).strict())
  .handler(async ({ data }) => (await import("@/lib/nr1/gro-workspace.server")).signGroDocument(data));

export const createGroLinkFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ ...base, audience, validDays: z.number().int().min(1).max(365) }).strict())
  .handler(async ({ data }) => (await import("@/lib/nr1/gro-workspace.server")).createGroLink(data));

export const revokeGroLinkFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ ...base, linkId: z.string().uuid() }).strict())
  .handler(async ({ data }) => (await import("@/lib/nr1/gro-workspace.server")).revokeGroLink(data));

// Sem login. Comprimento fora da faixa não dá erro de validação distinto: vira a mesma resposta
// vazia no servidor (quem tenta adivinhar não aprende o motivo). O conteúdo é jsonb livre: volta
// como texto JSON e a página faz o parse.
export const readGroPublicFn = createServerFn({ method: "POST" })
  .inputValidator(z.object({ token: z.string().max(512) }).strict())
  .handler(async ({ data }): Promise<string | null> => {
    const r = await (await import("@/lib/nr1/gro-workspace.server")).loadGroPublic(data.token);
    return r ? JSON.stringify(r) : null;
  });
