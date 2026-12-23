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
 t=b.new_page(service_workers='block',viewport={'width':1400,'height':1000})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 t.set_default_timeout(30000)
 t.goto(url)
 print(t.title(),errors,flush=True)

 t.set_viewport_size({'width':375,'height':820})

 print(t.evaluate('[tools.length,games.length]'),flush=True)
 links=t.evaluate('items.map(hrefFor)')
 assert len(links)==len(set(links)) and len(links)>0
 assert set(links)=={str(path.parent.relative_to(root))+"/" for folder in ("tools","games") for path in (root/folder).glob("*/index.html")}
 assert t.evaluate("[tools.length,games.length]")==[300,40]
 urls={el.text for el in ET.parse(root/'sitemap.xml').findall('.//{*}loc')}
 assert all('https://abinashngr.github.io/toolcut/'+link in urls for link in links)
 for link in links:
  if links.index(link)%25==0:print(links.index(link),link,flush=True)
  t.goto(url+link)
  assert t.locator('#work').count(), (link,errors)
  assert t.locator('link[rel=canonical]').get_attribute('href').endswith('/toolcut/'+link)
  assert not t.evaluate('document.documentElement.scrollWidth>innerWidth'),link
  unnamed=t.evaluate("""[...document.querySelectorAll('#work input,#work select,#work textarea,#work button')].filter(el=>el.getClientRects().length&&!el.textContent.trim()&&!el.labels?.length&&!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')&&!el.title).map(el=>el.outerHTML.slice(0,100))""")
  assert not unnamed,(link,unnamed)
  if link.startswith('games/'):
   t.click('#hold5')
   assert t.evaluate("document.querySelector('#work').inert && playClock.paused!==null"),link
   t.click('#hold5')
   assert t.evaluate("!document.querySelector('#work').inert && playClock.paused===null"),link
  if link.startswith('tools/') and t.evaluate("!['basic','utilities','editors','pipeline','sfstudio','extras'].includes(itemById.get(document.body.dataset.page)[6])") and not t.locator('input[type=file]').count() and link not in ('tools/voice-recorder/','tools/screen-recorder/'):
   if t.locator('textarea').count(): t.fill('textarea','hello world')
   for e in t.locator('#work .action').all():
    if e.inner_text()!='Print':e.evaluate('e=>e.click()')
  if link=='tools/qr-generator/':
   t.fill('textarea','hello');t.click('.action');t.wait_for_selector('#result a')
 print('routes',len(links),errors,flush=True)
 t.goto(url+'#json-formatter');t.wait_for_url('**/tools/json-formatter/')
 t.locator('.panel .all').click();t.wait_for_url('**/#tools')
 print('catalog',t.locator('article').count(),errors)
 t.fill('#search','palette');t.press('#search','Enter');t.wait_for_url('**/tools/palette-generator/')
 t.click('.action');print(t.inner_text('output'),errors)
 for path,action,data,expected in [('json-to-csv','Convert','[{"Name":"Sam"}]','"Name"'),('csv-to-json','Convert','a,b\n"hello, there",2','hello, there'),('slug-generator','Generate','Hello from ToolCut!','hello-from-toolcut'),('statistics-calculator','Calculate','1,2,3','Median · 2'),('compound-interest','Calculate',None,'Final value'),('bill-splitter','Calculate',None,'343.75'),('number-base-converter','Convert','0xff','Decimal · 255'),('utf8-hex-converter','Encode','€','e2 82 ac')]:
  t.goto(url+'tools/'+path+'/')
  if data:t.fill('textarea',data)
  t.get_by_role('button',name=action,exact=True).click()
  assert expected in t.inner_text('output'),(path,t.inner_text('output'))
 print('examples passed',errors)

 assert not errors,errors
