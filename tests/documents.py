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
 with tempfile.TemporaryDirectory() as tmp:
  tmp=Path(tmp);pdf=tmp/'record.pdf';png=tmp/'sample.png'
  d=fitz.open();page=d.new_page();page.insert_text((50,50),'Sample record 123');d.save(pdf);d.close()
  im=Image.new('RGB',(600,400),'white');ImageDraw.Draw(im).text((30,80),'TOOL CUT',font=ImageFont.truetype('DejaVuSans.ttf',70),fill='black');im.save(png)
  media=t.evaluate("tools.filter(i=>['PDF','Images'].includes(categoryFor(i))&&i[6]==='documents').map(slug)")
  assert len(media)==16
  for slug in media:
   print('Testing',slug,flush=True);t.goto(url+'tools/'+slug+'/')
   t.locator('input[type=file]').first.set_input_files(pdf if slug.startswith('pdf-') else png)
   if slug=='pdf-signature':t.set_input_files('#sig',png)
   if slug=='image-comparison':t.set_input_files('#after',png)
   t.locator('#work .action').first.click()
   t.wait_for_function("!document.querySelector('#work .action').disabled")
   result=t.inner_text('output')
   if slug=='pdf-viewer':assert t.locator('#sheet canvas').count(),result
   elif slug=='pdf-text-extractor':
    assert 'record 123' in result,result
    t.click('.send15')
    t.wait_for_function("""()=>document.querySelector('iframe[title="Word Counter"]')?.contentDocument?.querySelector('output')?.textContent.includes('3 words')""",timeout=12000)
   elif slug=='image-to-base64':assert result.startswith('data:image/png'),result
   elif slug=='image-to-text':assert 'TOOL' in result.upper(),result
   else:
    assert t.locator('#result a').count(),result
    with t.expect_download() as dl:t.click('#result a')
    dest=tmp/dl.value.suggested_filename;dl.value.save_as(dest)
    if dest.suffix in ['.xlsx','.docx','.zip']:
     with zipfile.ZipFile(dest) as archive:
      assert not archive.testzip()
      if dest.suffix!='.zip':
       parts=[archive.read(n) for n in archive.namelist() if n.endswith('.xml')]
       for part in parts:ET.fromstring(part)
       assert any(b'record 123' in p for p in parts)
    elif dest.suffix=='.pdf':
     with fitz.open(dest) as out:
      assert len(out)==1
      if slug=='pdf-signature':assert out[0].get_images()
      if slug=='pdf-annotation':assert 'Checked' in out[0].get_text()
    else:
     with Image.open(dest) as img:
      img.load();assert img.width>0
      if slug=='ai-background-remover':assert img.mode=='RGBA' and img.getextrema()[3][0]<255
 print('Document tests',errors);assert not errors,errors
