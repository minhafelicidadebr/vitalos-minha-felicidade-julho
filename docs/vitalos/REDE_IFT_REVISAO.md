# Rede de Especialistas · roteiro de revisão

Base conferida em `minhafelicidadebr/vitalos-minha-felicidade-julho`, branch `codex/handoff-2026-12-11/workspace-360`, commit `1b135f6`. O mapa e a passagem estão disponíveis. Os PDFs de trabalho de `output/`, perfis e configurações do notebook ficaram fora da revisão. As outras bases de Q1–Q5 e Game continuam separadas.

## Escolha de navegação

| Entrada | Facilita | Limite |
| --- | --- | --- |
| Objetivo | Quem conhece o problema escolhe uma ou mais frentes | Ainda precisa combinar quem executa |
| Modalidade | Explicita a divisão entre IFT e equipe própria | Precisa de exemplos para delimitar a proposta |
| Catálogo | Ajuda quem já sabe a especialidade desejada | Exige curadoria e controle de acesso e pode ocultar a opção do IFT |

A modalidade vem primeiro. Depois o cliente escolhe objetivos por frente, consulta exemplos e pode indicar complementos. A gestão valida a cobertura antes de formalizar. Na página inicial a única ação da Rede é a candidatura.

## Ensaio em desenvolvimento

Use o ambiente de teste indicado em `.github/workflows/gate.yml`, Bun 1.3.14 e `bun run dev`. A entrada interna usa o AuthGate existente e requer sessão de demonstração ou institucional válida. O seletor de papel simula a operação na mesma aba. Os estados ficam em memória e são descartados ao recarregar. Não insira dados reais.

1. Em `/#rede-vitalos`, abra **Quero ser parceiro**. Compare PF e PJ e registre exemplos fictícios. O registro fica na janela. O formulário anterior e a fila institucional não recebem esses dados.
2. Em `/painel`, abra `/rede`. Como cliente, escolha co-atuação, Mensurar e coexecução. Confira o exemplo Q1 e as responsabilidades. Monte a minuta, escolha o escopo que autoriza compartilhar e solicite apoio.
3. Com equipe própria, marque Transformar e consulte a explicação de Redesenho de fluxos. Envie o pedido. Alterne para Gestão IFT e registre indisponibilidade. Confira o histórico ao voltar para Cliente.
4. Como Gestão IFT, peça reforço com motivo, capacidade, responsável e janela de cobertura. O pedido interno aparece só para a gestão.
5. Como Parceiro, envie uma oferta PJ com credencial obrigatória. Em Gestão IFT, associe a pessoa, confirme a credencial, aprove, publique e suspenda. Verifique a retirada da galeria. O ensaio aceita uma nova oferta por visita, além dos exemplos de catálogo.

## Limites e decisões

- O filtro usa frente solicitada e vocabulário do Playbook 2.0. As relações com PERMA-V, FIB, VIA e ODS são editoriais e precisam de revisão metodológica. O passaporte educativo de RH usa a fonte MGT-005 e o registro de alegações aprovadas. Sem evidência elegível, siga as perguntas de escopo. A adequação ao pedido não comprova eficácia nem define responsabilidade técnica.
- Não há RAG generativa ou leitura de resultados. Uma futura integração depende de o servidor validar finalidade, autorização, papel e recorte publicável. Excluir dados individuais e brutos.
- Acesso por papel, isolamento por organização, trilha de auditoria, idempotência durável, verificação documental e compartilhamento externo exigem implementação institucional antes da operação. Nenhum fluxo novo persiste no servidor.
- A minuta propõe a VitalOS como responsável pela cobrança ao parceiro. Validar contraparte, base, percentuais por categoria, estorno e regras profissionais. Encaminhamento remunerado em psicologia fica excluído. Não existe cobrança ativa.
