import { sanitizeAuthReturnTo } from "./auth-redirect";

// Limita a espera da interface, sem cancelar ou reenviar a operação no provedor.
export async function withAuthDeadline<T>(operation: PromiseLike<T>, ms = 12000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(operation),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("auth_deadline")), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export type AuthDestination =
  | { kind: "ready"; to: string }
  | { kind: "invalid_link" | "session_unavailable" | "profile_unavailable" };

/**
 * Pouso depois do login por papel do pack empresarial. Antes só RH_ADMIN, DIRETOR e SST iam para /rh e todo o
 * resto caía em /colaborador: liderança, SST real (SST_PROFISSIONAL), CHRO, C-Level e holding pousavam na casa
 * do colaborador (achado de 30/11/2026). Os valores espelham ROLE_HOME (AppShell); um teste confere a paridade.
 * Papéis de outros packs e valores desconhecidos seguem o comportamento anterior. É só navegação: as rotas e os
 * servidores continuam sendo a autoridade.
 */
export const ENTERPRISE_LOGIN_HOME: Readonly<Record<string, string>> = {
  COLABORADOR: "/colaborador",
  EMBAIXADOR: "/embaixador",
  LIDER_EQUIPE: "/lider",
  RH_ADMIN: "/rh",
  CHRO: "/rh",
  C_LEVEL: "/clevel",
  SST_PROFISSIONAL: "/sst",
  CIPA_MEMBRO: "/sst",
  HOLDING_ADMIN: "/holding",
};

// Resolve apenas navegação. As rotas e serviços mantêm a autorização.
export async function resolveAuthDestination(
  dependencies: {
    session: () => Promise<{ user: { id: string } } | null>;
    profile: (id: string) => PromiseLike<{ data: { role?: string } | null; error: unknown }>;
  },
  requestedReturnTo?: string,
): Promise<AuthDestination> {
  let session;
  try {
    session = await withAuthDeadline(dependencies.session(), 6000);
  } catch {
    return { kind: "session_unavailable" };
  }
  if (!session) return { kind: "invalid_link" };
  const safeReturnTo = sanitizeAuthReturnTo(requestedReturnTo);
  if (safeReturnTo) return { kind: "ready", to: safeReturnTo };
  try {
    const profile = await withAuthDeadline(dependencies.profile(session.user.id), 8000);
    // Erro não significa ausência: nunca inicia onboarding por falha de consulta.
    if (profile.error) return { kind: "profile_unavailable" };
    if (!profile.data) return { kind: "ready", to: "/onboarding" };
    const role = profile.data.role ?? "";
    const home = Object.hasOwn(ENTERPRISE_LOGIN_HOME, role)
      ? ENTERPRISE_LOGIN_HOME[role]
      : undefined;
    return {
      kind: "ready",
      to: home ?? (["RH_ADMIN", "DIRETOR", "SST"].includes(role) ? "/rh" : "/colaborador"),
    };
  } catch {
    return { kind: "profile_unavailable" };
  }
}
