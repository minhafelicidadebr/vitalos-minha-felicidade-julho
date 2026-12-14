import { practices } from "@/features/florencia/practices";
import { perspectiveForRole } from "@/domain/guide/guide-role";
import type { readingPassport } from "@/lib/ivo/reading-passport";

type Evidence = Pick<ReturnType<typeof readingPassport>, "state" | "measuredOn">;

const publishedAdvice = {
  rh: "Escolha um fator publicado e prepare uma pergunta para a equipe sobre o que pode melhorar no trabalho.",
  lideranca:
    "Pergunte à equipe que mudança na rotina ajudaria naquele fator. Evite pedir que alguém revele sua resposta.",
  direcao:
    "Pergunte que apoio a equipe precisa para agir. Evite generalizar o resultado para toda a organização.",
  sst: "Confira os limites do instrumento antes de discutir condições de trabalho. A leitura coletiva não permite diagnóstico individual.",
  plataforma: "Confira a consistência da publicação com o responsável metodológico.",
  colaborador: "Use apenas a devolutiva autorizada para refletir sobre uma mudança na rotina.",
};

const lessons = {
  available: {
    ...practices.science,
    conclusion:
      "Os fatores publicados descrevem os grupos consultados. Uma média coletiva não descreve cada pessoa.",
  },
  protected: {
    ...practices.privacy,
    conclusion: "Há uma restrição de publicação. Ela informa o limite de acesso.",
    limit: "O resultado retido não permite inferir como o grupo se sente.",
    action:
      "Aguarde a devolutiva autorizada. Não tente identificar participantes nem estimar o resultado retido.",
  },
  review: {
    ...practices.decision,
    conclusion: "O passaporte sinalizou uma inconsistência.",
    limit: "Ainda não sabemos se a leitura corresponde à fonte e aos critérios declarados.",
    action:
      "Suspenda a interpretação. Confira as pendências no passaporte com o responsável metodológico.",
  },
  collecting: {
    ...practices.participation,
    conclusion: "A coleta está aberta e ainda não há leitura publicada.",
    limit: "Ainda não sabemos qual será o resultado dos grupos elegíveis.",
    action: "Consulte o calendário do ciclo para saber quando verificar a devolutiva.",
  },
  no_data: {
    ...practices.missing,
    conclusion: "Não há leitura publicada nesta consulta.",
    limit:
      "A ausência de leitura não indica nota zero nem explica por que o resultado está indisponível.",
    action: "Confirme a situação da onda com o responsável pelo ciclo.",
  },
} as const satisfies Record<
  Evidence["state"],
  (typeof practices)[keyof typeof practices] & {
    conclusion: string;
    limit?: string;
    action?: string;
  }
>;
export function passportGuidance({ state, measuredOn }: Evidence, role?: string | null) {
  if (state !== "available") return Object.hasOwn(lessons, state) ? lessons[state] : lessons.review;
  return {
    ...lessons.available,
    action: publishedAdvice[perspectiveForRole(role)],
    limit: measuredOn
      ? "Mesmo com data de aferição, comparar períodos exige verificar população e método."
      : "A data de aferição está pendente. Evite concluir que houve melhora ou piora.",
  };
}
