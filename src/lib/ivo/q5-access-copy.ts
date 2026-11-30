import type { IvoFailureCategory } from "./ivo-views";

// A síntese do Q5 usa o carregador das ações do ciclo, cujo texto de recusa fala de FIB-T. Aqui a recusa
// por papel é explicada nos termos da própria síntese; as demais categorias mantêm a mensagem do servidor.
export function q5AccessMessage(category: IvoFailureCategory, serverMessage: string): string {
  if (category === "forbidden") {
    return (
      "A síntese do ciclo reúne as decisões, a execução e a aprendizagem registradas nas ações do plano. " +
      "Ela é aberta ao RH e às lideranças que têm ações atribuídas; seu papel não participa desses registros. " +
      "Próximo passo: para a sua parte, use a preparação do Q1 e a revisão técnica."
    );
  }
  return serverMessage;
}

// Mesma troca para a visão de trabalho da liderança: a recusa por papel fala das ações atribuídas.
export function leaderAccessMessage(category: IvoFailureCategory, serverMessage: string): string {
  if (category === "forbidden") {
    return (
      "As ações do ciclo são atribuídas às lideranças pelo RH; seu papel não tem ações atribuídas aqui. " +
      "Próximo passo: abra o seu painel pelo menu ou continue pela Academia."
    );
  }
  return serverMessage;
}
