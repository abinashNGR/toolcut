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
 import fitz,tempfile
 from PIL import Image,ImageDraw
 t.set_default_timeout(30000)
 with tempfile.TemporaryDirectory() as tmp:
  tmp=Path(tmp);pdf=tmp/'source.pdf';png=tmp/'sample.png'
  d=fitz.open()
  for i in range(3):
   page=d.new_page(width=500,height=620);page.insert_text((100,100),f'Page {i+1}')
  d.save(pdf);d.close()
  im=Image.new('RGB',(600,400),'white');ImageDraw.Draw(im).rectangle((250,100,380,340),fill='red');im.save(png)
  media=t.evaluate("tools.filter(i=>['PDF','Images'].includes(categoryFor(i))&&i[6]!=='documents').map(slug)")
  for slug in media:
   t.goto(url+'tools/'+slug+'/')
   pdfout=t.evaluate("categoryFor(items.find(i=>slug(i)===document.body.dataset.page))==='PDF'")
   f=pdf if pdfout and slug!='image-to-pdf' else png
   t.locator('[type=file]').first.set_input_files([f,f] if slug in ('merge-pdf','image-collage') else f)
   if slug=='pdf-image-overlay':t.set_input_files('#logoFile',png)
   if slug=='pdf-metadata-editor':t.fill('#titleText','Test title')
   if slug=='organize-pdf':t.fill('#pages','3,1-2,3')
   t.locator('#work .action').first.click()
   t.wait_for_function("document.querySelector('#result a, #download[href]') || document.querySelector('output').textContent.length>0 && !document.querySelector('#work .action').disabled")
   a=t.locator('#result a, #download[href]')
   assert a.count(),(slug,t.inner_text('output'))
   with t.expect_download() as dl:a.first.click()
   dest=tmp/(slug+('.pdf' if pdfout else '.png'));dl.value.save_as(dest)
   if pdfout:
    with fitz.open(dest) as out:
     assert len(out)=={'image-to-pdf':1,'merge-pdf':6,'split-pdf':1,'organize-pdf':4,'remove-pdf-pages':2,'insert-blank-pages':4,'pdf-page-selector':2,'pdf-page-layout':2}.get(slug,3),slug
     text=[p.get_text().strip() for p in out]
     if slug=='rotate-pdf':assert out[0].rotation==90
     if slug=='reverse-pdf':assert text[0]=='Page 3'
     if slug=='organize-pdf':assert text==['Page 3','Page 1','Page 2','Page 3']
     if slug=='pdf-highlight-stamp':assert 'REVIEW' in text[0] and 'REVIEW' not in text[1]
     if slug=='pdf-page-layout':assert 'Page 2' in text[0]
     if slug=='pdf-image-overlay':assert out[0].get_images()
     if slug=='watermark-pdf':assert all('DRAFT' in x for x in text)
     if slug=='pdf-metadata-editor':assert out.metadata['title']=='Test title'
     if slug=='pdf-crop-margins':assert out[0].rect.width==464
     if slug=='pdf-page-numbers':assert text[0].endswith('\n1')
   else:
    with Image.open(dest) as img:
     img.load()
     expected={'image-resizer':(800,600),'image-cropper':(200,200),'passport-photo-maker':(413,531),'rotate-image':(400,600),'image-border':(648,448),'circle-avatar':(512,512),'image-collage':(800,400),'image-caption':(600,460),'social-banner-maker':(1200,630)}
     assert img.size==expected.get(slug,(600,400)),(slug,img.size)
     if slug=='image-redactor':assert img.convert('RGB').getpixel((10,10))==(0,0,0)
     if slug in ['circle-avatar','rounded-corners','color-key-remover']:assert img.convert('RGBA').getpixel((0,0))[3]==0
   if slug=='merge-pdf':
    t.click('.send15')
    t.wait_for_function("""bytes=>document.querySelector('iframe[title="PDF Compressor"]')?.contentDocument?.querySelector('#work input[type=file]')?.files[0]?.size===bytes""",arg=dest.stat().st_size,timeout=12000)
   print(slug,'OK')
  print(len(media),'media tests',errors)
  assert not errors,errors
