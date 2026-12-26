"""Prova d'integració local opcional: requereix playwright i Chromium."""
from pathlib import Path
from threading import Thread
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
# Serveix com un projecte GitHub Pages, amb el prefix /mecanismes/.
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root.parent)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/{root.name}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':390,'height':844})
        page=context.new_page()
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(url)
        page.get_by_text('Material disponible sense connexió',exact=True).wait_for(timeout=15000)
        page.get_by_role('button',name='Canvia entre tema clar i fosc').click()
        theme=page.locator('html').get_attribute('data-theme')
        page.get_by_role('link',name='Comença la teoria').click()
        assert page.locator('html').get_attribute('data-theme')==theme
        for path in ['index.html','teoria/introduccio.html','teoria/magnituds.html','teoria/engranatges.html','teoria/corretges.html','teoria/compostes.html','formulari.html']:
            page.goto(url+path)
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),path
            assert page.locator('h1').count()==1
            assert page.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)'),path
        page.goto(url+'teoria/engranatges.html')
        page.locator('summary').first.click()
        assert page.locator('details').first.get_attribute('open') is not None
        context.set_offline(True)
        for path in ['index.html','teoria/introduccio.html','teoria/magnituds.html','teoria/engranatges.html','teoria/corretges.html','teoria/compostes.html','formulari.html']:
            page.goto(url+path)
            assert page.locator('h1').count()==1
            assert page.evaluate('Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0)'),path
        assert not errors,errors
        context.set_offline(False)
        page.goto(url)
        page.set_viewport_size({'width':1240,'height':900})
        page.screenshot(path='/tmp/mecanismes-desktop.png',full_page=True)
        page.set_viewport_size({'width':390,'height':844})
        page.goto(url+'teoria/corretges.html')
        page.screenshot(path='/tmp/mecanismes-mobile.png',full_page=True)
        browser.close()
        print('Navegació, tema persistent, respostes desplegables, 7 pàgines mòbils, imatges i 7 pàgines offline: correctes.')
finally:
    server.shutdown()
