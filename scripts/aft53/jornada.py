from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':1050,'height':860})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(4000)
 root='http://127.0.0.1:5363'
 def go(path):return p.goto(root+'/'+path).status
 def click(label):p.get_by_text(label,exact=True).first.click()
 def shot(i):p.locator('.sheet').first.screenshot(path='/tmp/aft53-'+str(i)+'.png')
 go('rh');shot(1)
 click('Selecionar edição');shot(2);click('Publicar Radar')
 go('alfa');shot(3);click('Começar')
 assert '9 minutos' in p.inner_text('body')
 p.locator('[data-minutes="5"]').press('Enter')
 assert '4 minutos' in p.inner_text('body')
 p.locator('#urgent').press('Space')
 assert '5 → 4' in p.inner_text('body')
 p.locator('#radar').screenshot(path='/tmp/aft53-4.png')
 p.locator("#rede-opcoes button").first.press("Enter")
 assert not p.is_visible("#rede-praticas")
 p.locator("#rede-opcoes button").last.press("Enter")
 for label in ["Girar roleta","Em casa","Por conta própria","Na comunidade","Agora não"]:
  p.get_by_text(label,exact=True).press("Enter")
  assert p.inner_text("#rede-atividade")
 q=b.new_page()
 q.goto(root+'/rh');q.get_by_text('Retirar destaque').click()
 p.wait_for_url(root+'/alfa')
 assert go('alfa/aula')==404 and go('alfa/biblioteca')==200
 for role in ['beta','fora']:
  for path in ['video','aula','biblioteca','legenda']:assert go(role+'/'+path)==404
 go('autor');click('Inserir vídeo de exemplo')
 p.wait_for_selector('video')
 p.wait_for_function("document.querySelector('video').readyState>=2")
 shot(5);click('Criar v2 só com o trecho de 08 s')
 go('revisor');click('Aprovar v2 textual')
 go('rh');click('Publicar Turno');shot(6)
 p.set_viewport_size({'width':320,'height':800})
 go('alfa/aula')
 assert not p.locator('#rede').count()
 assert p.evaluate('document.documentElement.scrollWidth')<=320
 p.locator('summary').press('Enter');p.locator('button').last.press('Enter')
 assert 'confirmar' in p.inner_text('output')
 q.goto(root+'/ift');q.get_by_text('Suspender todo o ensaio').click()
 p.wait_for_url(root+'/alfa')
 assert go('autor/video')==404
 assert not errors,errors
 print('Jornada OK')
