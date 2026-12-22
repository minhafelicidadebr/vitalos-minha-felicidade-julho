# Matriz de homologação independente · VitalOS Empresa

**Referência de código** — 7fd73d6564addc345df3c6142ae4a14337daa9df sobre 6de9d0d050ed3115218a0f8679acfb3da9c7de45. A matriz define critérios para a candidata que o integrador indicar. Todos os casos de homologação estão pendentes até execução no SHA e ambiente de destino. Testes locais e simulações não homologam uma empresa.

[Inventário dos PRs](PRs-VitalOS.csv) · [Checklist histórico do PR 98](Homologacao98.md) · [Ensaio do Passaporte](Ensaio-Passaporte.md) · [45 títulos](Temporadas-TV.csv) · [Confronto de referências](Mapa-TED.csv)

O inventário registra 23 PRs abertos e suas pontas na consulta. Cada coluna de ancestralidade indica se o commit consta no histórico. Conferir também o diff final, pois pode haver retiradas ou reaplicações. A ausência da TV no checklist do #98 refere-se apenas àquela base. A TV voltou em 885dddc. Os nove endereços divergentes no mapa exigem conferência editorial.

## Condições e registro

Usar dados sintéticos em duas empresas A e B e usuários separados. Registrar por caso o SHA, ambiente, perfil efetivo, configuração de licença, passos, esperado, observado, evidência sem segredo, executor e data. Marcar aprovado, falhou, bloqueado ou fora do escopo justificado. P0 bloqueia liberação da capacidade afetada. P1 exige correção ou aceite explícito da limitação. As linhas institucionais exigem evidência do servidor, inclusive ao abrir link direto.

| ID | Prioridade | Papel e reprodução | Critério de aceite |
|---|---|---|---|
| E01 | P0 | RH aceita convite de A, repete e tenta acessar B | Vínculo único, sem acesso cruzado ou elevação de papel |
| E02 | P0 | Administrador revoga convite, testa o link antigo e o reenvio | Revogado não entra. Sem suporte no banco, operação indisponível e sem falso sucesso |
| E03 | P0 | RH prepara Q1 e repete a mesma solicitação após interrupção | Sem duplicar onda ou convites. Verificar atomicidade antes de oferecer retomada |
| E04 | P0 | SST designado revisa Q1 e perde designação com página aberta | Remover tarefa e recusar nova operação no destino e servidor |
| E05 | P0 | RH compara Central e dashboard antes e depois da publicação elegível Q2 | Mesma ação, motivo e destino para a mesma sessão. Sem análise antecipada |
| E06 | P0 | Repetir com plano sem FIB-T, módulo desligado, falha de consulta, vazio e leitura protegida | Motivos distintos, nenhuma ação indevida, nenhuma exposição de dados protegidos |
| E07 | P0 | Direção, RH e líder consultam IVO com n inferior a 5, cobertura parcial e depois elegível | Sem classificação de valor neutro ou recorte protegido. Valor e escopo coerentes quando autorizados |
| E08 | P0 | Líder registra medida, interrompe, retoma e reavalia. Colaborador abre devolutiva | Responsável, prazo e estado verificáveis. Só devolutiva autorizada ou prática geral |
| E09 | P0 | AFT em A licenciada e B sem licença. Autoria, revisão distinta, distribuição, retirada e suspensão | Respeitar janela e papel. Bloquear link direto após retirada, suspensão ou perda de licença. IA não aprova |
| E10 | P0 | Alternar demonstração, perfil e conta institucional. Consultar orientação da FlorêncIA | Sem sinais fictícios na conta, sem alterar permissões, sem inferir saúde individual |
| E11 | P1 | Rodapé, Explorar demonstração, Academia, TV e retorno. Testar 360 e 1366 px com teclado | Foco visível, navegação funcional, sem corte horizontal ou abertura automática do TED |
| E12 | P1 | Para cada título conferir capa, player, recarga e prática sem vídeo | Título e laboratório correspondem. Registrar disponibilidade externa separadamente |
| E13 | P1 | Marcar cinco reflexões na mesma coleção, testar som, roleta e declaração. Desfazer no feed e trocar perfil | Revogar selo na interface, sem duplicação. Zerar nova visita. Sem XP por reprodução |
| E14 | P0 | Revisar Q3–Q5, selo, guias e oferta contra capacidades habilitadas | Sem prometer certificação ou coleta indisponível. Separar demonstração, homologação e produção |

## Histórico de migrations

15ba65a retirou da candidata de demonstração os arquivos 20261128120000_member_invite_revoke_reissue.sql e 20261209120000_wave_creation_atomic_idempotent.sql e atualizou o manifesto. 6cb0345 e 8a60f40 retiraram as operações dependentes da demonstração. A decisão não autoriza exclusão institucional, restauração automática ou aplicação remota. Conferir o banco autorizado e o contrato de cada operação antes de E02 e E03. A situação remota não foi verificada.

## Revisão do integrador

Registrar versão do plano e parecer APROVA, APROVA COM CORREÇÕES ou DEVOLVE. Para cada achado incluir gravidade, arquivo e linha do SHA auditado, reprodução, resultado observado e critério violado. O integrador mantém a autoria das correções.
