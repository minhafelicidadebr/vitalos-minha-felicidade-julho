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

export function passportGuidance({ state, measuredOn }: Evidence, role?: string | null) {
  switch (state) {
    case "available":
      return [
        publishedAdvice[perspectiveForRole(role)],
        measuredOn
          ? "Mesmo com data de aferição, comparar períodos exige verificar população e método."
          : "A data de aferição está pendente. Evite concluir que houve melhora ou piora.",
      ];
    case "protected":
      return [
        "Aguarde a devolutiva autorizada. Não tente identificar participantes nem estimar o resultado retido.",
      ];
    case "collecting":
      return [
        "A coleta segue aberta. Consulte o calendário do ciclo antes de esperar uma devolutiva.",
      ];
    case "no_data":
      return [
        "Confirme a situação da onda com o responsável pelo ciclo. A ausência de leitura não indica nota zero.",
      ];
    default:
      return [
        "Suspenda a interpretação. Confira as pendências no passaporte com o responsável metodológico.",
      ];
  }
}
