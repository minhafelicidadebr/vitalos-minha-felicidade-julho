---
name: click-path-audit
description: Percorra e valide uma jornada real de interface, do botão à evidência final, inclusive teclado e tela estreita.
---

# click-path-audit · VitalOS

1. Identifique origem, papel, conta sintética, organização, ciclo, pré-condições e efeito esperado. Registre se é fixture, aplicação local ou staging autorizado.
2. Abra a origem, use Tab e Enter, confira foco visível, nome acessível, destino, conteúdo e retorno. Repita em 360 px e desktop. Verifique rolagem lateral e alvo de toque.
3. Para escrita permitida, confirme persistência após recarregar e verificar o registro. Para leitura, confira fonte publicada e ausência de conteúdo protegido. Repita com consulta falha, módulo desligado e permissão revogada, inclusive no destino.
4. Compare Central e METE no mesmo estado. O ensaio em scripts/integ-local/next-operation-browser.py requer build e o servidor de ensaio documentado. Diferencie prova de componentes de autenticação e banco reais. Entregue uma tabela de esperado, observado, prova e lacuna.

Adaptação do ECC sob licença MIT. Consulte references/ECC.md apenas para detalhes do método. Exemplos de comandos de outros ambientes são ilustrativos.
