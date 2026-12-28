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
 assert t.evaluate("[tools.length,games.length]")==[300,32]
 t.evaluate("save('pins',['chess','obsolete-id']);save('visits',{'obsolete-id':5});save('podium',[['Obsolete',10,1,0]])")
 t.reload()
 assert t.evaluate("(read('pins',[]).join()==='chess' && !Object.keys(read('visits',{})).length && !read('podium',[]).length)")
 t.evaluate("save('pins',[])")
 urls={el.text for el in ET.parse(root/'sitemap.xml').findall('.//{*}loc')}
 assert all('https://abinashngr.github.io/toolcut/'+link in urls for link in links)
 import time,statistics
 timings=[]
 seeded={
  'break-even-calculator':'67 units','customer-acquisition-cost':'170','inventory-reorder-point':'180 units',
  'monthly-runway':'13.333','project-estimate':'51700','sales-conversion':'6%',
  'concrete-volume':'2.52','paint-quantity':'22.4','scale-drawing':'120 mm','stair-layout':'18 risers',
  'weighted-grade':'80.7','exam-time-split':'198','percentile-rank':'75.5','study-streak-target':'15 hours',
  'vector-components':'8.6603','debt-payoff':'12 months','budget-envelopes':'30000','revision-planner':'Day 1',
  'down-payment-planner':'1100000','real-return':'3.8095','savings-rate':'23000','subscription-audit':'24500',
  'attendance-planner':'10 classes','quadratic-solver':'2 and 1','distance-between-points':'5',
  'cylinder-calculator':'785.398','arithmetic-sequence':'155','combinations-calculator':'120',
  'trip-budget':'7700','reading-planner':'25 pages','packing-weight':'2.5 kg',
  'step-up-sip-planner':f'{sum(60000*1.1**i for i in range(10)):.2f}',
  'salary-calculator':'64000.00','loan-schedule':'833.33','inflation-planner':f'{50000*1.06**10:.2f}',
  'recurring-deposit':f'{sum(1000*1.005**i for i in range(1,25)):.2f}',
  'emergency-fund':'90000.00','freelance-rate':'637.04','rent-split':'7111.11','data-transfer-cost':'650.00'}
 checked=set()
 for link in links:
  start=time.monotonic()
  if links.index(link)%25==0:print(links.index(link),link,flush=True)
  t.goto(url+link)
  timings.append((round((time.monotonic()-start)*1000),link))
  assert t.locator('#work').count(), (link,errors)
  assert t.locator('#work').evaluate("el=>el.childElementCount>0 || !!el.innerText.trim()"),link
  assert not errors,(link,errors)
  assert t.locator('link[rel=canonical]').get_attribute('href').endswith('/toolcut/'+link)
  assert not t.evaluate('document.documentElement.scrollWidth>innerWidth'),link
  unnamed=t.evaluate("""[...document.querySelectorAll('#work input,#work select,#work textarea,#work button')].filter(el=>el.getClientRects().length&&!el.textContent.trim()&&!el.labels?.length&&!el.getAttribute('aria-label')&&!el.getAttribute('aria-labelledby')&&!el.title).map(el=>el.outerHTML.slice(0,100))""")
  assert not unnamed,(link,unnamed)
  # Probe seeded calculators before mutating any defaults. Exercise missing-input validation separately.
  if t.evaluate("['desk','extras','daily'].includes(itemById.get(document.body.dataset.page)[6])") and t.locator('#work .action').first.count() and t.locator('#work .action').first.inner_text()=='Calculate' and t.locator('#work input[type=number]').count():
   t.locator('#work .action').first.click()
   answer=t.inner_text('output')
   key=link.split('/')[1]
   if key in seeded:
    assert seeded[key] in answer.replace(',',''),(link,answer,seeded[key])
    checked.add(key)
   assert any(c.isdigit() for c in answer) and not any(x in answer for x in ['NaN','Infinity','undefined']),(link,answer)
   first=t.locator('#work input[type=number]').first
   original=first.input_value();first.fill('');t.locator('#work .action').first.click()
   assert t.inner_text('output')!=answer,(link,'No validation on empty input')
   first.fill(original)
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
 assert checked==set(seeded),set(seeded)-checked
 print('Local navigation ms, median / p95 / slowest',statistics.median(x for x,_ in timings),sorted(timings)[int(.95*len(timings))][0],sorted(timings,reverse=True)[:5],flush=True)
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
 # Known-answer checks for the complete calculator category.
 t.goto(url)
 expected={
 'percentage-calculator':'30','emi-calculator':'10379.18','sip-calculator':'412431.83',
 'gst-calculator':'1180.00','discount-calculator':'1200.00','bmi-calculator':'22.86',
 'age-calculator':'20 years','simple-interest':'2100','compound-interest':'12329',
 'cagr-calculator':'21.644','percentage-change':'20%','profit-margin':'25%',
 'bill-splitter':'343.75','fuel-cost':'2000','average-speed':'80 km/h',
 'running-pace':'5:36','circle-calculator':'78.5398','triangle-calculator':'Area · 6',
 'flooring-calculator':'62 tiles','aspect-ratio':'800 × 450','download-time':'200 seconds',
 'electricity-cost':'144','savings-goal':'6250','statistics-calculator':'Median · 3',
 'gcd-and-lcm':'LCM · 24','weighted-average':'35'}
 assert set(expected)==set(t.evaluate("tools.filter(x=>x[5]==='Calculators').map(slug)"))
 for tool,answer in expected.items():
  t.goto(url+'tools/'+tool+'/')
  if tool=='age-calculator':t.fill('#birth',t.evaluate("String(new Date().getFullYear()-20)+'-01-01'"))
  if tool in ['weighted-average','gcd-and-lcm','statistics-calculator']:
   t.fill('textarea',{'weighted-average':'20,1\n40,3','gcd-and-lcm':'6,8','statistics-calculator':'7,1,3'}[tool])
  t.click('#work .action')
  result=t.inner_text('output').replace(',','')
  assert answer in result,(tool,answer,result)
 for tool,values,answer in [('brick-count',['1.00001','20','10','0'],'51 bricks'),('tank-capacity',['2','2','1.5','20'],'6000 litres'),('tapered-plot-area',['20','30','40'],'1000 sq ft')]:
  t.goto(url+'tools/'+tool+'/')
  for i,v in enumerate(values):t.fill('#v'+str(i),v)
  t.click('#work .action');assert answer in t.inner_text('output')
 assert not errors,errors

 # Verify repeated workspace and worker navigation releases their frames and workers.
 t.goto(url)
 for i in range(4):
  t.goto(url+'#workspace');t.wait_for_selector('.panes iframe:visible')
  t.goto(url+'#studio/Regex');t.wait_for_selector('#source6')
  t.goto(url+'#home');t.wait_for_selector('.studios6')
  assert len(t.frames)==1
 t.wait_for_timeout(500)
 assert not t.workers
 assert not errors,errors

 # Check the live preview lifecycle after a warm-up, including detached documents.
 t.set_viewport_size({'width':1360,'height':900})
 t.goto(url+'#dashboard')
 t.check('#hover11')
 t.get_by_label('Open workspace with Alt + Shift + letter').fill('w')
 assert t.evaluate("validSetting('hover11',true) && validSetting('jump11','w')")
 t.locator('#wipe').focus()
 t.keyboard.press('Alt+Shift+w')
 t.wait_for_selector('.panes iframe:visible')
 t.goto(url+'#tools')
 monitor=t.context.new_cdp_session(t)
 counts=[]
 for i in range(5):
  t.locator('article a[href="tools/json-formatter/"]').first.hover()
  t.frame_locator('.peek11 iframe').locator('#work textarea').wait_for()
  t.click('.peek11 button')
  t.wait_for_function("window.frames.length===0")
  monitor.send('HeapProfiler.collectGarbage')
  counts.append(monitor.send('Memory.getDOMCounters'))
 print('Preview cleanup counters',counts,flush=True)
 assert counts[-1]['jsEventListeners']<=counts[1]['jsEventListeners']+10,counts
 assert len(t.frames)==1 and not t.workers and not errors,errors
 monitor.detach()
