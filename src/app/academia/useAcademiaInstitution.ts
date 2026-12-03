// Leitura institucional da Academia: papel e organização são resolvidos pelo SERVIDOR a partir da sessão.
// O cliente envia só o token; o papel escolhido na prática didática nunca sai daqui.
import { useCallback, useEffect, useState } from "react";
import { currentIvoAccessToken } from "../../components/ivo/ivo-session";
import { supabase } from "../../integrations/supabase/client";
import { loadAcademiaContextFn } from "../../lib/api/academia-context.functions";
import { validateAcademiaProposalFn } from "../../lib/api/academia-proposal.functions";
import { signalFromContext, type AcademiaContext } from "../../engine/learning/academia-context";
import type { AcademiaCandidate } from "../../engine/learning/academia-proposal";
import type { AuthorizedSignal } from "../../engine/learning/study-progress";
import type { AcademiaProposalOutcome } from "../../lib/ivo/academia-proposal.server";
import { resolveFactorLinks, SYNTHETIC_LINK_KEY } from "../../engine/learning/factor-links";

export type AcademiaInstitution =
  | { status: "demo" }
  | { status: "loading" }
  /** Q2 não contratado/habilitado para a empresa: não é falha e não adianta repetir. */
  | { status: "not_enabled" }
  | { status: "unavailable"; message: string; retry: () => void }
  | {
      status: "ready";
      context: AcademiaContext;
      suggestion: AuthorizedSignal | null;
      syntheticLink: boolean;
      validate: (minuta: AcademiaCandidate) => Promise<AcademiaProposalOutcome>;
    };

async function validate(minuta: AcademiaCandidate): Promise<AcademiaProposalOutcome> {
  try {
    const accessToken = await currentIvoAccessToken();
    return await validateAcademiaProposalFn({
      data: { accessToken, confirmadaPelaPessoa: true, minuta },
    });
  } catch {
    return {
      ok: false,
      category: "network",
      error: "Não foi possível validar agora. Sua minuta continua aqui; tente de novo.",
    };
  }
}

/** `sessionKey` muda com a conta: quem consome remonta e não leva minuta de uma organização para outra. */
export function useAcademiaInstitution(institutional: boolean, roleId: string | null) {
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const [sessionKey, setSessionKey] = useState("demo");
  const [state, setState] = useState<AcademiaInstitution>({ status: "demo" });

  useEffect(() => {
    if (!institutional) {
      setSessionKey("demo");
      return;
    }
    void supabase.auth
      .getSession()
      .then(({ data }) => setSessionKey(data.session?.user.id ?? "demo"));
    const { data } = supabase.auth.onAuthStateChange((_event, session) =>
      setSessionKey(session?.user.id ?? "demo"),
    );
    return () => data.subscription.unsubscribe();
  }, [institutional]);

  useEffect(() => {
    if (!institutional || !roleId) {
      setState({ status: "demo" });
      return;
    }
    let active = true;
    setState({ status: "loading" });
    const unavailable = (message: string) =>
      active && setState({ status: "unavailable", message, retry });
    void (async () => {
      try {
        const accessToken = await currentIvoAccessToken();
        const outcome = await loadAcademiaContextFn({ data: { accessToken } });
        if (!outcome.ok) {
          if (outcome.category !== "module_disabled") return unavailable(outcome.error);
          if (active) setState({ status: "not_enabled" });
          return;
        }
        const { links, synthetic } = resolveFactorLinks({
          dev: Boolean(import.meta.env?.DEV),
          hostname: window.location.hostname,
          syntheticFactor: window.localStorage.getItem(SYNTHETIC_LINK_KEY) ?? undefined,
        });
        const suggestion = signalFromContext(outcome.context, roleId, links);
        if (active)
          setState({
            status: "ready",
            context: outcome.context,
            suggestion,
            syntheticLink: synthetic && suggestion !== null,
            validate,
          });
      } catch {
        unavailable("O contexto da organização não pôde ser carregado agora.");
      }
    })();
    return () => {
      active = false;
    };
  }, [institutional, roleId, sessionKey, attempt, retry]);

  return { institution: state, sessionKey };
}
