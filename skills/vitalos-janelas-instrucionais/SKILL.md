---
name: vitalos-janelas-instrucionais
description: Projetar e revisar janelas, ajuda, evidência e etapas de decisão do VitalOS com o padrão visual do Criativamente. Usar ao criar ou adaptar diálogos do ecossistema e conferir teclado, leitura e tela estreita.
---

# Janelas instrucionais do VitalOS

Comece pela tarefa que levou a pessoa a abrir a janela. Dê ao CTA um verbo ou uma pergunta clara e faça o título da janela responder ao assunto. Use um ícone com sentido, acompanhado de texto. O padrão visual é um filete dourado da marca sobre o cabeçalho, sombra discreta, bordas arredondadas, superfícies do tema e fundo escurecido.

## Use o padrão em cada tipo de tarefa

- **Ajuda.** Apresente motivo, exemplo útil e próximo passo. Para ensinar uma sequência, indique a ordem e descreva o que a pessoa faz em cada passo.
- **Evidência.** Mostre o sinal observado, os autores e o achado do estudo, o limite da interpretação e o CTA para a fonte. Dê ao limite a mesma legibilidade do achado.
- **Revisão ou edição.** Mostre o estado, os campos que mudam e a ação disponível. Preserve o rascunho na transição que o fluxo permite.
- **Confirmação de impacto.** Conserve o mecanismo de alerta e a revisão da ação já existentes. Use o filete e o espaçamento da marca, com a cor de estado adequada e o foco inicial na ação segura. A confirmação da tarefa determina o fechamento.

## Reuse o componente de referência

Em janelas de ajuda e evidência, procure `src/components/ui/InstructionalDialog.tsx` no checkout do VitalOS. Passe `label`, `title`, `icon` quando agregar contexto, e o corpo. Use `LearningPanel` para blocos que respondem a perguntas diferentes. Componentes com fluxo controlado ou alerta podem adaptar a composição visual preservando a semântica e as permissões do fluxo.

Mantenha X com alvo de pelo menos 44 px e rótulo acessível, cabeçalho visível durante a rolagem, Escape, foco inicial no diálogo e retorno ao gatilho. Ao abrir por outro mecanismo, devolva o foco ao elemento da tarefa. Use uma região de rolagem, espaço para conteúdo ampliado e contraste legível nos temas ativos. Teste no celular, com zoom, teclado e movimento reduzido. Inclua fonte e limites no mesmo percurso de leitura.

Registre quais janelas foram atualizadas e verifique gatilho, conteúdo, fechamento e retorno na rota normal. Preserve a versão da interface usada no produto. [Padrão W3C de diálogo modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
