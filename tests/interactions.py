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
 t.set_default_timeout(30000)
 def visit(slug,section='tools'):
  t.goto(url+section+'/'+slug+'/')
  t.wait_for_selector('#work')
 def hit(name):
  t.get_by_role('button',name=name,exact=True).click()
 def out():return t.inner_text('output')
 for slug,data,expected in [
  ('json-formatter','{"test":1}','"test": 1'),('xml-formatter','<a><b/></a>','  <b/>'),
  ('word-counter','a b','2 words'),('case-converter','ToolCut','TOOLCUT'),
  ('base64-converter','abc','YWJj'),('random-picker','only','only'),
  ('url-encoder','a b','a%20b'),('jwt-decoder','e30.e30.test','Payload'),
  ('apex-string-generator',"O'Neil","O\\'Neil"),('regex-tester','x123','123'),
  ('soql-in-list',"A\nB\nA","IN ('A', 'B')"),('json-path-explorer','{"a":[2]}','$["a"][0] = 2'),
  ('custom-field-name-builder','Current Status','Current_Status__c'),
  ('http-headers-to-json','Host: test','"host"'),('weighted-average','20,1\n40,3','35'),
  ('anagram-checker','listen\nsilent','Anagrams'),('unix-permissions','755','rwx'),
  ('json-to-typescript','{"a":3}','"a": number'),('markdown-table-maker','A\tB\nx\ty','| --- | --- |'),
  ('salesforce-id-extractor','ID 001A000010khO8J','001A000010khO8J'),
  ('apex-log-viewer','a|USER_DEBUG|b','USER_DEBUG'),('paragraph-formatter','a\nb','a b'),
  ('email-list-extractor','Text a@example.org','a@example.org'),('url-extractor','go https://example.org','https://example.org'),
  ('list-comparison','abc','First only'),('soql-builder',None,'FROM Opportunity'),
  ('percentage-calculator',None,'30'),('emi-calculator',None,'10,379.18'),
  ('sip-calculator',None,'4,12,431.83'),('gst-calculator',None,'1,180'),
  ('discount-calculator',None,'1,200'),('bmi-calculator',None,'22.86')]:
  visit(slug)
  if data:t.locator('textarea').first.fill(data)
  if slug!='word-counter':t.locator('#work .action').first.click()
  if slug=='regex-tester':t.wait_for_function("document.querySelector('output').textContent.length>0")
  assert expected in out(),(slug,out())
 print('Text and calculator checks passed')
 visit('business-days');t.fill('#begin','2026-12-21');t.fill('#until','2026-12-27');hit('Count');assert out()=='5 working days'
 visit('salesforce-id-converter');t.fill('#sf','001A000010khO8J');hit('Convert');assert len(out())==18
 t.fill('#sf',out());hit('Convert');assert out()=='001A000010khO8J'
 visit('notes');t.fill('textarea','Saved note');t.reload();assert t.input_value('textarea')=='Saved note'
 visit('password-generator');assert len(out())==16
 visit('uuid-generator');hit('Generate');assert len(out())==36
 t.goto(url)
 saved=t.locator('.save').first.get_attribute('data-id')
 t.locator('.save').first.click();t.click('nav [href="#favorites"]')
 t.wait_for_selector('main h2:text-is("Favorites")')
 assert t.locator('.save').first.get_attribute('data-id')==saved
 assert t.locator('article').count()==1
 hit('Toggle dark mode');t.reload();assert t.evaluate("document.body.classList.contains('dark')")
 hit('Toggle dark mode')
 t.click('nav [href="#games"]');t.wait_for_selector('.preview')
 assert t.locator('article').count()==t.evaluate('games.length')
 t.click('[href="#games/3D"]');t.wait_for_function("document.querySelectorAll('article').length===games.filter(x=>x[0].includes('3D')).length")
 for mode,count in [('Two-players',7),('Solo',30)]:
  t.click(f'[href="#games/{mode}"]')
  t.wait_for_function(f"document.querySelectorAll('article').length==={count}")
  for game in ['chess','tic-tac-toe','connect-four']:
   assert t.locator(f'article a[href="games/{game}/"]').count()
  assert t.locator('article a[href="games/paddle-duel/"]').count()==1
 visit('execution-waterfall');hit('Analyze')
 assert 'p95' in t.inner_text('.metrics12') and 'SOQL' in t.inner_text('.metrics12')
 visit('last-lantern','games')
 for _ in range(7):hit('Take 3')
 assert 'wins' in out()
 visit('flash-faceoff','games');hit('Start round');t.keyboard.press('a');assert 'Player 2' in out()
 visit('paddle-duel','games');hit('Start / Pause');t.keyboard.press('s');hit('Start / Pause');assert 'Paused' in out()
 visit('tower-flip-3d','games');hit('Start / Pause');hit('Drop');hit('Start / Pause');assert 'Paused' in out()
 visit('skyway-3d','games');hit('Start / Pause');t.keyboard.press('ArrowRight');hit('Start / Pause');assert 'Paused' in out()
 visit('tic-tac-toe','games')
 for i in [0,3,1,4,2]:t.locator('.cell').nth(i).click()
 assert 'wins' in out()
 visit('connect-four','games')
 for i in [0,1,0,1,0,1,0]:t.locator('.connect button').nth(i).click()
 assert 'wins' in out()
 t.reload();t.select_option("#rival8",index=2);t.locator(".connect button").first.click()
 assert t.evaluate("read('round8',{}).moves.join()")=="0,3"
 t.reload();assert t.locator(".connect button[style]").count()==2
 t.get_by_role("button",name="Restart",exact=True).click()
 visit('memory-match','games')
 t.locator('.cell').first.click();assert t.locator('.cell').first.inner_text()!='?'
 visit('number-puzzle','games')
 blank=t.locator('.cell').all_text_contents().index('')
 t.locator('.cell').nth(blank+1 if blank%3<2 else blank-1).click()
 assert '1 moves' in out()
 visit('typing-speed-test','games');t.fill('#work textarea','Hello');assert 'accuracy' in out()
 visit('word-scramble','games');hit('Reveal');t.fill('#guess',out());hit('Check');assert 'Correct' in out()
 for game in ['fraction-trail','orbit-arithmetic','sequence-steps','binary-beacon','word-workshop']:
  visit(game,'games');hit('New round set');t.locator('.questChoices button').first.click()
  t.reload();assert t.locator('.questPanel progress').evaluate('e=>e.value')==1,game
 visit('text-compare');t.fill('#work textarea:first-child','A');t.fill('#other','B');hit('Compare')
 assert t.locator('.diff9 .different').count()==2 and 'Line 1' in out()
 for tool,sample,needle in [
  ('byte-counter','abc','3 bytes'),('unicode-inspector','A','U+0041'),
  ('css-minifier','a    b','a b'),('json-flatten',None,'/data/name'),
  ('formula-formatter','IF(TRUE,1,0)','IF'),('record-factory',None,'Sample 5'),
  ('apex-test-data-generator',None,'Test loan'),('soql-relationship-map',None,'Account'),
  ('salesforce-interview-lab',None,'Batch Apex'),('action-item-extractor',None,'Send quote'),
  ('text-redactor',None,'[email]'),('meeting-minutes',None,'Ship Friday'),('json-schema-draft',None,'properties'),
  ('quotation-generator',None,'QUOTATION'),('timetable-maker',None,'Maths'),
  ('decision-maker',None,'Option B · 13'),('meeting-agenda',None,'09:10'),('recipe-scaler',None,'375'),
  ('border-radius-designer',None,'border-radius:'),('box-shadow-designer',None,'box-shadow:'),
  ('button-designer',None,'padding:'),('fluid-type-designer',None,'clamp('),
  ('stripe-pattern-maker',None,'repeating-linear-gradient'),('text-shadow-designer',None,'text-shadow:'),
  ('caption-planner','News','News'),('color-picker',None,'rgb('),('gradient-generator',None,'linear-gradient'),
  ('contrast-checker',None,': 1'),('unit-converter',None,'0.001 km'),('work-hours',None,'8 hours'),
  ('team-generator','Ana\nBob\nEve\nZoe','Ana'),('spin-wheel','One','choices'),
  ('list-joiner','a\nb','a, b'),('html-entities','<a>','&lt;a&gt;'),
  ('duplicate-line-remover','hello\nhello','hello'),
  ('line-sorter','b\na','a\nb'),('text-reverser','ab','ba'),
  ('whitespace-cleaner',' a    b ','a b'),('reading-time','one two','seconds'),
  ('word-frequency','hello HELLO','hello × 2'),('palindrome-checker','Level','Palindrome'),
  ('line-numberer','ab','1. ab'),('initials-maker','John Doe','JD'),
  ('json-string-escaper','ab','"ab"'),('json-key-sorter','{"z":1,"a":2}','"a": 2'),
  ('json-lines-converter','[1,2]','1\n2'),('query-string-parser','?key=ABC','ABC'),
  ('json-pointer',None,'Ada'),('environment-to-json',None,'8000'),('sql-list-builder',None,'Alice'),
  ('url-batch-inspector',None,'example.org'),('soql-to-apex',None,'List<Account>'),
  ('anonymous-apex-builder',None,'Database.rollback'),('object-id-lookup',None,'Account'),
  ('apex-test-class-builder',None,'Calculator'),('trigger-framework',None,'Account'),
  ('lwc-record-form',None,'lightning-record'),('apex-http-integration',None,'callout:Loan_API'),
  ('formula-validator',None,'structure passed'),('soql-playground',None,'Lotus'),
  ('apex-loop-practice',None,'Integer total'),('hourly-rate',None,'708.33'),
  ('final-exam-target',None,'86'),('apex-formatter','class Demo { }','Demo'),
  ('id-prefix-finder','001A000010khO8J','Account'),
  ('debug-log-analyzer','12:00|USER_DEBUG|[1]|DEBUG|Sample','USER_DEBUG')]:
  visit(tool)
  if sample is not None:t.locator('#work textarea').first.fill(sample)
  t.locator('#work .action').first.click()
  assert needle in out(),(tool,out())
 visit('find-and-replace');t.fill('#work textarea','aba');t.fill('#find','a');t.fill('#replace','x')
 hit('Replace');assert out()=='xbx'
 for tool in ['payment-receipt','purchase-order','expense-claim','project-brief','delivery-note']:
  visit(tool);t.fill('#doc0','Example');hit('Preview');assert 'Example' in out(),tool
 visit('world-clock');assert 'Kolkata' in out() and len(out().splitlines())==7
 t.select_option('#clock9',index=1);assert 'am' in out().lower() or 'pm' in out().lower()
 visit('date-difference');t.fill('#start','2024-02-28');t.fill('#end','2024-03-01');hit('Calculate');assert '2 days' in out()
 visit('date-offset');t.fill('#start','2024-02-28');t.fill('#days','1');t.click('#work .action');assert '2024-02-29' in out()
 visit('coin-toss');hit('Flip');assert out().startswith(('Heads','Tails'))
 visit('dice-roller');t.click('#work .action');assert 2<=int(out().split('=')[-1])<=12
 visit('random-number-generator');t.click('#work .action');assert 1<=int(out())<=100
 visit('record-url-builder');t.fill('#rid','001A000010khO8J');hit('Build');assert '/001A000010khO8J/' in out()
 visit('deployment-checklist');t.locator('#tasks input').first.check();t.reload();assert t.locator('#tasks input').first.is_checked()
 visit('typing-practice');t.fill('#practice',t.locator('#work textarea').first.input_value());assert 'Complete!' in out()
 visit('rich-text-editor');t.fill('[contenteditable]','Example');hit('Use result');assert 'Example' in out()
 visit('shopping-list');t.fill('#entry','Apples');hit('Add');t.reload();assert 'Apples' in t.inner_text('#entries')
 visit('stopwatch');hit('Lap');assert t.locator('#work li').count()==1
 visit('to-do-list');t.fill('#task','Audit');t.press('#task','Enter');t.reload()
 assert 'Audit' in t.inner_text('#tasks')
 for tool in ['pomodoro','countdown']:
  visit(tool);t.locator('#work .action').first.click();assert ':' in out()
 visit('timestamp-converter');t.fill('#unix','0');hit('To local time');assert t.input_value('#local')
 print('Game and persistence checks passed',errors)
 assert not errors,errors
