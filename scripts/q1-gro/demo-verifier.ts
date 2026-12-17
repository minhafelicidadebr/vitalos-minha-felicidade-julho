// Gera o verificador scrypt-v1 da senha da demonstração LOCAL (uso: abrir-painel.ps1).
// A senha nunca é gravada; só o verificador vai para a variável de ambiente do servidor local.
import { createPresentationVerifier } from "@/lib/presentation/access.server";

const senha = process.argv[2];
if (!senha) throw new Error("uso: bun scripts/q1-gro/demo-verifier.ts <senha-local>");
console.log(await createPresentationVerifier(senha));
