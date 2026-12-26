"""Prova d'integració real (Playwright Chromium / WebKit), en un servidor temporal.
No modifica el repositori ni les dades del navegador de l'alumnat.
"""
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from tempfile import TemporaryDirectory
import os, shutil, sys, re, socket
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
engine=sys.argv[1] if len(sys.argv)>1 else 'chromium'
assert engine in ('chromium','webkit','firefox')
with TemporaryDirectory() as tmp:
    project=Path(tmp)/'mecanismes'
    shutil.copytree(root,project,ignore=shutil.ignore_patterns('.git','.github','__pycache__'))
    class Handler(SimpleHTTPRequestHandler):
        reachable=True
        def do_GET(self):
            if not self.reachable:
                # Tanquem la connexió TCP sense HTTP: també talla les peticions del service worker.
                self.close_connection=True
                try:self.connection.shutdown(socket.SHUT_RDWR)
                except OSError:pass
                return
            super().do_GET()
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=tmp))
    Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/mecanismes/'
    count=len(re.search(r'const FILES=\[(.*?)\];',(project/'sw.js').read_text()).group(1).split(','))
    pages=sorted(str(p.relative_to(project)) for p in project.rglob('*.html'))
    try:
        with sync_playwright() as p:
            opts={}
            if engine=='chromium':
                opts['args']=['--no-sandbox']
                if os.environ.get('CHROMIUM_EXECUTABLE'):opts['executable_path']=os.environ['CHROMIUM_EXECUTABLE']
            browser=getattr(p,engine).launch(**opts)
            context=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
            page=context.new_page()
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('dialog',lambda dialog: dialog.accept())
            page.goto(url+'instal-lacio/')
            expect(page.locator('#pwa-estat')).to_have_text('Material disponible sense connexió',timeout=30000)
            expect(page.locator('#pwa-recursos')).to_have_text(f'{count} / {count}')
            expect(page.locator('#pwa-versio')).to_have_text('1.4.0')
            # Amplades representatives de mòbil petit, tauleta, Chromebook i ordinador.
            for width,height in [(320,640),(768,1024),(1366,768),(1440,900)]:
                page.set_viewport_size({'width':width,'height':height})
                for path in pages:
                    page.goto(url+path)
                    assert page.locator('h1').count()==1,(width,path)
                    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+1'),(width,path)
                    assert page.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)'),path
            page.set_viewport_size({'width':390,'height':844})
            page.goto(url)
            page.get_by_role('button',name='Canvia entre tema clar i fosc').click()
            theme=page.locator('html').get_attribute('data-theme')
            page.goto(url+'teoria/engranatges.html')
            assert page.locator('html').get_attribute('data-theme')==theme
            page.locator('summary').first.click()
            assert page.locator('details').first.get_attribute('open') is not None
            # Exercici en línia, que després s'ha de conservar.
            page.goto(url+'exercicis/index.html?tema=engranatges')
            page.locator('#pregunta-panel').wait_for()
            page.locator('#nivell').select_option('1');page.locator('#tipus').select_option('numeric')
            page.locator('#inicia-practica').click();page.locator('#numero-resposta').fill('0');page.locator('#comprova').click()
            expect(page.locator('#feedback-practica')).to_contain_text('Encara no')
            # Tallem el servidor; Chromium també activa offline al context. WebKit
            # headless falla en navegar amb set_offline fins i tot amb còpia local.
            # El servidor inaccessible valida les peticions reals del worker.
            Handler.reachable=False
            if engine!='webkit':context.set_offline(True)
            for path in pages:
                page.goto(url+path)
                assert page.locator('h1').count()==1,path
                assert page.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)'),path
            page.goto(url+'instal-lacio/')
            expect(page.locator('#pwa-estat')).to_have_text('Material disponible sense connexió' if engine=='webkit' else 'Sense connexió · còpia local completa',timeout=15000)
            page.goto(url+'simuladors/engranatges.html')
            page.locator('#pred-rpm').fill('60');page.locator('#pred-dir').select_option('-1')
            page.get_by_role('button',name='Comprova la predicció').click()
            expect(page.locator('#sortida')).to_have_text('60 rpm')
            page.get_by_role('button',name='Engega').click();page.get_by_role('button',name='Pausa').click()
            page.goto(url+'simuladors/corretges.html')
            page.locator('#muntatge').select_option('creuada');page.get_by_role('button',name='Mostra la solució').click()
            expect(page.locator('#sentit')).to_have_text('Contrari')
            page.goto(url+'simuladors/composta.html');page.get_by_role('button',name='Mostra la solució').click()
            expect(page.locator('#sortida')).to_have_text('20 rpm')
            page.goto(url+'exercicis/?tema=tren');expect(page.locator('#tema')).to_have_value('tren')
            page.locator('#pregunta-panel').wait_for();page.locator('#mostra-solucio').click();expect(page.locator('#solucio')).to_be_visible()
            page.goto(url+'reptes/');page.locator('#design-a').fill('15');page.locator('#design-b').fill('60')
            page.get_by_role('button',name='Comprova el disseny').click();expect(page.locator('#missatge-repte')).to_contain_text('Disseny vàlid!')
            page.goto(url+'autoavaluacio/');page.locator('#inicia-prova').click()
            page.locator('#finalitza-prova').click();expect(page.locator('#nota-prova')).to_have_text('0 / 10');expect(page.locator('#estat-resultat')).to_contain_text('Resultat desat')
            page.goto(url+'quadern/');page.locator('#titol-nota').fill('Nota de prova offline');page.locator('#text-nota').fill('Reflexió de prova sense xarxa.')
            page.locator('#desa-nota').click();expect(page.locator('#estat-nota')).to_contain_text('Nota desada')
            page.reload();expect(page.get_by_role('heading',name='Nota de prova offline')).to_be_visible()
            page.goto(url+'historial/');expect(page.locator('#llista-proves')).to_contain_text('0/10 encerts')
            total=page.locator('#total-historial').inner_text();assert int(total)>=13,total
            with page.expect_download() as download:page.locator('#exporta-csv').click()
            assert download.value.suggested_filename=='mecanismes-historial.csv'
            page.goto(url+'teoria/inexistent.html');expect(page.locator('h1')).to_have_text('Pàgina no disponible sense connexió')
            # Actualització: la còpia antiga continua activa fins al consentiment.
            Handler.reachable=True
            if engine!='webkit':context.set_offline(False)
            page.goto(url+'instal-lacio/')
            worker=project/'sw.js';worker.write_text(worker.read_text().replace("VERSION='1.4.0'","VERSION='1.4.1'"))
            home=project/'index.html';home.write_text(home.read_text().replace('Mecanismes<br>en moviment','Mecanismes<br>en moviment (prova actualitzada)'))
            page.locator('#pwa-comprova').click()
            expect(page.locator('#pwa-actualitza')).to_be_visible(timeout=30000)
            assert 'prova actualitzada' not in page.evaluate("fetch('../index.html').then(r=>r.text())")
            page.locator('#pwa-actualitza').click()
            expect(page.locator('#pwa-versio')).to_have_text('1.4.1',timeout=30000)
            page.goto(url);expect(page.locator('h1')).to_contain_text('prova actualitzada')
            page.goto(url+'historial/');expect(page.locator('#total-historial')).to_have_text(total)
            page.goto(url+'quadern/');expect(page.get_by_role('heading',name='Nota de prova offline')).to_be_visible()
            assert page.locator('html').get_attribute('data-theme')==theme
            Handler.reachable=False
            if engine!='webkit':context.set_offline(True)
            page.goto(url+'instal-lacio/');expect(page.locator('#pwa-estat')).to_have_text('Material disponible sense connexió' if engine=='webkit' else 'Sense connexió · còpia local completa',timeout=15000)
            assert not errors,errors
            browser.close()
            print(f'{engine}: {len(pages)} pàgines × 4 mides; offline, activitats, exportació, notes i actualització amb dades preservades: correctes.')
    finally:
        server.shutdown()
