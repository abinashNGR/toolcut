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
 from PIL import Image, ImageChops
 import io
 for engine in os.getenv('ENGINES','chromium').split(','):
  print(engine,flush=True)
  b=getattr(p,engine).launch(executable_path=os.getenv('CHROMIUM') if engine=='chromium' else None)
  t=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='block')
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.set_default_timeout(12000)
  t.goto(url)
  assert t.locator('.launch a').count()==4
  def snapshot():
   return Image.open(io.BytesIO(t.screenshot(animations='disabled'))).convert('RGB')
  first=snapshot()
  t.fill('#search','json formater');t.press('#search','Enter')
  t.wait_for_url('**/tools/json-formatter/')
  t.fill('textarea','{"a":1}');t.get_by_role('button',name='Format',exact=True).click()
  assert '"a": 1' in t.inner_text('output')
  t.get_by_text('Pin to home',exact=True).click()
  t.goto(url)
  assert t.get_by_text('Pinned by you',exact=True).count()
  t.evaluate("save('pins',[])");t.reload()
  diff=ImageChops.difference(first,snapshot())
  assert sum(diff.convert('L').point(lambda x:255 if x>35 else 0).histogram()[255:])<first.width*first.height*.02
  t.goto(url+'#dashboard');t.wait_for_selector('#records')
  t.uncheck('#historyOn');t.select_option('#hotkey','J')
  t.goto(url+'tools/kanban-board/');t.fill('#task','Release');t.get_by_text('Add',exact=True).click()
  t.get_by_text('Next',exact=True).click();t.reload()
  assert 'Release' in t.locator('.lanes section').nth(1).inner_text()
  assert t.evaluate("read('recent',[])")==[]
  t.keyboard.press('Control+j');t.wait_for_function("document.activeElement.id==='search'")
  t.goto(url+'games/parking-shuffle/')
  for level in range(3):
   t.select_option('#level',index=level)
   for i in (5,10,15,16,17,18,23,24):t.locator('#stage button').nth(i).click()
   assert 'Parked' in t.inner_text('output')
   t.get_by_text('Restart',exact=True).click()
  for item in ['pocket-golf','dusk-runner','orchard-slice','harbor-defense']:
   t.goto(url+'games/'+item+'/');t.locator('#stage canvas').click()
   assert not t.evaluate('document.documentElement.scrollWidth>innerWidth')
  t.goto(url+'games/sudoku-quartet/');t.locator('#stage button:enabled').first.click()
  t.goto(url+'games/daily-crossword/');t.locator('#stage input:not([readonly])').first.fill('A')
  t.goto(url)
  ids=t.evaluate("tools.filter(x=>['desk','pro'].includes(x[6])).map(slug)")
  for item in ids:
   if item=='kanban-board':continue
   t.goto(url+'tools/'+item+'/')
   t.locator('#work .action').first.click()
   out=t.inner_text('output')
   assert out and not out.startswith(('Check the','Invalid','Enter ','Use a','Unsupported','Missing ')),(item,out)
   if item=='log-timeline':assert '4 ms' in out
   if item=='deployment-manifest':ET.fromstring(out)
   assert t.evaluate("""Array.from(document.querySelectorAll('#work input,#work textarea,#work select')).every(el=>el.labels?.length||el.getAttribute('aria-label'))"""),item
  assert not errors,errors
  b.close()
