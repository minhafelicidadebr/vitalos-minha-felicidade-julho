// Escopo e armazenamento do progresso de "Ciência em prática".
// O escopo vem da sessão (conta + papel institucional) ou da persona de demonstração.
// Enquanto a sessão carrega, nada é lido nem gravado (não mistura conta e demonstração).
import { useCallback, useEffect, useState } from "react";
import { useEffectiveRole } from "@/app/identity/useEffectiveRole";
import { useRealOrgSession } from "@/app/identity/useRealOrgSession";
import {
  EMPTY_PROGRESS,
  parseProgress,
  progressKey,
  type LoadNotice,
  type ProgressDoc,
} from "@/engine/learning/study-progress";
import { labRoleForEffectiveRole } from "@/app/academia/effective-lab-role";
import { CATALOG, type StudyRole } from "@/domain/academia/ciencia-em-pratica";

const IDS = CATALOG.map((c) => c.id);
const STUDY_ROLES: readonly StudyRole[] = ["colaborador", "lideranca", "rh", "sst"];

export interface StudyScope {
  ready: boolean;
  scope: string | null;
  institutional: boolean;
  role: StudyRole | null;
  orgName: string | null;
}

export function toStudyRole(roleId: string | null | undefined): StudyRole | null {
  const lab = labRoleForEffectiveRole(roleId);
  return lab && (STUDY_ROLES as readonly string[]).includes(lab) ? (lab as StudyRole) : null;
}

export function useStudyScope(): StudyScope {
  const ctx = useEffectiveRole();
  const { status, org } = useRealOrgSession();
  // Duas leituras da sessão podem chegar em momentos diferentes: só segue quando concordam.
  const pending =
    ctx.source === "pending" ||
    status === "loading" ||
    (ctx.source === "session") !== (status === "ready" && !!org);
  if (pending)
    return { ready: false, scope: null, institutional: false, role: null, orgName: null };
  const institutional = ctx.source === "session" && !!org;
  return {
    ready: true,
    institutional,
    role: toStudyRole(ctx.roleId),
    orgName: institutional ? org!.orgName : null,
    scope: institutional ? `u:${org!.userId}:${org!.role}` : `demo:${ctx.roleId ?? "visitante"}`,
  };
}

function readRaw(key: string): { raw: string | null; available: boolean } {
  try {
    return { raw: window.localStorage.getItem(key), available: true };
  } catch {
    return { raw: null, available: false };
  }
}

export function useStudyProgress(scope: string | null) {
  const [doc, setDoc] = useState<ProgressDoc>(EMPTY_PROGRESS);
  const [notice, setNotice] = useState<LoadNotice>("empty");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!scope) return;
    const { raw, available } = readRaw(progressKey(scope));
    if (!available) {
      setDoc(EMPTY_PROGRESS);
      setNotice("unavailable");
    } else {
      const r = parseProgress(raw, IDS);
      setDoc(r.doc);
      setNotice(r.notice);
    }
    setLoaded(true);
  }, [scope]);

  const save = useCallback(
    (next: ProgressDoc) => {
      setDoc(next);
      if (!scope) return;
      try {
        window.localStorage.setItem(progressKey(scope), JSON.stringify(next));
      } catch {
        setNotice("unavailable");
      }
    },
    [scope],
  );

  return { doc, notice, loaded, save };
}

export const NOTICE_TEXT: Record<LoadNotice, string | null> = {
  ok: null,
  empty: null,
  legacy:
    "Encontramos um progresso de uma versão anterior. Ele não pôde ser aproveitado e o estudo recomeça do início.",
  invalid: "O progresso salvo estava incompleto ou corrompido. O estudo recomeça do início.",
  unavailable:
    "O armazenamento deste navegador não está disponível. Você pode fazer os estudos, mas o progresso não será guardado ao recarregar.",
};
