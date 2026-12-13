import type { GuideServerContext } from "@/lib/guide/guide-entry";
import { exercises } from "./practice-cases.server";
import { sha256 } from "./editorial-digest.server";
import { practiceScope } from "./practice-scope";

type Role = keyof typeof exercises;
type Edition = Readonly<{ state: "review" | "withdrawn"; version: string; digest: string }>;
export const editions: Readonly<Record<Role, Edition>> = {
  rh: {
    state: "review",
    version: "1.0.0",
    digest: "946ef47f906150504645a761d82858cbc193e8b6fa334f0bf2a252a54b0c610e",
  },
  lideranca: {
    state: "review",
    version: "1.0.0",
    digest: "43a37cebfd2fed43b0ccde6a54417a8c2971540460047025fe3678cd8569f7ff",
  },
  sst: {
    state: "review",
    version: "1.0.0",
    digest: "cce8fce24c22d67339b2f2ffae6969ee8699ac2112acb34926111f6d0abd95ed",
  },
  colaborador: {
    state: "review",
    version: "1.0.0",
    digest: "d5dc53d833b8ce71059e2dc8f9df5ed5a0fe835f250ac310a1fac660c1c3a644",
  },
  direcao: {
    state: "review",
    version: "1.0.0",
    digest: "e4ac75f032521014c79e6021f38aa0cae204acc3724c11923060ef259ac8e1c2",
  },
};
for (const entry of Object.values(editions)) Object.freeze(entry);
Object.freeze(editions);

export async function projectPractice(
  ctx: GuideServerContext,
  registry: Partial<Record<Role, Edition>> = editions,
) {
  const scope = practiceScope(ctx);
  if (!scope || !Object.hasOwn(exercises, scope.role)) return null;
  const { role, lens } = scope;
  const edition = registry[role];
  if (edition?.state !== "review") return null;
  const { version, digest } = edition;
  try {
    const snapshot = JSON.stringify({ role, version, content: exercises[role] });
    if ((await sha256(snapshot)) !== digest) return null;
    const content = JSON.parse(snapshot).content as (typeof exercises)[Role];
    return { role, lens, version, content };
  } catch {
    return null;
  }
}
export type Practice = NonNullable<Awaited<ReturnType<typeof projectPractice>>>;
