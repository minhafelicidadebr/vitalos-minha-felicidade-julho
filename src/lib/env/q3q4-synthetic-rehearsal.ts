// Habilitação do ENSAIO SINTÉTICO de Q3 (PERMA+V) e Q4 (VIA-T) na pilha
// descartável. Não habilita coleta empresarial real.
//
// Só o servidor decide, a partir do próprio ambiente. Nada que venha do
// formulário, da URL ou do payload liga este modo. As quatro condições são
// cumulativas:
//   · VITALOS_Q3Q4_SYNTHETIC_REHEARSAL = "enabled";
//   · runtime e banco declarados locais (mesma regra do vínculo sintético da Academia);
//   · SUPABASE_URL em loopback (127.0.0.1, localhost ou ::1).
// Em qualquer outro caso, a criação empresarial de ondas PERMA e VIA_T segue
// bloqueada como "em preparação" (wave-admin.server.ts).

const LOOPBACK = new Set(["127.0.0.1", "localhost", "[::1]", "::1"]);

export function isQ3Q4SyntheticRehearsal(env: Readonly<Record<string, string | undefined>>): boolean {
  if (env.VITALOS_Q3Q4_SYNTHETIC_REHEARSAL !== "enabled") return false;
  if (env.VITALOS_RUNTIME_ENV !== "local" || env.VITALOS_DB_TARGET !== "local") return false;
  try {
    return LOOPBACK.has(new URL(env.SUPABASE_URL ?? "").hostname);
  } catch {
    return false;
  }
}
