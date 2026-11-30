# Bem-Estar TV · decisões, estado e dependências (30/11/2026)

Branch `feat/bem-estar-tv` (derivada de `feat/empresarial-onda0-claude`). Rota `/bem-estar-tv`; ligação a partir da Academia (pack empresarial).

## Decisão de arquitetura (ToT, 4 caminhos)
| Caminho | Valor pedagógico | Direitos | Privacidade | Explicabilidade | Latência/custo | Veredito |
| --- | --- | --- | --- | --- | --- | --- |
| Catálogo de links | baixo (só descoberta) | seguro | sem dado | alta | mínimo | base de fallback |
| Catálogo com player oficial | médio | exige revisão por episódio | sem dado | alta | player sob demanda | **incluído**, travado por direito |
| Biblioteca com aprendizagem ativa | **alto** (assistir → praticar → revisar) | texto próprio da VitalOS | progresso só no navegador | alta (ficha com fonte e limite) | sem modelo | **escolhido** |
| RAG de transcrições autorizadas | alto, mas depende de direito | **hoje não há** transcrição autorizada | consulta higienizada | média | custo de índice | **só sobre as fichas da VitalOS** (extrativa, sem geração); cresce por lote autorizado |

## O que foi entregue
- **Motor puro** (`src/engine/bemestar-tv`): elegibilidade por superfície e direito (capa, player, transcrição, IA; revogado, vencido ou em revisão retira o ativo); URLs oficiais só de identificador validado; catálogo com busca sem acento e filtros (lente, dimensão, perfil, duração, legenda); recomendação determinística com motivos (elegibilidade → sinal utilizável → pertinência → explicação; preferência só desempata); recuperação extrativa filtrando por direito, versão e organização, com resposta "As fontes disponíveis não sustentam essa conclusão".
- **Dados** (`src/domain/bem-estar-tv`): inventário dos 45 registros do PDF e primeiro lote de 6 episódios (TED-039, 043, 005, 001, 002, 042), piloto **Q2 · Escuta e devolutiva** com prática de colaborador e de liderança (e RH e SST onde cabe). Pesquisa só das duas fontes já verificadas na Academia (Edmondson 1999, Mowbray et al. 2022), com limites; para os demais a ficha diz que não há estudo registrado.
- **Interface** (`src/app/bem-estar-tv`): hero fotográfico (imagem da Academia), recomendações por papel com "Por que recebi esta recomendação?" (janela nativa com X, Escape e retorno de foco), biblioteca com busca e filtros na URL, página do episódio com player sob demanda e abas Síntese · Prática · Quiz · Cartões · Matriz · Perguntar, agendador SM-2 da Academia.

## Estado honesto
- **Nada está publicado.** Os 6 episódios estão `em revisão editorial`; sem responsável nem data de revisão. Em produção a biblioteca aparece como "em revisão editorial"; a **prévia editorial** (build de desenvolvimento ou `?editorial=1`) mostra os episódios com selo "Em revisão".
- Capa: sem direito revisado → card tipográfico. Player: o embed oficial carregou no teste local; o selo de legenda **não** foi dado (legenda e duração não verificadas). Transcrição: só link para o TED.
- Identificadores dos 6 episódios: páginas e embeds do TED responderam 200 em 30/11. Os 39 restantes não foram testados.
- Conteúdo das fichas: o resumo "O que a palestra apresenta" é editorial e está marcado como **a conferir contra a palestra**; exercícios são adaptação didática original.
- A leitura institucional (sinal agregado) **não está conectada**; a prévia usa três estados sintéticos (sem leitura, autorizada, protegida) para validar as regras.
- Assistir ou praticar nunca altera índice (IVO) nem XP; progresso fica em \`localStorage\`.

## Dependências (decisão humana, licença ou integração)
1. Revisão editorial e responsável por episódio; data de revisão.
2. Autorização do TED/uso do canal para capa oficial, e política de embed; teste de legenda por episódio.
3. Autorização para transcrição (incorporar, buscar, traduzir, indexar) antes de qualquer RAG sobre ela.
4. Conexão de leitura agregada autorizada (contrato existente de agregação e supressão) à recomendação.
5. Persistência institucional do progresso (hoje só no navegador) e proposta ao fluxo Agir.
6. Conferência de versão/manifesto antes de associar episódio a item de FIB-T, COPSOQ, PERMA ou VIA.
7. Fila: 39 episódios sem ficha.

## Avaliação da recuperação (Onda 4, testes automatizados)
Pergunta respondível (trecho rotulado com fonte) · sem suporte (resposta curta padrão e sugestão da ficha mais próxima) · fonte revogada (some, mesmo com índice antigo) · troca de versão (índice antigo invalidado) · isolamento por organização · referência inexistente ou sem autoria (descartada) · consulta higienizada (e-mail, CPF, telefone).
