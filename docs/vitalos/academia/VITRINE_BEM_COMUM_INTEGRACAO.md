# Vitrine do Bem Comum

Base local da rodada: `codex/academia-hero-ux`, HEAD `69935f0`. O diff da interface e os ativos estão no checkout.

## Experiência disponível

O componente `VitrineEditorial` recebe `openCare: ReactNode` para encaixar a orientação institucional da Porta Aberta antes do catálogo. A rota `/vitrine` fornece o conteúdo do pack e conserva as ofertas do ciclo, a Ciranda e a Oferta Espelhada. A prévia isolada usa `academia-q2-local.html?view=vitrine` com a configuração Vite da Academia.

O catálogo sintético tem quatro destinos e admite busca e filtro. As condições detalham público, período, financiamento e entrega. A sessão de gestão demonstra formulário, seleção ou envio local de imagem e revisão com o mesmo card do catálogo. O rascunho dura até sair da página. O arquivo fica na memória da página. O prompt de imagem é copiável.

A Academia e a Vitrine usam a mesma campanha sintética de 76 de 100 participações. A comunicação distingue meta, confirmação da oferta e entrega. FT reconhece participação e aprendizagem. Sementes permanecem no fluxo de contribuição voluntária. O catálogo funciona sem preço em FT e sem relação com respostas da mensuração.

## Evidência científica

[Weinstein e Ryan, 2010](https://pubmed.ncbi.nlm.nih.gov/20085397/) estudaram motivação para ajudar em quatro estudos, incluindo diários e experimentos. A ficha em **Entenda a ciência** relaciona o resultado ao desenho de convites voluntários. A experiência da Vitrine e a eficácia do curso ficam fora da evidência desse estudo. A hipótese de piloto é que participantes conseguem reconhecer uma opção voluntária e identificar quem assume o compromisso de entrega.

O fechamento por Escape e a devolução de foco seguem o [padrão de diálogo modal do W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). A revisão da oferta usa o princípio de conferência antes da confirmação descrito pelo [GOV.UK Design System](https://design-system.service.gov.uk/patterns/check-answers/).

## Encaixe institucional

Para ligar dados reais, a composição empresarial fornece catálogo e campanha do vínculo efetivo. O servidor decide quem pode ler, editar e publicar. O contrato deve representar público, capacidade, quem financia, quem entrega, prazo, estado e a prova de entrega. O progresso da campanha deve vir de eventos autorizados e agregados. No piloto, participação, oferta confirmada e entrega comprovada são medidas distintas.

O rascunho visual não é um comando de publicação. Antes de usá-lo na operação institucional, acrescentar armazenamento de mídia autorizado, verificação de escopo organizacional e aprovação de publicação. Nos pontos de composição de Mensurar e Evoluir, incluir respectivamente a comunicação do compromisso e a evidência de entrega quando existirem. O CTA educacional já está ligado à campanha.

## Verificação local

- Motor de ofertas: 19 testes aprovados.
- Prévia isolada: confirmação do exercício científico, Escape com retorno de foco, filtro para um destino, rascunho depois da revisão e carregamento do hero. Três larguras efetivas observadas ficaram sem excesso horizontal: 406, 1004 e 1900 CSS px.
- Typecheck global: interrompido por `exact` nas opções de `getByRole` em `Q2LearningCase.test.tsx:559`, arquivo já modificado antes da rodada. O carregamento da rota institucional ficou na verificação de acesso durante a conferência. Leitor de tela e crédito institucional não foram exercitados.
