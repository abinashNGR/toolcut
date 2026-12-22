const cacheName='toolcut-4dab8a6948798663';
const shell=['./','./directory/','style.css','workspace.css','favicon.svg','studio.svg','site.webmanifest','app192.png','app512.png','vendor/chess.js','vendor/pdf-lib.min.js','vendor/qrcode.js','vendor/zip.js',"utilities.js","files.js","games.js","collection.js","advanced.js","arcade.js","workspace.js","documents.js","hub.js","daily.js","play.js","app.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(shell.map(x=>new Request(new URL(x,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('toolcut-')&&name!==cacheName)await caches.delete(name);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 const hit=await cache.match(req,{ignoreSearch:true});
 if(hit&&req.mode!=='navigate')return hit;
 try{
 const response=await fetch(req);
 if(response.ok&&req.mode==='navigate'&&!new URL(req.url).search)await cache.put(req,response.clone());
 return response
 }catch{
 if(hit)return hit;
 if(req.mode==='navigate'){
 const home=await cache.match('./');
 const path=new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length);
 const match=path.match(/^(?:games|tools)\/([a-z0-9-]+)\/?$/);
 if(match)return new Response((await home.text()).replace('<head>','<head><base href="'+self.registration.scope+'">').replace('<body>','<body data-page="'+match[1]+'">'),{headers:{'Content-Type':'text/html;charset=utf-8'}});
 return home
 }
 return Response.error()
 }
 })())
});
