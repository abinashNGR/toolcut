from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
import os
from pathlib import Path
import xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
os.chdir(root.parent)
class Silent(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
http=ThreadingHTTPServer(('127.0.0.1',0),Silent)
Thread(target=http.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{http.server_port}/{root.name}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 t=b.new_page(viewport={'width':1400,'height':1000})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 t.set_default_timeout(30000)
 t.goto(url)
 t.set_default_timeout(30000)
 t.wait_for_function("navigator.serviceWorker.controller!==null")
 def visit(name,folder='tools'):
  t.goto(url+folder+'/'+name+'/')
  t.wait_for_selector('#work')
 def hit(name):t.get_by_role('button',name=name,exact=True).click()
 def result():return t.inner_text('output')
 hit('Browse categories');hit('Ocean theme');hit('Close menu')
 hit('Toggle list view');assert t.evaluate("document.body.classList.contains('list')")
 hit('Tile view');assert not t.evaluate("document.body.classList.contains('list')")
 visit('visual-soql-builder');hit('Add filter');t.fill('#column0','StageName');t.fill('#value0','Closed Won');hit('Build');assert "StageName = 'Closed Won'" in result()
 visit('json-to-apex');t.fill('textarea','{"owner":{"name":"Ada"},"ids":[3]}');hit('Generate');assert 'List<Decimal> ids' in result() and 'String name' in result()
 visit('package-xml-generator');hit('Generate');ET.fromstring(result())
 visit('bulk-id-converter');t.fill('textarea','001A000010khO8J');hit('Generate');assert len(result())==18
 visit('invoice-generator');hit('Preview');assert '5100.00' in result()
 visit('cgpa-calculator');hit('Preview');assert '8.571' in result()
 visit('flashcard-maker');hit('Study');hit('Reveal');assert 'New Delhi' in result()
 visit('scientific-calculator');hit('Calculate');assert result()=='10'
 visit('expense-tracker');t.fill('#entry','Test');hit('Add');t.reload();assert 'Test' in t.inner_text('#entries')
 visit('habit-tracker');t.locator('#tasks input').first.check();t.reload();assert t.locator('#tasks input').first.is_checked()
 visit('chess','games');t.wait_for_function("document.querySelector('output').textContent.includes('White')")
 for i in (52,36):t.locator('.tiles button').nth(i).click()
 assert 'Black' in result()
 for name,action in [('ludo-sprint','Roll'),('carrom-pocket','Strike'),('circuit-3d','Start / Pause'),('daily-arithmetic','Submit'),('color-recall','Start'),('digit-detective','Guess')]:
  visit(name,'games');hit(action)
 for name in ['minesweeper','word-search','word-rescue','lights-out']:
  visit(name,'games');t.locator('#work button').first.click()
 t.goto(url+'salesforce/')
 t.wait_for_selector('main a[href*="visual-soql-builder"]')
 visit('json-formatter')
 hit('Try example');t.press('textarea','Control+Enter');assert 'ToolCut' in result()
 hit('Clear input');assert not t.input_value('textarea')
 hit('Undo');assert 'ToolCut' in t.input_value('textarea')
 visit('tic-tac-toe','games');t.select_option('#rival',index=1);t.locator('.cell').first.click()
 assert t.locator('.cell').nth(4).inner_text()=='O'
 visit('chess','games');t.wait_for_function("document.querySelector('output').textContent.includes('White')")
 t.select_option('#opponent',index=2)
 for i in (52,36):t.locator('.tiles button').nth(i).click()
 assert 'White' in result()
 hit('Undo');assert t.locator('.tiles button').nth(52).inner_text()=='♙'
 t.evaluate("save('note','Original');save('favorites',['chess','obsolete-id'])")
 t.goto(url+'#dashboard')
 t.wait_for_selector('.backup')
 assert t.evaluate("read('favorites',[])")==['chess']
 hit('Create snapshot');t.wait_for_function("document.querySelector('#toast').textContent.includes('saved')")
 t.evaluate("save('note','Changed')")
 t.once('dialog',lambda d:d.accept())
 with t.expect_navigation():hit('Restore snapshot')
 assert t.evaluate("read('note','')")=='Original'
 t.context.set_offline(True)
 assert t.goto(url+'games/obsolete-id/').status==404
 errors.remove(url+'games/obsolete-id/')
 visit('json-formatter');t.fill('textarea','{"a":7}');hit('Format');assert '"a": 7' in result()
 visit('chess','games');t.wait_for_function("document.querySelector('output').textContent.includes('White')")
 visit('snake','games');hit('Start / Pause');hit('Pause game')
 assert t.evaluate("document.querySelector('#work').inert")
 visit('bulk-image-compressor')
 assert t.evaluate("caches.match(new URL('compress-worker.js',document.baseURI)).then(Boolean)")
 t.goto(url+'#studio/JSON')
 t.wait_for_selector('#source6')
 assert t.locator('#preview6 details').count()
 t.goto(url+'#studio/XML');t.wait_for_selector('#preview6 details details')
 t.goto(url+'#studio/Image');t.wait_for_selector('#inputs6 input[type=file]')
 visit('connect-four','games');t.select_option('#rival8',index=2)
 t.locator('.connect button').first.click()
 t.reload();t.wait_for_selector('.connect button[style]')
 assert t.locator('.connect button[style]').count()==2
 t.context.set_offline(False)
 print('Phase 5 interactions and offline checks',errors);assert not errors,errors
