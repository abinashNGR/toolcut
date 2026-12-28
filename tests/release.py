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
 b=p.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'],executable_path=os.getenv('CHROMIUM'))
 t=b.new_page(service_workers='block',viewport={'width':1400,'height':1000})
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 t.set_default_timeout(30000)
 t.goto(url)
 import tempfile,fitz,zipfile
 from PIL import Image,ImageDraw,ImageFont
 from urllib.parse import urlparse
 import mimetypes
 # An optional npm cache mirrors the same pinned libraries for network-isolated CI.
 if os.getenv('NPM_MIRROR'):
  def mirror(route):
   key=urlparse(route.request.url).path.split('/npm/')[1]
   path=Path(os.getenv('NPM_MIRROR'))/key
   if not path.is_file():print('Missing asset',path);route.abort();return
   route.fulfill(body=path.read_bytes(),content_type=mimetypes.guess_type(str(path))[0] or 'application/octet-stream',headers={'Access-Control-Allow-Origin':'*'})
  t.context.route('https://cdn.jsdelivr.net/npm/**',mirror)
 t.set_default_timeout(90000)
 import subprocess,wave
 def visit(name,section='tools'):
  print(name,flush=True)
  t.goto(url+section+'/'+name+'/')
  t.wait_for_selector('#work')
 def hit(label):t.get_by_role('button',name=label,exact=True).click()
 def result():return t.inner_text('output')
 def download():
  t.wait_for_function("document.querySelector('#result a') || !document.querySelector('#work .action').disabled")
  assert t.locator('#result a').count(),(result(),errors)
  with t.expect_download() as d:t.locator('#result a').first.click()
  return d.value.path()
 def upload(f):t.locator('#work input[type=file]').first.set_input_files(f)
 def run(name,f,label='Create'):
  visit(name);upload(f);hit(label);return download()
 with tempfile.TemporaryDirectory() as td:
  tmp=Path(td);pdf=tmp/'sample.pdf';im=tmp/'photo.png';sound=tmp/'test.wav';movie=tmp/'test.webm'
  doc=fitz.open();doc.new_page().insert_text((40,80),'TOOLCUT SAMPLE',fontsize=24);doc.save(pdf);doc.close()
  Image.new('RGB',(310,240),'green').save(im)
  with wave.open(str(sound),'wb') as w:
   w.setparams((2,2,44100,0,'NONE',''));w.writeframes(b'\x11\x22\x33\x44'*44100)
  subprocess.run(['ffmpeg','-loglevel','error','-f','lavfi','-i','testsrc2=size=256x144:rate=15','-t','1.5','-c:v','libvpx','-threads','1',str(movie)],check=True)
  for name in ['audio-cutter','wav-converter','audio-normalizer','reverse-audio','mono-mixer']:
   with wave.open(str(run(name,sound,'Convert'))) as w:assert w.getnframes()==w.getframerate() and w.getnchannels()==(1 if name=='mono-mixer' else 2)
  for name in ['video-frame','video-to-gif','video-compressor','video-trimmer']:
   path=run(name,movie)
   if name=='video-to-gif':assert Image.open(path).n_frames>2
   elif name=='video-frame':assert Image.open(path).size==(256,144)
   else:subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(path),'-f','null','-'],check=True)
  for name in ['voice-recorder','screen-recorder']:
   visit(name)
   t.evaluate("""() => {navigator.mediaDevices.getDisplayMedia=async()=>{const c=document.createElement('canvas');const g=c.getContext('2d');setInterval(()=>{g.fillStyle='red';g.fillRect(1,1,5,5)},30);return c.captureStream(15)}}""")
   hit('Start');t.wait_for_function("document.querySelector('output').textContent.includes('Recording…')");t.wait_for_timeout(700);hit('Stop')
   with t.expect_download() as d:t.locator('#recording a').click()
   assert d.value.path().stat().st_size>0
  for name in ['object-patch','background-replacement']:
   assert Image.open(run(name,im)).size==(310,240)
  with zipfile.ZipFile(run('image-workflow',[im,im],'Process')) as z:assert len(z.namelist())==2
  t.select_option('#destination','PDF');hit('Process')
  with fitz.open(stream=download().read_bytes(),filetype='pdf') as d:assert len(d)==2
  for tool in ['image-converter','image-watermark','flip-image','photo-adjustments','pixel-art-maker','photo-filters','photo-enhancer','meme-generator','screenshot-beautifier']:
   visit(tool);upload(im);t.locator('#work .action').first.click()
   with Image.open(download()) as picture:
    assert picture.width>0 and picture.height>0,tool
    picture.verify()
  for tool,entry in [('pdf-to-word','word/document.xml'),('pdf-to-excel','xl/worksheets/sheet1.xml')]:
   with zipfile.ZipFile(run(tool,pdf,'Convert')) as z:assert entry in z.namelist()
  assert Image.open(run('pdf-to-jpg',pdf,'Export JPG')).format=='JPEG'
  with fitz.open(stream=run('pdf-compressor',pdf,'Compress').read_bytes(),filetype='pdf') as compressed:assert len(compressed)==1
  visit('social-quote-card');hit('Create')
  assert Image.open(download()).size==(1080,1080)
  visit('qr-generator');t.fill('textarea','toolcut');t.select_option('#scale9','12')
  t.fill('#ink9','#19254e');upload(im);t.locator('#work .action').first.click()
  with t.expect_download() as d:t.locator('#result a').first.click()
  qr=tmp/'qr.png';d.value.save_as(qr)
  assert Image.open(qr).size==(348,348)
  visit('qr-scanner');upload(qr);hit('Read');t.wait_for_function("document.querySelector('output').textContent==='toolcut'")
  with zipfile.ZipFile(run('pdf-to-powerpoint',pdf)) as z:assert 'ppt/slides/slide1.xml' in z.namelist()
  assert 'TOOLCUT' in run('scanned-pdf-ocr',pdf).read_text().upper()
  for name,ext in [('compare-pdfs','pdf'),('compare-word','docx'),('compare-excel','xlsx')]:
   f=pdf
   if ext!='pdf':
    f=tmp/('file.'+ext)
    with zipfile.ZipFile(f,'w') as z:
     z.writestr('word/document.xml','<doc><p><t>Value</t></p></doc>');z.writestr('xl/worksheets/sheet1.xml','<sheet><c r="A1"><v>2</v></c></sheet>')
   visit(name);upload([f,f]);hit('Compare');t.wait_for_function("document.querySelector('output').textContent.includes('No differences')")
  csv=tmp/'input.csv';csv.write_text('a,b\n1,2')
  visit('csv-editor');upload(csv);hit('Load');t.locator('#sheet input').last.fill('3')
  with t.expect_download() as d:hit('Export CSV')
  assert '1,3' in d.value.path().read_text()
  csv.write_text('a,b\n1,ab\n1,ab\n2,abc')
  upload(csv);hit('Load');t.wait_for_selector('#sheet input');hit('Remove duplicates')
  assert t.locator('#sheet input').count()==6
  t.get_by_text('Bulk edits',exact=True).click()
  t.fill('#findCsv9','ab');t.fill('#replaceCsv9','z');hit('Replace all')
  assert t.locator('#sheet input').last.input_value()=='zc'
  invalid=tmp/'bad.csv' ;invalid.write_text('name,value\n"unclosed,4')
  upload(invalid)
  export=t.get_by_role('button',name='Export CSV',exact=True)
  assert export.is_disabled() and not t.locator('#sheet input').count()
  hit('Load');t.wait_for_function("document.querySelector('output').textContent.includes('valid CSV')")
  assert export.is_disabled() and not t.locator('#sheet input').count()
  upload(csv);hit('Load');t.wait_for_selector('#sheet input');assert export.is_enabled()
  a,b=tmp/'formula.xlsx',tmp/'constant.xlsx'
  for path,cell in [(a,'<f>2</f><v>2</v>'),(b,'<v>22</v>')]:
   with zipfile.ZipFile(path,'w') as z:
    z.writestr('xl/worksheets/sheet1.xml','<worksheet><sheetData><row><c r="A1">'+cell+'</c></row></sheetData></worksheet>')
  visit('compare-excel');upload([a,b]);hit('Compare')
  t.wait_for_function("!document.querySelector('#work .action').disabled")
  assert 'A1' in result() and 'cached 2' in result() and '→ 22' in result(),result()
  with zipfile.ZipFile(a,'a') as z:
   z.writestr('xl/worksheets/sheet2.xml','<worksheet><c r="B2"><v>900</v></c></worksheet>')
  upload(a);t.get_by_text('Explore a workbook',exact=True).click();hit('List sheets')
  t.wait_for_selector('#work details pre:not(:empty)')
  t.get_by_role('combobox',name='Worksheet',exact=True).select_option(index=1,timeout=8000)
  t.wait_for_function("document.querySelector('#work details pre').innerText.includes('900')")
  import io
  alpha=tmp/'alpha.png';Image.new('RGBA',(400,240),(30,60,90,0)).save(alpha)
  visit('image-workflow');upload(alpha);t.get_by_label('Compress JPEG').uncheck()
  t.fill('#width','200');hit('Process')
  with zipfile.ZipFile(download()) as z:
   processed=Image.open(io.BytesIO(z.read(z.namelist()[0])))
   assert processed.size==(200,120) and processed.convert('RGBA').getpixel((0,0))[3]==0
  upload(im);assert not t.locator('#result a').count()
  visit('bulk-image-compressor')
  upload([im]*25)
  t.evaluate("""() => {document.querySelector('#work .action').click();document.querySelector('#result button').click()}""")
  assert not t.locator('#result a, #result progress').count()
  upload([im]*8);hit('Compress')
  with zipfile.ZipFile(download()) as z:
   assert len(z.namelist())==8
   for key in z.namelist():Image.open(io.BytesIO(z.read(key))).verify()
  assert not errors,errors

  for kind,source in [('Documents',pdf),('Images',im)]:
   visit('workflow-builder');t.select_option('#kind',label=kind)
   if kind=='Images':t.locator('#steps button',has_text='Remove').first.click()
   upload([source,source]);hit('Run workflow');t.wait_for_selector('#result a')
   with fitz.open(download()) as doc:assert len(doc)==2
  visit('pdf-desk');upload(pdf)
  t.wait_for_function("document.querySelector('output').innerText.includes('Page 1')")
  t.click('#work canvas')
  with t.expect_download() as d:hit('Save PDF')
  with fitz.open(d.value.path()) as doc:assert 'Reviewed' in doc[0].get_text()
  t.select_option('#mark','Freehand')
  canvas=t.locator('#work canvas')
  canvas.evaluate("c=>c.scrollIntoView({block:'center'})")
  box=canvas.bounding_box();x=box['x']+box['width']*.25;y=box['y']+box['height']*.4
  t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+80,y,steps=8);t.mouse.up()
  with t.expect_download() as d:hit('Save PDF')
  with fitz.open(d.value.path()) as doc:
   page=doc[0]
   assert page.get_images() and not page.get_text()
   assert min(page.get_pixmap(clip=fitz.Rect(145,330,165,345)).samples)<180
  for name in ['design-canvas','layered-image-editor']:
   visit(name)
   if name=='layered-image-editor':
    upload(im);t.wait_for_selector('#layers option',state='attached')
   with t.expect_download() as d:hit('Save PNG')
   Image.open(d.value.path()).verify()
   if name=='layered-image-editor':
    surface=t.locator('#work canvas')
    for mode in ['Draw','Crop export']:
     t.select_option('#pointer10',mode)
     surface.evaluate("c=>c.scrollIntoView({block:'center',behavior:'instant'})")
     rect=surface.bounding_box()
     t.mouse.move(rect['x']+rect['width']*.25,rect['y']+rect['height']*.25)
     t.mouse.down()
     t.mouse.move(rect['x']+rect['width']*.75,rect['y']+rect['height']*.75,steps=6)
     t.mouse.up()
    assert t.locator('#layers option').count()==2
    with t.expect_download() as d:hit('Save PNG')
    w,h=Image.open(d.value.path()).size
    assert abs(w-540)<10 and abs(h-360)<10,(w,h)
  visit('audio-cutter');upload(sound)
  t.wait_for_selector('#wave10');t.fill('#gain10','0');t.fill('#lengthSec','0.5');hit('Convert')
  with wave.open(str(download())) as w:
   assert w.getnframes()==w.getframerate()//2 and not any(w.readframes(100))
  visit('video-timeline');upload([movie,movie])
  t.wait_for_function("document.querySelector('video').readyState>=2")
  t.fill('#caption10','Clip one');hit('Add clip')
  t.select_option('#source10',index=1)
  t.wait_for_function("document.querySelector('video').readyState>=2")
  t.fill('#caption10','Clip two');hit('Add clip')
  assert t.locator('#ranges li').count()==2
  with t.expect_download() as d:hit('Export WebM')
  subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(d.value.path()),'-f','null','-'],check=True)
  assert d.value.path().stat().st_size>100
  assert not errors,errors
  visit('pdf-desk');upload(pdf)
  t.wait_for_function("document.querySelector('output').innerText.includes('Page 1')")
  t.select_option('#mark','Redact');t.click('#work details summary')
  t.fill('#width5','250');t.fill('#height5','60')
  t.locator('#work canvas').evaluate("c=>{let r=c.getBoundingClientRect();c.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*0.04,clientY:r.top+r.height*0.12,bubbles:true}))}")
  t.wait_for_function("document.querySelector('output').innerText.includes('1 annotations')")
  with t.expect_download() as d:hit('Save PDF')
  with fitz.open(d.value.path()) as doc:
   assert not doc[0].get_text() and len(doc[0].get_images())==1
   assert max(doc[0].get_pixmap().pixel(60,75))<10
  visit('layered-image-editor');upload(im);hit('Document scanner');hit('Process scan')
  t.wait_for_selector('.extension5 canvas')
  with t.expect_download() as d:hit('Save scan')
  assert Image.open(d.value.path()).size==(298,230)
  for name in ['resume-builder','invoice-generator']:
   visit(name)
   if name=='invoice-generator':
    upload(im);t.fill('#company6','Test shop')
    hit('Save invoice settings locally');t.fill('#company6','Changed')
    hit('Restore invoice settings');assert t.input_value('#company6')=='Test shop'
   else:t.select_option('#template5','Slate')
   with t.expect_download() as d:hit('Download PDF')
   with fitz.open(d.value.path()) as doc:assert len(doc)==1
  assert not errors,errors
  t.goto(url+'#studio/PDF');t.locator('#inputs6 input[type=file]').set_input_files(pdf)
  t.wait_for_selector('.pages6 canvas')
  t.check('.pages6 input');hit('Rotate selected')
  with t.expect_download() as d:hit('Export PDF')
  with fitz.open(d.value.path()) as doc:assert doc[0].rotation==90
  hit('Crop selected')
  with t.expect_download() as d:hit('Export PDF')
  with fitz.open(d.value.path()) as doc:assert abs(doc[0].cropbox.width-535.5)<1
  t.locator('#inputs6 input[type=file]').set_input_files([pdf,pdf])
  t.wait_for_function("document.querySelectorAll('.pages6 canvas').length===2")
  with t.expect_download() as d:hit('Export PDF')
  with fitz.open(d.value.path()) as doc:assert len(doc)==2
  hit('Compare pages')
  t.wait_for_function("document.querySelectorAll('.compare12 canvas').length===2")
  assert t.evaluate("[...document.querySelectorAll('.compare12 canvas')].every(c=>c.width>500 && c.height>500)")
  hit('Compare text')
  t.wait_for_function("document.querySelector('output').textContent.includes('No text differences')")
  t.locator('.pages6 input').last.check()
  with t.expect_download() as d:hit('Extract selected')
  with fitz.open(d.value.path()) as doc:assert len(doc)==1 and 'TOOLCUT' in doc[0].get_text()
  hit('Annotate and sign')
  try:
   t.wait_for_function("""document.querySelector('iframe[title="PDF Desk"]')?.contentDocument?.querySelector('output')?.innerText.includes('Page 1 / 2')""",timeout=20000)
  except Exception:
   print(t.url,errors,t.locator('body').inner_text()[-400:],flush=True)
   for frame in t.frames[1:]:
    print(frame.url,frame.evaluate("""() => [document.querySelector('output')?.textContent,document.querySelector('#work input[type=file]')?.files?.length]"""),flush=True)
   raise
  t.goto(url+'#studio/Image');t.locator('#inputs6 input[type=file]').first.set_input_files(im)
  t.wait_for_function("document.querySelector('#preview6 canvas')?.width===310")
  t.fill('#water6','ToolCut')
  with t.expect_download() as d:hit('Export PNG')
  assert Image.open(d.value.path()).size==(310,240)
  t.select_option('#ratio9','1:1');hit('Center crop')
  with t.expect_download() as d:hit('Export PNG')
  assert Image.open(d.value.path()).size==(240,240)
  t.goto(url+'#studio/SQL');hit('Run')
  t.wait_for_function("document.querySelector('.lab6 output').textContent.includes('ToolCut')",timeout=25000)
  assert not errors,errors

  with t.expect_download() as resultCsv:hit('Export CSV')
  assert 'ToolCut' in resultCsv.value.path().read_text()
  assert t.get_by_label('SQL history').locator('option').count()>=2
  visit('image-compressor');upload(im);hit('Compress to JPEG')
  t.wait_for_selector('#compare7 img')
  assert t.evaluate("document.querySelectorAll('#compare7 img').length===2")
  visit('pdf-desk');upload(pdf)
  t.wait_for_function("document.querySelector('output').innerText.includes('Page 1')")
  t.select_option('#mark','Text field');t.fill('#caption','Customer');t.click('#work canvas')
  t.wait_for_function("document.querySelector('output').innerText.includes('1 annotations')")
  with t.expect_download() as d:hit('Save PDF')
  formFile=tmp/'form.pdf';d.value.save_as(formFile)
  upload(formFile);t.wait_for_function("document.querySelector('output').innerText.includes('Page 1')");hit('Load form fields');t.fill('.fields7 input','Ada')
  with t.expect_download() as d:hit('Save PDF')
  with fitz.open(d.value.path()) as doc:
   page=doc[0];assert next(page.widgets()).field_value=='Ada'
  assert not errors,errors
