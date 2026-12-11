# VitalOS · Superprompt da jornada empresarial Q4

## Critérios para fechar o ciclo educativo

O contrato sintético `q4-handover-evidence.ts` registra a origem, a versão da prática, a versão do acordo e o denominador. O estado modela separadamente a abertura do acordo, a primeira evidência e a decisão com acompanhamento opcional. Preserve essa distinção ao desenhar a persistência. A futura autorização institucional exige identidade verificada no servidor, escopo da empresa e permissões por papel. A proteção contra repetições no componente vale para a sessão em memória.

- A liderança pode registrar zero execuções. Esse estado deve aparecer como evidência disponível.
- A decisão do RH habilita um segundo ensaio. A interface descreve a ação correspondente, mantendo as contagens fictícias independentes da decisão.
- Compare execução entre ensaios usando o mesmo denominador. Quando a primeira rodada não aferiu um resultado, apresente a segunda como primeira referência desse indicador.
- Verifique ordem, registro único por rodada, reinício e foco. Registre a prova integrada no navegador separadamente dos testes de componente.

## Critérios para a futura integração institucional

| Operação | Evidência esperada na validação |
|---|---|
| Registrar execução coletiva | Empresa e escopo vêm de vínculos verificados. O registro contém rodada, origem, versão do acordo, numerador e denominador. Zero é um valor válido. |
| Revisar o acordo | O registro referencia a evidência revisada e identifica a decisão. Um envio repetido preserva a decisão original. Uma retificação futura precisa de trilha própria. |
| Acompanhar outra rodada | O segundo ensaio referencia a revisão anterior. Compare rodadas apenas para indicadores com unidade, escopo e janela compatíveis. A ausência de medição permanece explícita. |
| Consultar ou exportar | Exercite escopo de empresa e equipe, papel sem concessão e módulo desabilitado. Use dados fictícios e verifique também o conteúdo retornado, inclusive campos derivados. |

Leve para uma única revisão a matriz de papéis, a política de retenção e correção e as regras de acesso à evidência coletiva. Instrumento, cálculo e publicação de resultados VIA-T são decisões próprias da etapa de mensuração.

### Proposta para o primeiro ensaio institucional

Use duas empresas fictícias, com uma segunda equipe na primeira empresa. Prove primeiro a jornada de ação coletiva do Q4. A coleta e a leitura das forças individuais ficam em uma etapa própria. A matriz abaixo descreve o escopo proposto para o ensaio, sujeito à revisão quando a operação institucional for definida.

| Perfil | Fluxo a provar | Caso de recusa ou proteção |
|---|---|---|
| Colaborador | Praticar localmente. Ver a devolutiva coletiva quando liberada para sua equipe. | A tentativa de registrar execução ou revisar o acordo é recusada pelo servidor. A devolutiva omite escolhas individuais. |
| Liderança designada | Registrar a execução nas rodadas da própria equipe. | Acesso direto a uma rodada de outra equipe ou empresa é recusado. A liderança sem designação não escreve. |
| RH da empresa | Revisar a evidência e acompanhar a rodada seguinte. | Uma tentativa de revisar antes do registro ou alterar decisão já registrada é recusada. |
| Demais perfis | Manter a navegação prevista para o perfil. | A concessão de acesso Q4 depende de atribuição documentada. A presença de uma aba de demonstração não concede escrita ou leitura institucional. |

Reaproveite o desenho de sessão e habilitação já exercitado em Q2. O servidor resolve a empresa a partir da identidade verificada e consulta a habilitação da lente antes de carregar ou gravar. O ledger FIB-T preserva sua origem Q2. Antes de reaproveitar armazenamento ou comandos, confirme que aceitam uma origem Q4 legítima e mantêm o isolamento por lente. Referências locais para essa revisão são `src/lib/ivo/fibt-action-loop.server.ts` e `src/lib/identity/module-access.server.ts`.

Para fechar o ensaio, prove a mesma gravação em dois envios concorrentes, uma consulta após novo login, a empresa vizinha sem alterações e o módulo desligado recusando navegação direta e chamadas ao servidor. Combine essa prova com a revisão de teclado e tela estreita. Registre apenas evidências sanitizadas e identifique separadamente o que foi executado no navegador, no servidor e no banco.

### Fronteiras encontradas no checkout Q4

