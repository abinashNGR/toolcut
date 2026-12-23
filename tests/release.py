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
  visit('qr-generator');t.fill('textarea','toolcut');t.locator('#work .action').first.click()
  with t.expect_download() as d:t.locator('#result a').first.click()
  qr=tmp/'qr.png';d.value.save_as(qr)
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
  assert not errors,errors

