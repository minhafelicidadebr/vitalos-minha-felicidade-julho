# AFT · passos que dependem de autorização da fundadora — 15/12/2026

**Estado de partida:**
- O PR #91 (`4a64fe6`) traz a curadoria, as RPCs e a migration `20261215120000_aft_curation.sql`.
- A branch `claude/aft-licenca-modulos` acrescenta a licença pelo painel de módulos.
- A capacidade `ACADEMIA_DISTRIBUTION` está desligada no código. Nenhuma organização tem licença AFT.
- Nada foi aplicado em nenhum banco compartilhado.

Cada passo abaixo só começa com um "sim" explícito da fundadora. Eles são independentes: dizer sim a um não autoriza o seguinte.

## Passo 3 · Teste no navegador e num projeto Supabase de teste

- **O que falta provar:**
  - `readAftLicense` pela API REST;
  - o caminho navegador → servidor → banco;
  - as permissões efetivas num Supabase de verdade.

  O ensaio em Postgres descartável (`scripts/aft53/ensaio-pg/run.sh`) já provou as RPCs e o `CHECK`.
- **Onde:** nunca no projeto de produção. Opções:
  - **(a) Recomendada:** um projeto Supabase de teste que a fundadora criar. Precisa do URL e da service key, entregues fora do chat, por `.env` local.
  - **(b)** A pilha local do Supabase pelo Docker. Exige baixar as imagens do Supabase CLI, e o download pede autorização.
- **O que faço:**
  1. aplico as migrations da `main` e a da AFT só nesse projeto;
  2. crio uma organização fictícia;
  3. ligo a capacidade **só nesse ambiente**, por variável de ambiente local, sem commit que ligue em produção;
  4. concedo a licença pelo painel;
  5. percorro o fluxo: aprovação do IFT, publicação pelo RH, feed do colaborador e retirada.
- **Entrego:** relatório com capturas e as consultas de privilégio (`has_table_privilege` e `has_function_privilege`).
- **Pergunta:** autoriza o teste num projeto Supabase de teste? Se sim, qual: (a) ou (b)?

## Passo 4 · Merge do PR #91 (aplica a migration em produção) e habilitação num ambiente autorizado

- **Atenção:** o Lovable aplica as migrations ao sincronizar a `main`. Mesclar o PR #91 **aplica a migration em produção**.
- **O que a migration faz:**
  - é aditiva: tabelas novas em `institutional` e RPCs em `public` só para `service_role`;
  - amplia o `CHECK` de módulos para aceitar 'AFT';
  - não apaga nem reescreve dados.
- **Antes do merge:**
  - passo 3 aprovado;
  - escolher a ordem com o PR #92 (os dois mexem nos painéis do RH e do colaborador; quem entrar depois resolve o conflito);
  - definir janela e responsável.
- **Depois do merge:**
  - a capacidade continua desligada;
  - habilitar num ambiente é um segundo "sim": um commit que liga `ACADEMIA_DISTRIBUTION` só para o ambiente escolhido;
  - depois, a licença por empresa no painel.
- **Reversão:** desligar a capacidade e retirar a licença esconde tudo, sem apagar o histórico. A migration não tem reversão automática. Desfazê-la exige SQL manual, também autorizado.
- **Perguntas:**
  - autoriza mesclar o PR #91 na `main`, sabendo que isso aplica a migration em produção?
  - em que ambiente ligar a capacidade?

## Passo 5 · Manual com capturas

Depende do passo 4. O `GUIA_RH_AFT.pdf` atual usa capturas do laboratório. Ele será refeito com capturas da jornada real no ambiente habilitado, com uma organização fictícia e sem dados reais.

## Passo 6 · Depois (fora deste ciclo)

Vídeo, IA pedagógica e benefícios familiares (`SUPERPROMPT_AFT_FAMILIA_ESCOLAS.md`). Cada um passa por proposta própria antes de código.
