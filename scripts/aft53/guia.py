"""Gerar após jornada.py com as capturas sintéticas da sessão."""
from pathlib import Path
from base64 import b64encode
from playwright.sync_api import sync_playwright

steps = [
("Escolher","Qual decisão a equipe precisa praticar?",
"Abra RH e localize Radar de atenção. Leia o objetivo antes de escolher a edição. Use Selecionar edição para preparar o destaque.",
"Compare as origens","O catálogo AFT traz revisão institucional simulada. O acervo privado recebe o exemplo de Alfa e exige revisão própria.",
"Selecionar já envia a aula?","Ainda falta a autorização de distribuição do RH."),
("Programar","Quem vai receber a recomendação?",
"Confira Alfa · Atendimento, o motivo e a edição. Use Publicar Radar para começar agora ou Agendar em 15 s para observar a espera.",
"Observe a janela","O destaque dura 60 segundos a partir do início. O relógio do servidor controla a janela. O tempo foi encurtado para treinamento.",
"E se já houver um destaque?","A nova programação substitui a anterior imediatamente, inclusive durante os 15 segundos de espera."),
("Conferir","Experimente a visão de quem aprende",
"Abra Alfa · Atendimento durante a vigência e use Começar. Verifique se o motivo faz sentido para sua equipe.",
"Faça a contraprova","Abra Alfa · Outra equipe e depois Beta. Ambos devem ficar sem destaque. Volte a Alfa · Atendimento para continuar.",
"Não apareceu?","Confira agendamento e prazo no RH. Se expirou, publique de novo. A ausência de destaque não informa se alguém participou."),
("Investigar","Menos aberturas ou menor espera?",
"Antes de mudar o intervalo, antecipe o resultado. Compare 10 e 5 minutos. Acrescente a urgência e reveja a linha do tempo.",
"Experimente no trabalho","Role até o Plano Se–Então. Marque cobertura e retire o responsável. Quem poderia reorganizar o plantão?",
"Qual opção respeita a espera de 5 min?","Lotes de 5 min geram três aberturas e espera máxima de quatro. São dados fictícios. O exercício não mede produtividade."),
("Revisar","Quando o vídeo se contradiz",
"Em Autor, use Inserir vídeo de exemplo. Compare a legenda com o slide aos 21 segundos. No cartão, use Ver trecho de apoio.",
"Resolva sem inventar","O prazo está em conflito. Escolha Criar v2 só com o trecho de 08 s. Em Revisor, confira o texto e use Aprovar v2 textual.",
"Por que excluir a data?","O slide diz sexta e a legenda diz quinta. Só a instrução de passagem de turno tem apoio suficiente. O exemplo usa extração simulada."),
("Retirar","Feche o ciclo de conhecimento",
"Em RH, use Publicar Turno e confira a edição textual em Alfa · Atendimento. Em outra aba, volte ao RH e use Retirar destaque.",
"Observe a aula aberta","A aula volta ao feed na próxima verificação. A Biblioteca AFT conserva o Radar por licença independente.",
"E se a fonte perdeu a validade?","Em Origem, Suspender todo o ensaio interrompe também a biblioteca. É um controle global de laboratório. Reinicie o servidor para repetir.")
]
css="""@page{size:1120px 840px;margin:0}*{box-sizing:border-box}body{margin:0;color:#103f36;font:20px/1.4 Arial}
section{height:840px;break-after:page;background:#f8f8ef;padding:44px 54px;display:flex;flex-direction:column;gap:21px}
section:last-child{break-after:auto}header,footer,nav{display:flex;justify-content:space-between;align-items:center;font-weight:bold}
header,footer{font-size:15px;letter-spacing:1px}footer{margin-top:auto;border-top:1px solid #abc9bc;padding-top:16px}
h1,h2,h3,p{margin:0}h1,h2,h3{font-family:Georgia,serif;font-weight:normal;line-height:1.1}h1{font-size:75px}h2{font-size:43px}h3{font-size:27px;margin-bottom:10px}
nav{gap:7px}span{background:#dcece0;padding:12px 5px;flex:1;text-align:center;border-radius:10px;font-size:16px}
.on{background:#0b5347;color:white}main{display:grid;grid-template-columns:635px 1fr;gap:28px;align-items:center;flex:1}
img{width:100%;border:1px solid #adc6b5;border-radius:14px}article{font-size:19px}aside{background:#ffeabe;border-radius:15px;padding:20px;margin-top:20px}
.cover{background:#073d36;color:white}.cover nav span{color:#103f36}.cover h1{margin:50px 0 15px}.cover main{grid-template-columns:repeat(3,1fr);align-items:stretch}.cover article{border-top:2px solid #9bd7af;padding-top:20px}.cover h3,.cover b{color:#ffda87}"""
def head(i):
 return f'<header>VitalOS　 /　 ACADEMIA FELICIDADE PARA TODOS <b>GUIA DO RH　 ·　 {i:02} / 07</b></header>'
foot='<footer>IFT　 ·　 ENSAIO LOCAL COM PERFIS FICTÍCIOS <b>ONDA 53　 /　 DEZ 2026</b></footer></section>'
html=f'<html lang="pt-BR"><title>Guia do RH · Academia Felicidade para Todos</title><style>{css}</style><section class="cover">'+head(1)+"""
<h1>Da escolha da aula<br>à decisão no trabalho</h1>
<p>Guia de prática para quem seleciona, revisa e distribui conhecimento.</p>
<nav><span>01　Fonte</span>→<span>02　Revisão</span>→<span>03　Feed</span>→<span>04　Aplicação</span>→<span>05　Retirada</span></nav>
<main><article><h3>Prepare</h3>Abra o laboratório local em 127.0.0.1:5363. A barra superior alterna os papéis do exercício.</article>
<article><h3>Experimente</h3>Escolha um artigo da AFT. Depois, acompanhe a revisão de um vídeo privado fictício até a publicação textual.</article>
<article><h3>Verifique</h3>Antes de ler a resposta no quadro amarelo, explique sua decisão. Repita em outro cenário de trabalho.</article></main>
<p>Use apenas os exemplos fornecidos. Nenhuma empresa real recebe estas publicações.</p>"""+foot
for i,(_,title,intro,task,copy,question,answer) in enumerate(steps,1):
 img=b64encode(Path(f'/tmp/aft53-{i}.png').read_bytes()).decode()
 nav=''.join(f'<span class="{"on" if j==i else ""}">{j}　{x[0]}</span>' for j,x in enumerate(steps,1))
 html+=f'<section>{head(i+1)}<nav>{nav}</nav><h2>{title}</h2><p>{intro}</p><main><img alt="Tela do exercício {i}" src="data:image/png;base64,{img}"><article><h3>{task}</h3>{copy}<aside><b>{question}</b><p>{answer}</p></aside></article></main>{foot}'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':1120,'height':840})
 p.set_content(html+'</html>')
 assert p.evaluate('Array.from(document.images).every(i=>i.naturalWidth>0)')
 print(p.evaluate('Array.from(document.querySelectorAll("section")).map(x=>x.scrollHeight)'))
 p.pdf(path='../../docs/ai/florencia/aft/GUIA_RH_AFT.pdf',print_background=True,prefer_css_page_size=True,tagged=True,outline=True)
