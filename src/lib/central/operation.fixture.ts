// Sessão e persistência em memória. O painel gestor e o leitor de publicação são os reais.
import { ID, q2Deps } from "@/lib/ivo/ivo-journey.fixture";
import { authorizeIvoSession, loadIvoQ2ReadingForSession } from "@/lib/ivo/ivo-q2-reading.server";
import { loadFibtManagerControlCenterAsAdmin } from "@/lib/fibt/fibt-manager-control-center.server";
import type { GuideContextDeps } from "@/lib/guide/guide-context.server";
import { loadCentral } from "./central-context.server";

export function syntheticCycle() {
  const accessToken = "token-alfa-admin";
  const q = q2Deps();
  const store = q.store!;
  let published = false;
  const snapshots = store.listPublishedSnapshots;
  store.listPublishedSnapshots = async (wave) => (published ? snapshots(wave) : []);
  const locate = q.locateLatestWave!;
  let started = false;
  q.locateLatestWave = async (org) => (started ? locate(org) : null);
  const deps: GuideContextDeps = {
    authorize: (t) => authorizeIvoSession(t, q),
    readModules: async () => [{ module: "Q2", enabled: true }],
    loadLoop: async () => ({ ok: true, plans: [] }),
    loadFeedback: async () => ({ ok: true, plans: [] }),
    environment: () => "local",
    readQ2: (t) => loadIvoQ2ReadingForSession({ accessToken: t }, q),
  };
  return {
    start() {
      started = true;
    },
    async publish() {
      const auth = await authorizeIvoSession(accessToken, q);
      if (!auth.ok) throw Error("sessão recusada");
      started = true;
      const result = await loadFibtManagerControlCenterAsAdmin(
        auth.orgId,
        ID.waveAlfa,
        { publisherAccessToken: accessToken },
        {
          ...q,
          advancePublication: async (wave, ids, token) => {
            // Substituto local da RPC de publicação, restrito à coorte elegível da fixture.
            if (wave !== ID.waveAlfa || token !== accessToken || !ids.includes(ID.a1))
              throw Error("fora do escopo");
            published = true;
            return { attempted: ids.length, advanced: 1, failed: 0 };
          },
        },
      );
      if (!result.ok || !published) throw Error("publicação sintética falhou");
    },
    read: () => loadIvoQ2ReadingForSession({ accessToken }, q),
    load: (over: GuideContextDeps = {}) => loadCentral({ accessToken }, { ...deps, ...over }),
  };
}
