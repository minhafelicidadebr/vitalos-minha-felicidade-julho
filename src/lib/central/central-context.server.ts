import { projectMeteStudy } from "./mete-study.server";
import { cycleAnswer } from "./answer-fidelity";
import { projectPractice, type Practice } from "./practice.server";
import { projectLesson, type Lesson } from "./lesson.server";
// Central de Implementação · contexto montado NO SERVIDOR, para qualquer perfil institucional.
//
// Reaproveita o contexto do Guia da Jornada (loadGuideJourney): sessão, papel, módulos,
// tarefas e capacidades vêm dos fluxos existentes, e a perspectiva vem do papel da sessão
// (guide-role). Nada individual de outras pessoas sai daqui: só o contexto da própria
// sessão e o resumo editorial das etapas, com a voz da PRÓPRIA perspectiva.
import type { GuideLens, GuidePerspective } from "@/domain/guide/guide-types";
import { loadGuideJourney, type GuideContextDeps } from "@/lib/guide/guide-context.server";
import type { GuideServerContext } from "@/lib/guide/guide-entry";
import type { CentralLensSummary } from "./central-stations";

/** Voz de cada perspectiva por etapa: só para quem demonstra (perspectiva "plataforma"). */
export type CentralDemoVoices = Record<GuideLens, Partial<Record<GuidePerspective, string>>>;

export type CentralOutcome =
  | {
      ok: true;
      context: GuideServerContext;
      answer?: ReturnType<typeof cycleAnswer>;
      practice?: Practice | null;
      studyCase?: NonNullable<Awaited<ReturnType<typeof projectMeteStudy>>>;
      lesson?: Lesson | null;
      lenses: CentralLensSummary[];
      perspectives: { id: GuidePerspective; label: string }[];
      /** Presente só para a perspectiva "plataforma": habilita o "Ver como…" sem nova chamada. */
      demoVoices?: CentralDemoVoices;
    }
  | { ok: false; category: string; error: string };

export async function loadCentral(
  input: { accessToken?: string },
  deps: GuideContextDeps = {},
): Promise<CentralOutcome> {
  const journey = await loadGuideJourney(input, deps);
  if (!journey.ok) return journey;
  const perspective = journey.context.perspective;
  const lenses: CentralLensSummary[] = journey.content.lenses.map((l) => ({
    lens: l.lens,
    title: l.title,
    instrument: l.instrument,
    question: l.question,
    ...(l.voices[perspective] ? { voice: l.voices[perspective] } : {}),
  }));
  const studyCase = await projectMeteStudy(journey.context);
  const lesson = await projectLesson(journey.content, journey.context);
  const practice = lesson ? null : await projectPractice(journey.context);
  return {
    ok: true,
    context: journey.context,
    answer: cycleAnswer(journey.context),
    ...(studyCase ? { studyCase } : {}),
    lesson,
    ...(practice ? { practice } : {}),
    lenses,
    perspectives: journey.content.perspectives,
    ...(perspective === "plataforma"
      ? {
          demoVoices: Object.fromEntries(
            journey.content.lenses.map((l) => [l.lens, l.voices]),
          ) as CentralDemoVoices,
        }
      : {}),
  };
}
