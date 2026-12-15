import { describe, expect, test } from "bun:test";
import { allAvailabilityEntries } from "@/lib/guide/guide-entry";
import { centralSeal } from "./central-seal";

describe("Central · selo derivado do registro de disponibilidade", () => {
  test("os 10 ids do registro na pilha local verificada", () => {
    expect(Object.fromEntries(allAvailabilityEntries().map((e) => [e.id, centralSeal(e.id, "local")]))).toEqual({
      "q1.revisao": "Disponível",
      "q2.leitura": "Disponível",
      "q1.preparacao": "Disponível",
      "q1.coleta": "Em liberação",
      "q2.leitura_plano": "Disponível",
      "q2.execucao_lideranca": "Disponível",
      "q2.devolutiva_coletiva": "Disponível",
      "q3.vitalidade_001": "Exemplo educativo",
      "q4.percurso_individual": "Exemplo educativo",
      "q5.relatorio": "Exemplo educativo",
    });
  });

  test("os 10 ids do registro em produção: nada é Disponível sem verificação no ambiente", () => {
    expect(Object.fromEntries(allAvailabilityEntries().map((e) => [e.id, centralSeal(e.id, "producao")]))).toEqual({
      "q1.revisao": "Em liberação",
      "q2.leitura": "Em liberação",
      "q1.preparacao": "Em liberação",
      "q1.coleta": "Em liberação",
      "q2.leitura_plano": "Em liberação",
      "q2.execucao_lideranca": "Em liberação",
      "q2.devolutiva_coletiva": "Em liberação",
      "q3.vitalidade_001": "Exemplo educativo",
      "q4.percurso_individual": "Exemplo educativo",
      "q5.relatorio": "Exemplo educativo",
    });
  });

  test("o registro tem exatamente os 10 ids cobertos acima", () => {
    expect(allAvailabilityEntries().length).toBe(10);
  });

  test("capacidade desconhecida ou vazia é Em liberação, em qualquer ambiente", () => {
    for (const env of ["local", "producao", "unknown", ""]) {
      expect(centralSeal("q9.inexistente", env)).toBe("Em liberação");
      expect(centralSeal("", env)).toBe("Em liberação");
    }
  });
});
