# AFT · Onda 53 · Ensaio isolado

Na raiz, execute `bun scripts/aft53/server.ts` e abra http://127.0.0.1:5363/rh no mesmo computador. Use o [guia do RH](../../docs/ai/florencia/aft/GUIA_RH_AFT.pdf). O estado é compartilhado entre abas e descartado ao encerrar o processo. Reinicie para repetir. Não exponha o servidor na rede.

A barra troca personagens fictícios livremente. Os caminhos identificam os papéis de teste. Não há autenticação, banco, vínculo real ou dados pessoais. O servidor decide a projeção de cada personagem. Qualquer operador do laboratório consegue assumir qualquer papel. Isto não comprova isolamento de clientes reais.

## Repetir a validação

Em scripts/aft53, rode os comandos abaixo. A jornada exige servidor recém-iniciado em outro terminal, Python com Playwright e Chromium em /usr/bin/chromium.

```bash
bun test policy.test.ts
../../node_modules/.bin/tsc --noEmit --strict --skipLibCheck --module esnext --moduleResolution bundler --types bun --target es2022 *.ts
python jornada.py
python guia.py
```

O teste de navegador termina com suspensão global. A última etapa usa seis capturas em /tmp e atualiza o PDF. Confira visualmente cada nova edição antes de distribuir.

## Escopo das provas

- DIST-01/02/04 e DIST-09 cobrem seleção, janela inclusiva no início e exclusiva no fim, retirada independente da biblioteca e bloqueio da ingestão. Agenda acelerada em segundos.
- DIST-03/05 parciais. Perfis Beta e outra equipe não recebem aula, biblioteca ou mídia nas rotas testadas. A suspensão global interrompe aula aberta na próxima consulta. O ensaio não registra conclusão: "Desafio concluído" vale só para a tela. Busca, tutoria, suspensão por edição, sessões reais e armazenamento privado ainda precisam de integração.
- MID-01 usa vídeo sintético sem áudio, legenda simulando fala e slide conflitante. O adaptador reproduz apenas o caso conhecido. Sem upload arbitrário, transcrição real ou geração externa. A edição textual separada requer outro papel.
- LAB-01/02/03 e EXP-01 usam os componentes do caderno adaptados ao ensaio. O roteiro exercita o Radar e a aula textual por teclado, inclusive com 320 px. Acessibilidade integral requer avaliação adicional.

Próxima etapa de produto · integrar permissões reais, revisões persistentes, distribuição e revogação por edição antes de conectar painéis. Manter a tarefa METE e o IVO independentes. Atualizar o guia com capturas do produto homologado.