| Dependência da leitura Q4 | Evidência no checkout | Decisão para o primeiro ensaio |
|---|---|---|
| Identidade e equipe | `resolveOrgMembership` verifica identidade, empresa e papel. A busca no schema encontrou `sector_links` para a coleta, sem vínculo de equipe por pessoa consumido pelo resolvedor. | Definir uma fonte de vínculo ativo vinculada à empresa. A primeira leitura recusa ausência ou ambiguidade. Um link de coleta não fornece esse vínculo. |
| Habilitação | A migration `20261115135955_enterprise_module_entitlements.sql` restringe habilitações e histórico de alterações a Q1 e Q2. O schema TypeScript tem o mesmo conjunto. | Definir a habilitação Q4 com padrão desligado e avaliar extensão conjunta das duas constraints e do contrato da aplicação. |
| Evidência liberada | A camada interna Q4 consulta um adaptador e valida lente, versão, escopo, liberação e contagens. A prova atual usa adaptadores fictícios. | Definir a fonte durável da evidência, quem libera, como retificar e por quanto tempo manter o registro. A liberação deve ser verificável na leitura. |

A próxima fatia de implementação fica pronta para ensaio quando as três fontes acima estiverem definidas. No ambiente descartável, valide desligamento e leitura após novo login. Para evitar divergências em caso de mudança simultânea de habilitação ou vínculo, a implementação de persistência deve definir e provar em qual ponto essas regras são aplicadas à consulta.

- `module-access.server.ts` lê habilitações Q1 e Q2. `moduleForInstrument` não resolve VIA-T, e `checkInstrument` delega a proteção de instrumentos não mapeados às respectivas lentes. Antes de expor um comando Q4, torne obrigatória uma habilitação Q4 explícita. Configuração ausente, desconhecida ou indisponível deve impedir leitura e escrita.
- Neste checkout, `authorizeIvoSession` chama `requireOrgAdmin` por padrão. Aproveite o padrão de identidade verificada e empresa resolvida no servidor. A primeira fatia institucional precisa validar também o vínculo de equipe e a designação de quem registra a ação. A troca de persona da demonstração só serve para visualizar o produto.
- Na prova de desligamento, libere uma devolutiva fictícia, mantenha a sessão do colaborador aberta e desligue o módulo. Confirme que a próxima consulta recusa o acesso e que a tela deixa de exibir a versão anterior após revalidar. Repita em uma segunda empresa para confirmar independência.

Execute a menor fatia que conecte a atividade Q4 existente a uma ação de equipe e à revisão pelo RH. O ciclo VitalOS orienta a jornada. As quatro perspectivas do IVO ajudam a explicar quem aprende, quem facilita e quem acompanha. Preserve a independência entre lentes.

## Escolha da fatia

Compare os ramos pelo valor imediato, proteção de dados e viabilidade nesta onda, em escala de 0 a 10.

| Ramo | Valor | Proteção | Viabilidade |
|---|---:|---:|---:|
| Ampliar somente a prática individual | 5 | 10 | 10 |
| Implementar a jornada institucional completa | 10 | 5 | 2 |
| Simular liderança e RH com evidência sintética | 8 | 10 | 9 |
| Aguardar o instrumento oficial | 2 | 10 | 10 |
| Integrar um fornecedor de mensuração | 6 | 5 | 2 |
| Abstrair um ledger comum entre lentes | 5 | 6 | 3 |

Escolha a simulação. Ela permite avaliar a passagem entre papéis cedo. A persistência e as permissões institucionais terão critérios de aceite próprios.

## Execução

1. Verifique o checkout e preserve o trabalho paralelo. Leia apenas a rota, o conteúdo versionado, o componente e o teste diretamente relacionados.
2. Use a prática de curiosidade existente para Educar. Em Transformar, simule a liderança registrando somente a contagem de passagens com tempo reservado. Em Evoluir, mostre essa evidência ao RH e permita uma decisão de revisão. Identifique a simulação e sua origem.
3. Separe execução observada, aprendizagem e efeito. A contagem indica execução do acordo. A eventual melhoria exige um indicador e evidência próprios. Mantenha a escolha individual fora da evidência, sem dados pessoais ou ranking.
4. Mantenha a jornada em memória e restrita à prévia de desenvolvimento. Valide a ordem das etapas, a revisão e o reinício. Faça teste direcionado e confira o diff. Reutilize provas anteriores que continuem válidas.
5. Registre o estado por perfil. Colaborador, liderança e RH cobrem a primeira jornada. Outros perfis exigem finalidade e permissões documentadas. Antes de ativar Mensurar, confirme instrumento, fonte, uso autorizado, cálculo e política de publicação. Antes de persistir a jornada, defina autorização no servidor, isolamento entre empresas, retenção e trilha de revisão. Agregação real exige regras próprias de proteção contra reidentificação. Encaminhe essas decisões juntas e siga nas partes independentes.
