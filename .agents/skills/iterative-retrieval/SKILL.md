---
name: iterative-retrieval
description: Localize evidências de uma funcionalidade da VitalOS com buscas progressivas por símbolo e contrato.
---

# iterative-retrieval · VitalOS

1. Escreva a pergunta em uma frase e identifique o papel, a rota ou o evento. Comece por nomes de arquivos e símbolos com git grep -n ou rg -n.
2. Classifique cada achado em fonte de verdade, consumidor, prova ou contexto secundário. Leia só as linhas decisivas.
3. Refine com o vocabulário encontrado. Para a próxima ação siga NextStepCard e MeteMapCard até operationSignal, nextOperation e operation.dom.test.tsx. Para FIB-T siga checkInstrumentAllowed, checkInstrument e isFibtPilotEnabled.
4. Pare quando houver contrato, consumidor e teste suficientes. Após três rodadas inconclusivas, explicite a lacuna e escolha a próxima busca a partir dela. Entregue caminhos, símbolos e incertezas, sem despejar o repositório.

Adaptação do ECC sob licença MIT. Consulte references/ECC.md apenas para detalhes do método. Exemplos de comandos de outros ambientes são ilustrativos.
