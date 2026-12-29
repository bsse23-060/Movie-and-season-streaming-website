"""Offline functional QA; no film playback, APIs, or private user data."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import os
root=Path(__file__).resolve().parents[1]/'dist'/'catalogue'
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=root))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path=os.getenv('CHROMIUM_PATH'))
        context=browser.new_context(viewport={'width':390,'height':844})
        a=context.new_page(); b=context.new_page(); errors=[];external=[]
        for page in (a,b):
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('request',lambda r:external.append(r.url) if not r.url.startswith(url) else None)
        a.goto(url+'search/?q=science-fiction%21&kind=Series')
        expect(a.locator('.card h3')).to_have_text(['Orbit House'])
        a.get_by_role('button',name='Watchlist: Orbit House').click()
        expect(a.locator('#count')).to_have_text('1')
        b.goto(url)
        expect(b.locator('#count')).to_have_text('1')
        b.get_by_role('button',name='Watchlist: Northbound').click()
        expect(a.locator('#count')).to_have_text('2')
        a.reload()
        expect(a.locator('.card h3')).to_have_text(['Orbit House'])
        a.get_by_role('button',name='Clear filters').click()
        a.get_by_label('Sort titles').select_option('Title A–Z')
        expect(a.locator('.card h3').first).to_have_text('A Trip Down Market Street Before the Fire')
        a.reload()
        expect(a.get_by_label('Sort titles')).to_have_value('Title A–Z')
        expect(a.locator('.card h3').first).to_have_text('A Trip Down Market Street Before the Fire')
        a.get_by_role('searchbox').fill('  lást, mystery!  ')
        expect(a.locator('.card h3')).to_have_text(['The Last Signal'])
        a.get_by_role('button',name='Clear filters').click()
        assert a.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        a.set_viewport_size({'width':320,'height':780})
        assert a.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        a.get_by_label('Collection',exact=True).select_option('Film archive')
        a.get_by_role('searchbox').fill('1906 San Francisco')
        expect(a.locator('.card h3')).to_have_text(['A Trip Down Market Street Before the Fire','The San Francisco Disaster'])
        a.reload()
        expect(a.get_by_label('Collection',exact=True)).to_have_value('Film archive')
        a.get_by_role('button',name='Watchlist: The San Francisco Disaster').click()
        a.locator('#saved').click()
        expect(a.locator('.card h3')).to_have_text(['The San Francisco Disaster'])
        b.get_by_label('Collection',exact=True).select_option('Fictional collection')
        expect(b.locator('.card')).to_have_count(6)
        a.get_by_role('button',name='Clear filters').click()
        expect(a.locator('.card')).to_have_count(9)
        expect(a.locator('#count')).to_have_text('3')
        assert not errors,errors
        assert not external,external
        browser.close()
finally:
    server.shutdown()
print('PASS: actual exported search route, shareable URL, sort and search normalization, cross-tab and mobile watchlist; no external requests')
