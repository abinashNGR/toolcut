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
  t.on('pageerror',lambda e:errors.append(str(e.stack or e)))
  t.set_default_timeout(12000)
  t.goto(url)
  assert t.locator('.launch a').count()==4
  def snapshot():
   return Image.open(io.BytesIO(t.screenshot(animations='disabled'))).convert('RGB')
  # The landing block should leave room to browse on the first screen.
  assert t.locator('.intro .eyebrow b').all_text_contents()==['300 tools','32 games','15 folders']
  assert t.locator('.intro .heroLinks14 a').count()==3
  for width in [320,390,768,1024,1440]:
   t.set_viewport_size({'width':width,'height':840})
   h=t.locator('.wrap.intro').bounding_box()['height']
   guide=t.locator('.intro .release173 a').first
   version=t.locator('.intro .release173 a').last
   left,right,hero=guide.bounding_box(),version.bounding_box(),t.locator('.wrap.intro').bounding_box()
   assert guide.inner_text()=='Guide & Updates' and version.inner_text()=='v'+t.evaluate('releases17[0][0]')
   assert left['x']+left['width']<=right['x'] and abs(left['y']-right['y'])<3
   assert 0<=hero['x']+hero['width']-right['x']-right['width']<=50
   assert 0<=hero['y']+hero['height']-right['y']-right['height']<=30
   print('Landing height',width,h,flush=True)
   assert h<=310 and t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,h)
   assert t.locator('.folder13').first.bounding_box()['y']<600
  t.set_viewport_size({'width':390,'height':844})
  first=snapshot()
  assert t.evaluate("getComputedStyle(document.querySelector('.card')).transitionDuration")=='0s'
  t.set_viewport_size({'width':320,'height':720})
  t.fill('#search','a');t.wait_for_selector('.more-results')
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
  assert t.locator('.jump').bounding_box()['height'] < 95
  assert t.locator('article').count()==24
  t.locator('.more-results').click()
  assert t.locator('article').count()==48
  t.fill('#search','pdf');t.press('#search','ArrowDown')
  assert t.evaluate("document.activeElement.matches('.jump a')")
  t.press('#search','Escape')
  t.wait_for_selector('.launch')
  t.get_by_role('button',name='Browse categories').click()
  assert t.evaluate("document.getAnimations().length===0")
  t.keyboard.press('Escape')
  t.wait_for_selector('#sidebar',state='hidden')
  t.emulate_media(reduced_motion='no-preference')
  assert t.evaluate("getComputedStyle(document.querySelector('.card')).transitionDuration")!='0s'
  t.emulate_media(reduced_motion='reduce')
  t.set_viewport_size({'width':390,'height':844})
  t.fill('#search','json formater');t.press('#search','Enter')
  t.wait_for_url('**/tools/json-formatter/')
  t.fill('textarea','{"a":1}');t.get_by_role('button',name='Format',exact=True).click()
  assert '"a": 1' in t.inner_text('output')
  t.get_by_text('Pin to home',exact=True).click()
  t.goto(url)
  assert t.get_by_text('Pinned by you',exact=True).count()
  assert t.locator('.directory13 h2:text-is("Recently Used")').count()==1
  t.evaluate("save('pins',[]);save('recent',[]);save('visits',{})");t.reload()
  diff=ImageChops.difference(first,snapshot())
  assert sum(diff.convert('L').point(lambda x:255 if x>35 else 0).histogram()[255:])<first.width*first.height*.02
  t.goto(url+'#dashboard');t.wait_for_selector('#records')
  t.get_by_role('button',name='Move My shortcuts down').click()
  t.reload();t.wait_for_selector('#records')
  assert t.locator('.widget5').first.locator('h2').first.inner_text()=='Favorites'
  t.click('#density5');assert t.evaluate("document.body.classList.contains('compact5')")
  t.click('#density5')
  t.uncheck('#historyOn');t.select_option('#hotkey','J')
  t.goto(url+'tools/kanban-board/');t.fill('#task','Release');t.get_by_text('Add',exact=True).click()
  t.get_by_text('Next',exact=True).click();t.reload()
  assert 'Release' in t.locator('.lanes section').nth(1).inner_text()
  assert t.evaluate("read('recent',[])")==[]
  t.keyboard.press('Control+j');t.wait_for_function("document.activeElement.id==='search'")
  t.goto(url+'games/harbor-defense/')
  for level in range(3):
   t.select_option('#level',index=level)
   t.locator('#stage canvas').click()
   assert not t.evaluate('document.documentElement.scrollWidth>innerWidth')
   t.get_by_text('Restart',exact=True).click()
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
  def run_tool(name,value):
   t.goto(url+'tools/'+name+'/');t.fill('textarea',value)
   t.locator('#work .action').first.click()
   return t.inner_text('output')
  import csv,json
  record={'info':{'name':'A, "quoted" value'},'ids':[1,2]}
  fields=list(csv.reader(io.StringIO(run_tool('json-to-csv',json.dumps([record])))))
  assert [json.loads(x) for x in fields[1]]==list(record.values())
  rule='objects/Account/validationRules/Check_Name.validationRule-meta.xml'
  manifest=run_tool('deployment-manifest',rule+'\n'+rule.replace('/','\\'))
  assert manifest.count('Account.Check_Name')==1 and 'ValidationRule' in manifest and 'CustomObject' not in manifest
  assert 'Unsupported' in run_tool('deployment-manifest','objects/Account/unknown/file.xml')
  t.goto(url+'tools/scientific-calculator/')
  for expr,expected in [('log10(100)','2'),('1 2 + 3','Invalid expression'),('-2^2','-4'),('2^3^2','512'),('2e-2 * 100','2')]:
   t.fill('#expr',expr);t.locator('#work .action').first.click()
   assert t.inner_text('output').split('.')[0]==expected,(expr,t.inner_text('output'))
  t.goto(url+'tools/visual-soql-builder/')
  t.get_by_text('Add filter',exact=True).click()
  t.fill('#column0','Amount');t.select_option('#op0','LIKE');t.select_option('#kind0','Null')
  t.get_by_text('Build',exact=True).click()
  assert 'LIKE requires' in t.inner_text('output')
  t.select_option('#op0','!=');t.get_by_text('Build',exact=True).click()
  assert 'Amount != null' in t.inner_text('output')
  t.goto(url+'tools/loan-comparison/')
  for rate in ['0','0.00000000001']:
   t.fill('#num1',rate);t.locator('#work .action').first.click()
   assert '500000.00' in t.inner_text('output').splitlines()[0].replace(',','')
  assert not errors,errors
  t.goto(url+'#workspace')
  t.wait_for_selector('#splitView')
  t.get_by_text('Scratchpad',exact=True).click()
  t.fill('.scratch12 input:first-child','6')
  t.fill('.scratch12 input:last-child','7')
  t.select_option('.scratch12 select',index=2)
  t.click('.scratch12 button:last-child')
  assert '42' in t.input_value('.scratch12 textarea')
  t.click('.scratch12 button:first-child')
  t.click('#splitView')
  t.wait_for_selector('.panes.dual')
  t.locator('.resize9 input').evaluate("e=>{e.value=55;e.dispatchEvent(new Event('input'))}")
  assert t.locator('.panes').evaluate("e=>e.style.getPropertyValue('--left9')")=='55fr'
  source=t.frame_locator('iframe[title="JSON Formatter"]')
  target=t.frame_locator('iframe[title="JSON to Apex"]')
  source.locator('textarea').fill('{"account":"Test"}')
  source.get_by_role('button',name='Format',exact=True).click()
  t.wait_for_function("document.querySelector('.benchTabs [aria-pressed=true]').textContent==='JSON Formatter'")
  t.on('dialog',lambda d:d.accept('Project One') if d.type=='prompt' else d.accept())
  t.click('#send')
  assert '"Test"' in target.locator('textarea').input_value()
  target.get_by_role('button',name='Generate',exact=True).click()
  assert 'String account' in target.locator('output').inner_text()
  t.check('#persist')
  t.click('#brOptions')
  t.fill('.sessions input','Developers')
  t.click('#collect')
  assert t.locator('.sessions section button').first.inner_text()=='Developers'
  t.locator('.sessions').get_by_text('Remove',exact=True).click()
  t.get_by_text('Undo removal',exact=True).click()
  assert t.evaluate("read('benchSets',[])[0].title")=='Developers'
  t.keyboard.press('Escape')
  t.reload()
  t.wait_for_function("""()=>document.querySelector('iframe[title="JSON Formatter"]')?.contentDocument?.querySelector('textarea')?.value.includes('Test')""")
  t.uncheck('#persist')
  assert t.evaluate("localStorage.getItem('draft-json-formatter')===null")
  t.click('#focusView')
  assert t.locator('header').is_hidden()
  t.click('#focusView')
  t.keyboard.press('Control+k');t.fill('.palette input','word counter');t.press('.palette input','Enter')
  t.frame_locator('iframe[title="Word Counter"]').locator('textarea').wait_for()
  t.goto(url+'tools/workflow-builder/')
  t.get_by_role('button',name='Run workflow',exact=True).click()
  t.wait_for_selector('#result a')
  assert 'ResponseWrapper' in t.inner_text('output')
  t.click('#storeRecipe');t.reload();assert t.locator('#savedRecipes option').count()==1
  t.click('#recall')
  t.fill('textarea','bad');t.get_by_text('Run workflow',exact=True).click()
  t.wait_for_selector('.failed')
  assert t.locator('#result a').count()==0
  t.goto(url+'tools/spreadsheet-studio/')
  assert t.get_by_label('A3',exact=True).input_value()=='50'
  t.get_by_label('A1',exact=True).fill('42');t.get_by_label('A1',exact=True).blur()
  assert t.get_by_label('A3',exact=True).input_value()=='72'
  t.goto(url+'tools/apex-studio/');t.fill('textarea','pub')
  t.locator('#completions button').first.click()
  assert t.input_value('textarea')=='public'
  t.goto(url+'tools/markdown-studio/');t.fill('textarea','# Title\n**Test**')
  assert t.inner_text('#md h1')=='Title' and t.inner_text('#md b')=='Test'
  t.goto(url+'tools/floor-plan-sketch/');t.get_by_text('Add room',exact=True).click()
  assert '1002' in t.inner_text('output')
  t.goto(url)
  for game in t.evaluate("games.filter(x=>x[6]==='quests').map(slug)"):
   t.goto(url+'games/'+game+'/');t.locator('.questChoices button').first.click()
   assert 'Round 2 ' in t.inner_text('.questPanel small')
   t.reload();assert 'Round 2 ' in t.inner_text('.questPanel small')
  assert not errors,errors

  t.goto(url+'games/chess/')
  t.wait_for_function("document.querySelector('output').textContent.includes('White')")
  for i in (52,36):t.locator('.tiles button').nth(i).click()
  assert 'e4' in t.inner_text('#moves5')
  with t.expect_download() as pgn:t.click('#pgn5')
  assert 'e4' in pgn.value.path().read_text()
  t.get_by_text('Suggest move',exact=True).click()
  assert 'Suggested' in t.inner_text('output')
  t.eval_on_selector('#review12',"el=>{el.value=0;el.dispatchEvent(new Event('input'))}")
  assert 'Review' in t.inner_text('output') and t.locator('.tiles button').nth(52).inner_text()=='♙'
  t.click('#live12')
  assert t.locator('.tiles button').nth(36).inner_text()=='♙'
  t.goto(url+'games/ludo-sprint/')
  t.select_option('#ludo12','Computer')
  t.evaluate("Math.random=()=>0.2")
  t.get_by_text('Roll',exact=True).click()
  t.wait_for_function("document.querySelector('output').innerText.includes('Purple to roll')")
  assert t.locator('#ludo12').is_disabled()
  for name in ['snake','brick-breaker']:
   t.goto(url+'games/'+name+'/')
   t.locator('#work .action').first.click()
   t.wait_for_timeout(180)
   t.click('#hold5')
   before=t.evaluate("document.querySelector('#work canvas').toDataURL()")
   t.wait_for_timeout(150)
   assert before==t.evaluate("document.querySelector('#work canvas').toDataURL()")
   t.click('#hold5')
   t.wait_for_function("prev=>document.querySelector('#work canvas').toDataURL()!==prev",arg=before)
  t.goto(url+'games/reaction-test/')
  t.evaluate("window.fired=false;playClock.freeze(true);playClock.delay(()=>window.fired=true,50)")
  t.wait_for_timeout(120);assert not t.evaluate('window.fired')
  t.evaluate("playClock.freeze(false)");t.wait_for_function('window.fired')
  t.goto(url+'tools/invoice-generator/')
  t.fill('#discount5','10');t.fill('#gst5','18');t.get_by_text('Preview',exact=True).click()
  assert '5416.20' in t.inner_text('output')
  t.goto(url+'tools/spreadsheet-studio/')
  t.get_by_label('A4',exact=True).fill('=MAX(A1:A3)');t.get_by_label('A4',exact=True).blur()
  assert t.get_by_label('A4',exact=True).input_value()=='50'
  t.select_option('#sort5','Descending');t.fill('#filter5','50')
  assert t.locator('#sheet tr:visible').count()==3
  t.goto(url+'tools/flow-map/');t.fill('textarea','<Flow><label>A</label></Flow>')
  t.get_by_text('Compare Flow XML',exact=True).click()
  t.fill('#nextFlow','<Flow><label>B</label></Flow>');t.get_by_text('Compare versions',exact=True).click()
  assert 'Changed label' in t.inner_text('output')
  t.goto(url+'tools/apex-review/');t.fill('textarea','update rows;')
  t.get_by_text('Analyze governor usage',exact=True).click()
  t.wait_for_function("document.querySelector('output').textContent.includes('DML · 1')")
  t.goto(url);t.click('.start5 summary');t.fill('.start5 textarea','{"a":1}')
  assert 'JSON Formatter' in t.inner_text('.start5')
  assert t.evaluate('Object.entries(backupData().data).every(([k,v])=>validSetting(k,v))')
  assert not errors,errors
  # Studio checks
  for width in [360,768,1280]:
   t.set_viewport_size({'width':width,'height':850})
   for name in ['JSON','API','SQL','Regex','Code','Git','XML','Salesforce','PDF','Image','Signature']:
    t.goto(url+'#studio/'+name)
    t.wait_for_selector('.lab6 h1:text-is("'+name+' Studio")')
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(name,width)
  t.goto(url+'#studio/JSON');t.fill('#source6','{"key":2}');t.fill('#against6','{"key":4}')
  t.click('#actions6 button:last-child');assert '/key' in t.inner_text('output')
  t.goto(url+'#studio/Regex');t.wait_for_function("document.querySelector('.lab6 output')?.textContent.includes('Welcome')")
  t.goto(url+'#studio/Salesforce');t.select_option('#kind6','SOQL review');t.fill('#source6','SELECT Id FROM Contact');t.click('#actions6 button')
  assert 'WHERE' in t.inner_text('output')
  t.fill('#source6',"select Id from Case where Subject = 'Rock and Roll' limit 10")
  t.get_by_text("Format SOQL",exact=True).click()
  assert "\nFROM Case\nWHERE Subject = 'Rock and Roll'\nLIMIT 10" in t.input_value('#source6')
  t.goto(url+'#studio/Git');t.click('#actions6 button:first-child');assert 'feature' in t.inner_text('output')
  t.goto(url+'games/sudoku/');t.check('#pencil6')
  cell=t.locator('.board input:enabled').first;cell.fill('3');t.reload();assert cell.get_attribute('placeholder')=='3'
  t.goto(url+'#dashboard');t.select_option('#look6','AMOLED');t.reload();assert t.evaluate("document.body.classList.contains('oled6')")
  assert not errors,errors
  t.goto(url+'#workspace')
  t.get_by_text('New project',exact=True).click()
  t.wait_for_url('**/?project=*#workspace')
  assert t.locator('#project6 option:checked').inner_text()=='Project One'
  t.check('#persist')
  t.frame_locator('iframe[title="JSON to Apex"]').locator('textarea').fill('{"project":"One"}')
  t.wait_for_function("""Object.keys(localStorage).some(k=>k.startsWith('draft-json-to-apex@')&&localStorage[k].includes('One'))""")
  t.select_option('#project6','')
  t.wait_for_url(url+'#workspace')
  assert 'One' not in t.frame_locator('iframe[title="JSON to Apex"]').locator('textarea').input_value()
  t.uncheck('#persist')
  t.goto(url+'#studio/Code')
  assert t.frame_locator('#preview6 iframe').locator('h1').inner_text()=='Hello'
  t.goto(url+'#studio/XML');t.fill('#source6','<test>');t.click('#actions6 button:first-child')
  assert 'Invalid XML' in t.inner_text('output')
  t.goto(url+'#studio/API')
  t.route('https://example.test/demo',lambda route:route.fulfill(status=200,headers={'Access-Control-Allow-Origin':'*'},body='{"ok":true}'))
  t.fill('#url6','https://example.test/demo');t.click('#actions6 button')
  t.wait_for_function("document.querySelector('.lab6 output').textContent.includes('true')")
  t.fill('#token6','private');t.fill('#headers6','{"Authorization":"private"}')
  t.get_by_text('Keep request in memory',exact=True).click()
  t.fill('#url6','https://example.test/other')
  t.get_by_label('Requests in this session').select_option(index=1)
  assert t.input_value('#url6')=='https://example.test/demo'
  assert t.input_value('#token6')=='' and 'private' not in t.input_value('#headers6')
  t.goto(url+'#studio/Salesforce');t.select_option('#kind6','Permission sets')
  t.fill('#source6','<PermissionSet><fieldPermissions><field>A.B</field><editable>false</editable></fieldPermissions></PermissionSet>')
  t.fill('#against6',t.input_value('#source6').replace('false','true'));t.click('#actions6 button')
  assert 'editable=false → editable=true' in t.inner_text('output')
  assert not errors,errors
  t.goto(url+'#tools/Developer')
  t.wait_for_selector('.sort7')
  t.select_option('.sort7','A to Z')
  names=t.locator('.grid strong a').all_text_contents()
  assert len(names)>10
  t.locator('.grid .save').first.click()
  for width in [320,768,1280]:
   t.set_viewport_size({'width':width,'height':840})
   for view in ['view','tiles7']:
    t.click('#'+view)
    assert t.locator('.grid strong a').all_text_contents()==names
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert t.locator('#'+view).get_attribute('aria-pressed')=='true'
    assert t.locator('.grid .save').first.get_attribute('aria-pressed')=='true'
    if view=='view':assert t.evaluate("getComputedStyle(document.querySelector('.grid')).gridTemplateColumns.split(' ').length===1")
  t.click('#view');t.reload();t.wait_for_selector('.sort7')
  assert t.input_value('.sort7')=='A to Z' and t.evaluate("document.body.classList.contains('list')")
  t.goto(url+'#tools');t.wait_for_selector('.longCatalog')
  last=t.locator('.longCatalog article').last
  last.scroll_into_view_if_needed()
  assert last.locator('strong a').is_visible()
  t.select_option('.sort7','Favorites first')
  first_card=t.locator('.longCatalog article').first
  assert first_card.locator('strong a').text_content()==names[0]
  first_card.scroll_into_view_if_needed()
  t.wait_for_function("name=>document.querySelector('.longCatalog strong a').innerText===name",arg=names[0])
  t.click('#tiles7');t.click('#theme')
  t.goto(url+'#games');t.wait_for_selector('.gameHero')
  assert t.locator('.grid article').count()==32
  assert not errors,errors
  t.goto(url);t.click('.try7');assert 'words' in t.inner_text('.start5 pre')
  t.click('.homeSettings7 summary')
  t.get_by_label('Popular tools',exact=True).uncheck();t.reload()
  assert t.locator('main h2:text-is("Popular tools")').is_hidden()
  t.click('#menu');t.click('#sidebar .pin7');t.wait_for_selector('.categories7')
  t.click('.categories7 button');t.click('.dock7 button');assert t.locator('.dock7 section').is_visible()
  t.goto(url+'tools/design-canvas/');t.select_option('#template7','Poster')
  t.get_by_text('Add arrow',exact=True).click();assert t.locator('#layers option').count()==4
  t.get_by_text('Undo',exact=True).click();assert t.locator('#layers option').count()==3
  t.get_by_text('Redo',exact=True).click();assert t.locator('#layers option').count()==4
  t.click('.focus7');assert t.locator('.panel.solo7').count()
  t.click('.focus7')
  t.goto(url+'tools/resume-builder/');t.get_by_text('Add section',exact=True).click()
  assert 'NEW SECTION' in t.inner_text('output')
  assert not errors,errors
  t.evaluate("save('shortcut','k');save('favorites',['word-counter','chess'])")
  t.goto(url+'#favorites');t.reload()
  t.click('.order8 summary');t.get_by_role('button',name='Move Chess up',exact=True).click()
  t.reload();assert t.locator('.grid .save').first.get_attribute('data-id')=='chess'
  t.keyboard.press('Control+k');t.fill('.picker8 input','code editor')
  t.press('.picker8 input','Enter');t.wait_for_url('**/tools/code-editor/')
  t.fill('#work textarea','let x = 1')
  t.get_by_text('New file',exact=True).click()
  assert not t.input_value('#work textarea')
  t.get_by_text('File 1',exact=True).click()
  assert t.input_value('#work textarea')=='let x = 1'
  t.goto(url+'#studio/JSON');t.fill('[aria-label="Filter tree"]','Ada')
  assert 'Ada' in t.inner_text('#preview6')
  t.locator('#preview6 button:visible').first.click()
  t.get_by_label('JSON value for name').fill('"Grace"')
  t.get_by_text('Apply value',exact=True).click()
  assert 'Grace' in t.input_value('#source6')
  t.goto(url+'#studio/XML');t.wait_for_selector('#preview6 details details')
  t.goto(url+'#studio/Regex');t.wait_for_selector('#against6');t.fill('#source6','(Tool)(Cut)')
  t.wait_for_function("document.querySelector('.lab6 output').textContent.includes('Group 2 = Cut')")
  assert not errors,errors
  t.goto(url+'#dashboard');t.get_by_text('Spacious layout',exact=True).click()
  t.goto(url+'#tools/Developer');t.wait_for_selector('.sort7')
  t.set_viewport_size({'width':390,'height':844})
  t.click('#view');t.evaluate("window.scrollTo(0,0)")
  first_card=t.locator('article').first
  list_image=Image.open(io.BytesIO(first_card.screenshot(animations='disabled'))).convert('RGB')
  t.click('#tiles7');t.click('#view')
  after=Image.open(io.BytesIO(first_card.screenshot(animations='disabled'))).convert('RGB')
  assert list_image.size==after.size
  delta=ImageChops.difference(list_image,after).convert('L')
  assert sum(delta.histogram()[40:])<after.width*after.height*.03
  t.click('.mobile8 button');t.wait_for_selector('.picker8[open]')
  t.keyboard.press('Escape')
  assert not t.evaluate("document.documentElement.scrollWidth>innerWidth")
  assert not errors,errors
  t.goto(url+'tools/lwc-starter/')
  t.fill('#title9','A & B');t.fill('#record9','001DEMO')
  assert '001DEMO' in t.inner_text('.sample9')
  t.get_by_text('Generate',exact=True).click()
  assert 'A &amp; B' in t.inner_text('output') and '001DEMO' not in t.inner_text('output')
  t.goto(url+'tools/governor-limit-chart/');t.click('#work .action')
  assert t.locator('#limits9 meter').count()==2
  t.goto(url+'tools/execution-waterfall/');t.click('#work .action')
  assert '2 complete' in t.inner_text('#water')
  t.goto(url+'tools/apex-dependency-map/');t.click('#work .action')
  assert 'AuditLog' in t.inner_text('output')
  t.goto(url+'tools/json-to-apex/');t.fill('#wrapper9','AccountInfo')
  t.fill('#work textarea','{"a":{"name":"Test"}}');t.click('#work .action')
  assert 'class AccountInfo' in t.inner_text('output')
  t.goto(url+'tools/metadata-compare/')
  t.locator('#work textarea').first.fill('<Object><fields><fullName>A</fullName><label>B</label></fields></Object>')
  t.fill('#revision','<Object><fields><fullName>A</fullName><label>C</label></fields></Object>')
  t.click('#work .action');assert 'B → C' in t.inner_text('output')
  assert not errors,errors
  t.goto(url+'games/tic-tac-toe/');t.select_option('#rival','Expert')
  t.locator('.cell').first.click();assert t.locator('.cell').nth(4).inner_text()=='O'
  t.goto(url+'games/fraction-trail/');t.get_by_text('Daily challenge',exact=True).click()
  t.locator('.questChoices button').first.click()
  t.get_by_text('Return to practice',exact=True).click()
  t.get_by_text('Daily challenge',exact=True).click()
  assert t.locator('.questPanel progress').evaluate('e=>e.value')==1
  t.goto(url);t.click('.start5 summary')
  t.fill('.start5 textarea','<Flow/>');assert 'XML Formatter' in t.inner_text('.start5')
  t.fill('.start5 textarea','a,b\\n1,2'.replace('\\n','\n'))
  assert 'CSV to JSON' in t.inner_text('.start5')
  t.fill('.start5 textarea','{"n":8}')
  t.get_by_text('Use in JSON Formatter',exact=True).click()
  t.wait_for_function("""document.querySelector('iframe[title="JSON Formatter"]')?.contentDocument?.querySelector('#work textarea')?.value==='{"n":8}'""")
  assert not errors,errors
  t.goto(url+'tools/spreadsheet-studio/')
  t.get_by_text('Chart column',exact=True).click()
  assert t.locator('.chart10 i').count()==3
  t.select_option('#style12','Line and values')
  t.get_by_text('Chart column',exact=True).click()
  assert t.locator('.chart10 polyline').count()==1
  assert t.locator('#functions12 option').count()==8
  t.get_by_text('New sheet',exact=True).click()
  assert t.get_by_label('A1',exact=True).input_value()==''
  t.get_by_label('A1',exact=True).fill('11')
  t.get_by_label('Active sheet').select_option(index=0)
  assert t.get_by_label('A1',exact=True).input_value()=='20'
  t.get_by_label('Active sheet').select_option(index=1)
  assert t.get_by_label('A1',exact=True).input_value()=='11'
  t.goto(url+'tools/rich-text-editor/')
  t.get_by_text('Insert table',exact=True).click()
  assert t.locator('[contenteditable] td').count()==9
  t.goto(url);t.click('.start5 summary')
  t.fill('.start5 textarea','SELECT name FROM tools')
  t.get_by_text('Open in SQL Studio',exact=True).click()
  assert t.input_value('#source6')=='SELECT name FROM tools'
  t.goto(url+'tools/spreadsheet-studio/')
  t.get_by_label('B1',exact=True).fill('East')
  t.get_by_label('B2',exact=True).fill('East')
  t.get_by_label('A4',exact=True).fill('=MEDIAN(A1:A2)')
  t.fill('#limit11','25')
  t.get_by_text('Pivot table',exact=True).click()
  assert t.get_by_label('A4',exact=True).input_value()=='25'
  assert t.locator('.chart10 tbody td').all_text_contents()==['East','2','50']
  assert t.locator('#sheet input.above11').count()==3
  t.goto(url+'tools/pdf-compressor/')
  t.select_option('#preset11','Small file')
  t.locator('#work input[type=file]').first.set_input_files(dict(name='demo.pdf',mimeType='application/pdf',buffer=b'demo'))
  t.click('.local11 summary')
  t.get_by_text('Save selected file',exact=True).click()
  t.get_by_text('Open demo.pdf',exact=True).wait_for()
  t.reload()
  t.click('.local11 summary')
  t.get_by_text('Open demo.pdf',exact=True).click()
  assert t.locator('#work input[type=file]').first.evaluate('e=>e.files[0].size')==4
  t.get_by_label('Delete demo.pdf').click()
  t.get_by_text('Deleted.',exact=True).wait_for()
  t.set_viewport_size({'width':1280,'height':850})
  t.goto(url+'#dashboard')
  t.check('#hover11')
  t.goto(url+'#tools')
  t.locator('.card strong a').first.hover()
  t.wait_for_selector('.peek11 iframe')
  t.click('.peek11 button')
  assert not t.locator('.peek11').count()
  t.goto(url+'games/paddle-duel/')
  t.select_option('#duel11','Adaptive CPU')
  t.get_by_text('Start / Pause',exact=True).click()
  t.wait_for_function("document.querySelector('#duel11').disabled")
  t.get_by_text('Start / Pause',exact=True).click()
  assert 'Paused' in t.inner_text('output')
  # Catalog navigation, folder management and stored preferences on a clean profile.
  t.evaluate("localStorage.clear()")
  t.goto(url)
  t.wait_for_selector('.folder13')
  assert t.locator('.folder13').count()==15
  assert t.locator('.modes13 [aria-pressed=true]').inner_text()=='Folders'
  for width in [320,390,768,1280]:
   t.set_viewport_size({'width':width,'height':850})
   assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
  t.click('[data-folder="developer"] > a')
  t.wait_for_selector('[data-folder="developer/json"]')
  t.click('[data-folder="developer/json"] > a')
  t.wait_for_selector('.crumbs13 a[href="#folders/developer"]')
  assert t.locator('.content13 a[href="tools/json-formatter/"]').count()==1
  t.go_back()
  t.wait_for_selector('[data-folder="developer/json"]')
  t.go_forward()
  t.wait_for_selector('.crumbs13 a[href="#folders/developer"]')
  t.get_by_label('Organize JSON Formatter',exact=True).click()
  t.locator('.dialog13').get_by_text('Try tool',exact=True).click()
  t.frame_locator('.demo15').locator('#work textarea').wait_for()
  t.locator('.dialog13').get_by_text('Close preview',exact=True).click()
  assert t.locator('.demo15').count()==0
  t.locator('.dialog13').get_by_text('Pin to home',exact=True).click()
  assert t.evaluate("read('pins',[])[0]")== 'json-formatter'
  t.get_by_label('Organize JSON Formatter',exact=True).click()
  t.locator('.dialog13').get_by_text('Unpin from home',exact=True).click()
  t.get_by_label('Organize JSON Formatter',exact=True).click()
  t.locator('.dialog13').get_by_text('＋ New folder',exact=True).click()
  t.fill('.dialog13 input','Work <1>')
  t.select_option('.dialog13 select','jade')
  t.click('.dialog13 form button')
  t.goto(url+'#folders')
  t.wait_for_selector('.folder13.jade[data-folder^="mine-"]')
  assert t.locator('.folder13[data-folder^="mine-"] b').inner_text()=='Work <1>'
  t.get_by_label('Actions for Work <1>',exact=True).click()
  t.get_by_text('Rename or change color',exact=True).click()
  t.fill('.dialog13 input','Office')
  t.click('.dialog13 form button')
  t.locator('.pane13').get_by_text('＋ New folder',exact=True).click()
  t.fill('.dialog13 input','Daily')
  t.click('.dialog13 form button')
  t.get_by_text('Office',exact=True).click()
  t.wait_for_selector('.dropzones13 a')
  t.locator('.content13 article').first.click(button='right')
  t.get_by_text('Move to Daily',exact=True).click()
  assert t.locator('.content13 article').count()==0
  t.click('.dropzones13 a')
  t.wait_for_selector('.content13 article')
  assert t.locator('.content13 strong').inner_text()=='JSON Formatter'
  if engine=='chromium':
   t.locator('.content13 article').drag_to(t.locator('.dropzones13 a'))
   t.wait_for_function("document.querySelectorAll('.content13 article').length===0")
   t.click('.dropzones13 a')
   t.wait_for_selector('.content13 article')
   t.locator('.content13 article').drag_to(t.locator('.dropzones13 a'))
   t.wait_for_function("document.querySelectorAll('.content13 article').length===0")
   t.click('.dropzones13 a')
   t.wait_for_selector('.content13 article')
  t.select_option('.head13 select','Recently used')
  t.locator('.modes13').get_by_text('Explorer',exact=True).click()
  t.reload()
  t.wait_for_selector('.tree13')
  assert t.input_value('.head13 select')=='Recently used'
  assert t.evaluate("validSetting('personal13',backupData().data.personal13)")
  t.set_viewport_size({'width':320,'height':740})
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.set_viewport_size({'width':1280,'height':850})
  t.locator('.head13 .more13').first.click()
  t.get_by_text('Pin to home',exact=True).click()
  t.goto(url+'#home')
  t.wait_for_selector('.head13 h2:text-is("Pinned folders")')
  t.fill('#search','Daily')
  t.wait_for_selector('.dropzones13 a:text-is("Daily")')
  t.locator('.dropzones13 a:text-is("Daily")').first.click()
  t.wait_for_selector('.content13 article')
  t.locator('.head13 .more13').first.click()
  t.locator('.dialog13').get_by_text('Delete folder',exact=True).click()
  t.locator('.dialog13[open]').get_by_text('Cancel',exact=True).click()
  assert t.locator('.content13 strong').inner_text()=='JSON Formatter'
  t.locator('.head13 .more13').first.click()
  t.locator('.dialog13[open]').get_by_text('Delete folder',exact=True).click()
  t.locator('.dialog13[open]').get_by_text('Delete folder',exact=True).click()
  t.wait_for_url('**/#folders')
  assert t.evaluate("read('personal13',[]).length===1 && !read('pinFolders13',[]).length && itemById.size===332")
  t.goto(url+'#dashboard')
  t.select_option('#motion14','Off')
  t.select_option('#backdrop14','Plain')
  t.emulate_media(reduced_motion='no-preference')
  t.goto(url+'#home')
  t.reload()
  t.wait_for_selector('.folder13')
  assert t.evaluate("document.body.dataset.motion==='Off' && document.body.dataset.backdrop==='Plain'")
  assert t.evaluate('document.getAnimations().length===0')
  t.goto(url+'tools/json-formatter/')
  assert t.locator('.toolPath14 a').all_text_contents()==['Home','All tools','Developer']
  assert t.locator('h1').count()==1
  t.click('.focus7')
  t.keyboard.press('Escape')
  assert t.locator('.focus7').get_attribute('aria-pressed')=='false'
  assert t.locator('.related14 article').count()>0
  t.goto(url)
  t.evaluate('window.scrollTo(0,document.body.scrollHeight)')
  t.click('.top14')
  t.wait_for_function('scrollY===0')
  t.goto(url+'#dashboard')
  t.check('#historyOn')
  t.select_option('#accent15','Forest')
  t.goto(url+'#home')
  assert t.evaluate('document.body.dataset.accent')=='Forest'
  t.fill('#search','reduce image size')
  t.wait_for_selector('.jump a[href="tools/image-compressor/"]')
  assert t.locator('.card strong mark').count()>0
  t.locator('.jump a').first.click()
  t.wait_for_url('**/tools/image-compressor/')
  t.goto(url)
  t.click('#search')
  t.get_by_text('Clear searches',exact=True).click()
  assert t.evaluate("read('search15',[])")==[]
  t.goto(url+'tools/json-formatter/')
  t.fill('#work textarea','[{"name":"ToolCut"}]')
  t.get_by_role('button',name='Format',exact=True).click()
  t.click('.send15')
  target=t.frame_locator('iframe[title="JSON to CSV"]')
  target.locator('#work textarea').wait_for()
  target.locator('#work .action').first.click()
  assert 'ToolCut' in target.locator('output').inner_text()
  png=io.BytesIO()
  Image.new('RGB',(8,8),'blue').save(png,format='PNG')
  for src,dst in [('image-resizer','Image Compressor'),('image-converter','Image Resizer')]:
   t.goto(url+'tools/'+src+'/')
   t.set_input_files('#work input[type=file]',{'name':'a.png','mimeType':'image/png','buffer':png.getvalue()})
   t.locator('#work .action').first.click()
   t.click('.send15')
   t.wait_for_function("""title=>document.querySelector('iframe[title="'+title+'"]')?.contentDocument?.querySelector('#work input[type=file]')?.files[0]?.size>0""",arg=dst)
  assert not errors,errors
  # ToolCut 16. A fresh profile keeps the privacy checks independent of earlier settings.
  t=b.new_page(viewport={'width':1280,'height':820},reduced_motion='reduce',service_workers='block')
  t.set_default_timeout(12000)
  t.on('pageerror',lambda e:errors.append(str(e.stack or e)))
  t.goto(url+'#workspace')
  t.click('[aria-controls=workspaceFolders]')
  t.fill('.rail16 input[type=search]','word counter')
  t.locator('.rail16 button').first.click()
  t.wait_for_function("document.querySelector('.benchTabs [aria-pressed=true]').textContent==='Word Counter'")
  t.keyboard.press('Alt+1')
  t.wait_for_function("document.querySelector('.benchTabs [aria-pressed=true]').textContent==='JSON Formatter'")
  t.locator('.rail16 input[type=range]').press('End')
  rail=t.locator('.rail16').bounding_box()
  value=t.locator('.rail16 input[type=range]').input_value()
  print('Workspace sidebar',engine,value,rail,flush=True)
  assert value=='360' and abs(rail['width']-360)<0.5,(rail,value)
  assert rail['x']+rail['width']<=t.locator('.panes').bounding_box()['x']
  for width in [390,768,1280]:
   t.set_viewport_size({'width':width,'height':810})
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  t.goto(url+'tools/json-formatter/')
  t.locator('.editorWidth16 input').press('End')
  assert t.locator('#work').bounding_box()['width']>t.locator('output').bounding_box()['width']
  t.goto(url+'tools/flow-map/')
  t.fill('textarea','<Flow><start/><assignments><name>Detached</name></assignments></Flow>')
  t.click('#work .action')
  assert 'No connector path from Start' in t.inner_text('output')
  t.goto(url+'tools/metadata-compare/')
  t.click('#work .action')
  assert '1 changed' in t.inner_text('#diff16')
  t.goto(url+'tools/debug-log-analyzer/')
  t.fill('textarea','Number of SOQL queries: 92 out of 100')
  t.locator('#work .action').first.click()
  assert '92.0%' in t.inner_text('output')
  t.goto(url+'#dashboard')
  t.locator('.data16').wait_for()
  t.evaluate("save('note','original');save('expiry16',1);save('seen16',Date.now()-172800000);save('search15',['expired'])")
  t.reload()
  t.locator('.data16').wait_for()
  assert t.evaluate("read('search15',[])")==[] and t.evaluate("read('note','')")=='original'
  t.check('.data16 input[type=checkbox] >> nth=0')
  t.evaluate("logDownload16('report.csv')")
  assert t.evaluate("read('downloads16',[])[0][0]")=='report.csv'
  t.set_input_files('.data16 input[type=file]',dict(name='choices.json',mimeType='application/json',buffer=b'{"version":1,"data":{"note":"selected","accent15":"Forest"}}'))
  t.locator('.data16 > div label',has_text='note').click()
  t.once('dialog',lambda d:d.accept())
  with t.expect_navigation():t.get_by_text('Restore selected',exact=True).click()
  t.locator('.data16').wait_for()
  assert t.evaluate("read('note','')")=='selected' and t.evaluate("read('accent15','Violet')")=='Violet'
  t.once('dialog',lambda d:d.accept())
  with t.expect_navigation():t.get_by_text('Start private session',exact=True).click()
  t.wait_for_selector('.private16')
  assert t.evaluate("read('note','')")==''
  t.evaluate("save('note','ephemeral')")
  assert t.evaluate("localStorage.getItem('note')")=='"selected"'
  t.goto(url+'tools/pdf-compressor/')
  assert not t.locator('.local11').count()
  t.goto(url+'#dashboard')
  t.once('dialog',lambda d:d.accept())
  with t.expect_navigation():t.get_by_text('End private session',exact=True).click()
  t.locator('.data16').wait_for()
  assert t.evaluate("read('note','')")=='selected'
  assert not errors,errors
  t.select_option('#tile16','Large')
  t.select_option('#accent15','Berry')
  t.goto(url+'#home')
  t.reload()
  t.wait_for_selector('.folder13')
  assert t.evaluate('document.body.dataset.tiles')=='Large'
  assert t.locator('#sidebar [data-name="Berry"]').get_attribute('aria-pressed')=='true'
  t.click('#menu')
  t.click('#sidebar [data-name="Ocean"]')
  t.keyboard.press('Escape')
  t.reload()
  assert t.evaluate('document.body.dataset.accent')=='Ocean'
  # Each exit must dispose the workspace, its frames and its navigator.
  if engine=='chromium':
   session=t.context.new_cdp_session(t)
   counts=[]
   for i in range(5):
    t.goto(url+'#workspace')
    t.locator('.rail16').wait_for(state='attached')
    t.wait_for_function("document.querySelectorAll('.benchTabs span').length>=2 && !document.querySelector('.slot.loading')")
    t.goto(url+'#dashboard')
    t.locator('.data16').wait_for()
    assert t.locator('.rail16,.panes,.slot iframe').count()==0
    t.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))")
    session.send('HeapProfiler.collectGarbage')
    session.send('HeapProfiler.collectGarbage')
    counts.append(session.send('Memory.getDOMCounters'))
   print('Workspace teardown',counts,flush=True)
   assert counts[-1]['documents']<=counts[1]['documents']+2
   assert counts[-1]['jsEventListeners']<=counts[1]['jsEventListeners']+10
   assert counts[-1]['nodes']<=counts[1]['nodes']+50
   session.detach()
  assert not errors,errors
  t.goto(url+'#home')
  t.click('.updates171 summary')
  t.click('.updates171 a')
  t.wait_for_selector('.guide17 summary')
  assert t.evaluate("releases17[0][0]") in t.locator('.guide17 summary').first.inner_text()
  assert t.evaluate("releases17[1][0]") in t.locator('.guide17 summary').nth(1).inner_text()
  t.goto(url+'#dashboard')
  t.fill('#name17','Demo')
  assert t.evaluate("read('name17','')")=='Demo'
  t.select_option('#landing17','favorites')
  t.goto(url+'#home')
  t.wait_for_selector('.welcome17')
  t.click('.homeSettings7 summary')
  t.get_by_label('Minimal home').check()
  t.reload()
  assert t.evaluate('document.body.classList.contains("minimal17")')
  t.goto(url+'#files')
  t.set_input_files('.files17 input[type=file]',[dict(name='first.txt',mimeType='text/plain',buffer=b'one'),dict(name='second.txt',mimeType='text/plain',buffer=b'hello')])
  assert '8 bytes' in t.inner_text('.files17 [role=status]')
  with t.expect_download() as download:
   t.get_by_text('Download ZIP',exact=True).click()
  import zipfile
  with zipfile.ZipFile(download.value.path()) as archive:
   assert [archive.read(k) for k in archive.namelist()]==[b'one',b'hello']
  t.goto(url+'tools/json-formatter/')
  t.fill('#work textarea','{"a":[12]}')
  t.get_by_text('Format',exact=True).first.click()
  t.click('#tree17 > summary')
  t.click('#tree17 details summary')
  t.wait_for_selector('#tree17 details button')
  assert t.locator('#tree17 details button').first.get_attribute('title')=='$["a"][0]'
  t.goto(url+'tools/apex-formatter/')
  t.select_option('#indent17','2 spaces')
  t.fill('textarea','class Example {\nInteger x;\n}')
  t.locator('#work .action').first.click()
  assert '\n  Integer x;' in t.text_content('output')
  t.goto(url+'tools/debug-log-analyzer/')
  t.fill('textarea','00:00|SOQL_EXECUTE_BEGIN|SELECT Id FROM Account\n'*2)
  t.locator('#work .action').first.click()
  assert '2 × SELECT Id' in t.inner_text('output')
  t.goto(url)
  t.wait_for_url('**/#favorites')
  t.goto(url+"games/snake/")
  t.click("#reset5")
  t.get_by_text("Keep playing",exact=True).click()
  t.wait_for_function("!document.querySelector('#work').inert")
  t.click("#reset5")
  t.get_by_text("Restart round",exact=True).click()
  t.wait_for_selector("#reset5")
  assert not errors,errors
  t=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',service_workers='block')
  t.on('pageerror',lambda e:errors.append(str(e.stack or e)))
  t.set_default_timeout(12000)
  t.goto(url+'#guide')
  t.wait_for_selector('section.wrap.guide17 summary')
  before=snapshot()
  t.locator('.guide17 summary').first.click()
  t.locator('.guide17 summary').first.click()
  t.evaluate('window.scrollTo(0,0)')
  after=snapshot()
  diff=ImageChops.difference(before,after).convert('L')
  assert sum(diff.histogram()[36:])<before.width*before.height*.02
  version=t.evaluate('releases17[0][0]')
  assert version in t.inner_text('.build171')
  t.fill('.guide17 input','SOQL_EXECUTE_BEGIN')
  assert t.locator('.guide17 details:visible').count()==1
  assert t.locator('.guide17 details:visible a').get_attribute('href')=='tools/debug-log-analyzer/'
  t.fill('.guide17 input','')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.goto(url+'#dashboard')
  t.select_option('#type171','Large')
  t.select_option('#contrast171','High')
  t.goto(url+'#guide')
  t.reload()
  t.wait_for_selector('.guide17 summary')
  assert t.evaluate("document.body.dataset.contrast==='High' && document.body.dataset.type==='Large'")
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.set_viewport_size({'width':1280,'height':840})
  t.goto(url+'#workspace')
  def menu171(label):
   t.get_by_text('Tab actions',exact=True).click()
   t.locator('.tabActions171').get_by_text(label,exact=True).click()
  t.get_by_text('Tab actions',exact=True).click()
  t.fill('.tabActions171 input','My parser')
  t.locator('.tabActions171').get_by_text('Rename',exact=True).click()
  menu171('Pin tab')
  menu171('Duplicate tool')
  assert t.locator('.benchTabs span').count()==3
  t.click('#splitView')
  t.reload()
  t.wait_for_selector('.panes.dual')
  assert t.locator('.benchTabs span').count()==3
  assert 'My parser' in t.inner_text('.pinned171')
  t.get_by_label('Close My parser (copy)',exact=True).click()
  menu171('Reopen My parser (copy)')
  assert t.locator('.benchTabs span').count()==3
  t.goto(url+'tools/percentage-calculator/')
  t.fill('#pct','10');t.fill('#amount','0.07')
  t.click('#work .action')
  assert t.inner_text('output')=='0.007'
  t.goto(url+'tools/image-resizer/')
  transparent=io.BytesIO()
  Image.new('RGBA',(2,2),(10,20,30,0)).save(transparent,format='PNG')
  t.set_input_files('#work input[type=file]',dict(name='alpha.png',mimeType='image/png',buffer=transparent.getvalue()))
  t.click('#work .action')
  with t.expect_download() as out171:t.click('#result a')
  with Image.open(out171.value.path()) as img:
   assert img.convert('RGBA').getpixel((0,0))[3]==0
  assert not errors,errors
  t=b.new_page(viewport={'width':1360,'height':848},reduced_motion='reduce',service_workers='block')
  t.on('pageerror',lambda e:errors.append(str(e.stack or e)))
  t.set_default_timeout(12000)
  t.goto(url)
  assert not t.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/workbench.js'))")
  t.click('.quick172')
  t.wait_for_selector('.picker8 input')
  t.keyboard.press('Escape')
  t.goto(url+'#folders')
  toggle=t.get_by_label('Toggle Browse folders',exact=True)
  toggle.click()
  t.reload()
  assert toggle.get_attribute('aria-expanded')=='false'
  toggle.click()
  t.goto(url+'#workspace')
  t.click('#brOptions')
  t.set_input_files('.sessions input[type=file]',dict(name='set.json',mimeType='application/json',buffer=b'[{"title":"QA tools","ids":["json-formatter"]}]'))
  t.wait_for_selector('.sessions section button:has-text("QA tools")')
  with t.expect_download() as data172:t.get_by_text('Export collections',exact=True).click()
  import json
  assert json.loads(data172.value.path().read_text())[0]['ids']==['json-formatter']
  t.goto(url+'tools/json-formatter/')
  t.fill('#work textarea','{"record":{"StageName":"New"}}')
  t.click('#work .action')
  t.click('#tree17 > summary')
  t.fill('#tree17 input','stagename')
  assert 'record' in t.locator('#tree17 input + div button').first.inner_text()
  t.goto(url+'tools/text-compare/')
  t.fill('.texts9 textarea','old 42')
  t.fill('#other','old 43')
  t.click('#work .action')
  assert t.locator('.diff9 mark').all_text_contents()==['2','3']
  t.goto(url+'tools/regex-tester/')
  t.fill('#pattern','(ab)')
  t.fill('#work textarea','xab')
  t.wait_for_selector('.matches172 mark')
  assert t.inner_text('.matches172 mark')=='ab' and 'Group 1 = ab' in t.inner_text('output')
  t.goto(url+'tools/code-editor/')
  t.get_by_text('Find & replace',exact=True).click()
  t.fill('#work textarea','one one')
  t.get_by_label('Find literal text').fill('one')
  t.get_by_label('Replacement text').fill('$&')
  t.get_by_text('Replace all',exact=True).click()
  assert t.input_value('#work textarea')=='$& $&'
  t.goto(url+'tools/percentage-calculator/')
  t.click('.results172 summary')
  t.fill('#pct','25')
  t.click('#work .action')
  t.fill('#pct','5')
  t.locator('.results172 button:has-text("25 · 200")').click()
  assert t.input_value('#pct')=='25'
  t.goto(url+'tools/apex-test-data-generator/')
  t.fill('textarea','[{"Name":"A"},{"Id":null}]')
  t.get_by_text('Extract field API names',exact=True).click()
  assert t.inner_text('output')=='Name, Id'
  t.goto(url+'tools/qr-generator/')
  t.fill('#work textarea','ToolCut')
  t.select_option('#qrFormat172','SVG')
  t.click('#work .action')
  with t.expect_download() as svg172:t.click('#result a')
  assert ET.parse(svg172.value.path()).getroot().tag.endswith('svg')
  assert not errors,errors
  t.goto(url)
  t.click('.release173 a:first-child')
  t.click('.compare173 button')
  assert t.evaluate('releases17[0][0]') in t.inner_text('.compare173 div')
  t.goto(url+'#home')
  t.fill('#search','reduce photo size to 100 KB')
  t.press('#search','Enter')
  t.wait_for_selector('#target173')
  assert t.input_value('#target173')=='100'
  t.set_input_files('#work input[type=file]',dict(name='sample.png',mimeType='image/png',buffer=transparent.getvalue()))
  t.click('#work .action')
  t.wait_for_selector('#download[href]')
  assert t.evaluate("fetch(document.querySelector('#download').href).then(r=>r.blob()).then(b=>b.size<=102400)")
  t.goto(url+'tools/json-formatter/')
  t.fill('#work textarea','{"name":3}')
  t.click('.review173 summary')
  t.fill('.review173 textarea','{"properties":{"name":{"type":"string"}}}')
  t.get_by_text('Check schema',exact=True).click()
  assert 'expected string' in t.inner_text('output')
  t.fill('.review173 textarea','{"name":4}')
  t.get_by_text('Compare JSON',exact=True).click()
  assert t.locator('.diff9 mark').count()==2
  t.goto(url+'tools/flow-map/')
  t.get_by_text('Compare Flow XML',exact=True).click()
  t.fill('#nextFlow','<Flow><assignments><name>NewStep</name></assignments></Flow>')
  t.get_by_text('Compare versions',exact=True).click()
  assert 'Added assignments / NewStep' in t.inner_text('output')
  assert 'NewStep' in t.inner_text('.extension5 .diff9')
  t.goto(url+'tools/text-compare/')
  t.fill('.texts9 textarea','A test and final point')
  t.fill('#other','A sample and new point')
  t.check('#word173')
  assert t.locator('.diff9 mark').count()==4
  t.get_by_text('Next change',exact=True).click()
  assert 'Change 1 of 1' in t.inner_text('.review173')
  assert not errors,errors
  t=b.new_page(viewport={'width':1370,'height':900},reduced_motion='reduce',service_workers='block')
  t.set_default_timeout(12000)
  t.on('pageerror',lambda e:errors.append(str(e.stack or e)))
  t.goto(url)
  t.keyboard.press('Control+k')
  t.fill('.picker8 input','10 km to m')
  assert t.inner_text('.picker8 section a:first-child span')=='10000 m',t.inner_text('.picker8 section')
  t.keyboard.press('Escape')
  t.wait_for_selector(".picker8",state="detached")
  t.click('.hub18 a[href="#desktop"]')
  t.wait_for_selector('.window18 iframe')
  assert t.locator('.window18').count()==2
  t.get_by_role('button',name='Save snapshot',exact=True).click()
  t.get_by_label('Minimize JSON Formatter').click()
  assert t.locator('.window18:visible').count()==1
  t.locator('.task18 button').first.click()
  t.get_by_label('Close Code Editor').click()
  t.get_by_text('Reopen closed',exact=True).click()
  t.get_by_text('Tile windows',exact=True).click()
  assert t.locator('.window18:visible').count()==2
  t.reload()
  t.wait_for_selector('.window18')
  assert t.locator('.window18').count()==2
  for screen in ['studios','personalize','tour','challenges','desktop']:
   t.goto(url+'#'+screen)
   t.wait_for_selector('.'+screen+'18 h1')
   for width in [360,768,1280]:
    t.set_viewport_size({'width':width,'height':840})
    assert t.evaluate("document.documentElement.scrollWidth<=innerWidth"),(screen,width)
  t.goto(url+'#personalize')
  t.locator('.personalize18 label').filter(has_text="Pattern").locator("select").select_option("Dots")
  assert t.evaluate("document.body.dataset.pattern==='Dots'")
  t.goto(url+'#files')
  t.set_input_files('[aria-label="Add files"]',[dict(name=n,mimeType='text/plain',buffer=b'same') for n in ['a.txt','b.txt']])
  t.click('.extra18 summary')
  t.get_by_text('Find duplicates',exact=True).click()
  t.wait_for_function("document.querySelector('.extra18 pre').textContent.includes('a.txt = b.txt')")
  t.get_by_text('Move to bin',exact=True).click()
  assert t.locator('.entries17 label').count()==0
  t.get_by_text('Restore last batch',exact=True).click()
  assert t.locator('.entries17 label').count()==2
  t.goto(url+'tools/json-formatter/')
  t.fill('#work textarea','{"price":2}')
  t.click('.extra18 summary')
  t.fill('.extra18 input','$.price')
  t.get_by_text('Look up',exact=True).click()
  t.fill('.extra18 textarea','3')
  t.get_by_text('Apply edit',exact=True).click()
  assert json.loads(t.locator('#work textarea').first.input_value())=={'price':3}
  t.goto(url+'tools/text-compare/')
  t.fill('.texts9 textarea','left')
  t.fill('#other','right')
  t.click('.extra18 summary')
  t.get_by_text('Use right line',exact=True).click()
  assert t.locator('.texts9 textarea').first.input_value()=='right'
  t.goto(url+'tools/workflow-builder/')
  t.get_by_text('Record steps',exact=True).click()
  t.get_by_text('Finish recording',exact=True).click()
  t.get_by_text('Replay steps',exact=True).click()
  t.wait_for_selector('#result a')
  assert not errors, errors
  t.goto(url+'#personalize')
  t.get_by_text('Password-protected backup',exact=True).click()
  t.get_by_label('Backup passphrase').fill('sample for test only')
  with t.expect_download() as enc18:t.get_by_text('Encrypt & download',exact=True).click()
  assert enc18.value.path().read_bytes()[:4]==b'TC18'
  t.goto(url+'#files')
  zipped=io.BytesIO()
  with zipfile.ZipFile(zipped,'w') as archive:archive.writestr('sub/readme.txt','sample')
  t.set_input_files('[aria-label="Add files"]',dict(name='test.zip',mimeType='application/zip',buffer=zipped.getvalue()))
  t.click('.extra18 summary')
  t.get_by_text('Extract ZIP',exact=True).click()
  t.wait_for_selector('.entries17 label:has-text("readme.txt")')
  t.goto(url+'tools/image-compressor/')
  t.fill('#target173','50')
  t.get_by_text('Batch target size',exact=True).click()
  t.set_input_files('[aria-label="Batch images"]',[dict(name='img.png',mimeType='image/png',buffer=transparent.getvalue())])
  with t.expect_download() as out18:t.get_by_text('Compress batch to ZIP',exact=True).click()
  with zipfile.ZipFile(out18.value.path()) as archive:
   assert len(archive.read('image-1.jpg'))<=51200
  assert not errors,errors
  b.close()
