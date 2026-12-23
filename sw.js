const cacheName='toolcut-8b69d3076ccec026';
const routes=["games/sudoku-quartet/","games/daily-crossword/","games/parking-shuffle/","games/pocket-golf/","games/dusk-runner/","games/orchard-slice/","games/harbor-defense/","tools/soql-to-apex/","tools/anonymous-apex-builder/","tools/log-timeline/","tools/object-id-lookup/","tools/apex-test-class-builder/","tools/trigger-framework/","tools/lwc-record-form/","tools/deployment-manifest/","tools/apex-http-integration/","tools/formula-validator/","tools/governor-limit-chart/","tools/soql-playground/","tools/apex-loop-practice/","tools/loan-comparison/","tools/step-up-sip-planner/","tools/salary-calculator/","tools/loan-schedule/","tools/inflation-planner/","tools/recurring-deposit/","tools/emergency-fund/","tools/freelance-rate/","tools/rent-split/","tools/data-transfer-cost/","tools/quotation-generator/","tools/kanban-board/","tools/action-item-extractor/","tools/text-redactor/","tools/json-schema-draft/","tools/meeting-minutes/","tools/pdf-to-powerpoint/","tools/scanned-pdf-ocr/","tools/compare-pdfs/","tools/compare-word/","tools/compare-excel/","tools/csv-editor/","tools/qr-scanner/","tools/background-replacement/","tools/object-patch/","tools/image-workflow/","tools/audio-cutter/","tools/wav-converter/","tools/audio-normalizer/","tools/reverse-audio/","tools/mono-mixer/","tools/video-frame/","tools/video-to-gif/","tools/video-trimmer/","tools/video-compressor/","tools/voice-recorder/","tools/screen-recorder/","tools/json-formatter/","tools/image-compressor/","tools/word-counter/","tools/password-generator/","tools/percentage-calculator/","tools/base64-converter/","tools/stopwatch/","tools/case-converter/","tools/random-picker/","tools/uuid-generator/","games/tic-tac-toe/","games/reaction-test/","games/memory-match/","games/number-puzzle/","tools/emi-calculator/","tools/sip-calculator/","tools/gst-calculator/","tools/discount-calculator/","tools/bmi-calculator/","tools/age-calculator/","tools/xml-formatter/","tools/jwt-decoder/","tools/url-encoder/","tools/timestamp-converter/","tools/regex-tester/","tools/notes/","tools/to-do-list/","tools/pomodoro/","tools/countdown/","tools/unit-converter/","tools/text-compare/","tools/spin-wheel/","tools/salesforce-id-converter/","tools/soql-builder/","tools/apex-string-generator/","tools/qr-generator/","tools/image-resizer/","tools/image-cropper/","tools/image-converter/","tools/passport-photo-maker/","tools/merge-pdf/","tools/split-pdf/","tools/rotate-pdf/","tools/image-to-pdf/","games/snake/","games/sudoku/","games/typing-speed-test/","games/word-scramble/","games/brick-breaker/","games/connect-four/","tools/duplicate-line-remover/","tools/line-sorter/","tools/text-reverser/","tools/whitespace-cleaner/","tools/slug-generator/","tools/reading-time/","tools/word-frequency/","tools/palindrome-checker/","tools/line-numberer/","tools/initials-maker/","tools/find-and-replace/","tools/list-joiner/","tools/html-entities/","tools/json-string-escaper/","tools/json-key-sorter/","tools/json-lines-converter/","tools/query-string-parser/","tools/utf8-hex-converter/","tools/unicode-inspector/","tools/number-base-converter/","tools/csv-to-json/","tools/json-to-csv/","tools/css-minifier/","tools/byte-counter/","tools/simple-interest/","tools/compound-interest/","tools/cagr-calculator/","tools/percentage-change/","tools/profit-margin/","tools/bill-splitter/","tools/fuel-cost/","tools/average-speed/","tools/running-pace/","tools/circle-calculator/","tools/triangle-calculator/","tools/flooring-calculator/","tools/aspect-ratio/","tools/download-time/","tools/electricity-cost/","tools/savings-goal/","tools/statistics-calculator/","tools/gcd-and-lcm/","tools/date-difference/","tools/date-offset/","tools/world-clock/","tools/work-hours/","tools/dice-roller/","tools/coin-toss/","tools/team-generator/","tools/random-number-generator/","tools/color-picker/","tools/contrast-checker/","tools/palette-generator/","tools/gradient-generator/","tools/soql-in-list/","tools/salesforce-id-extractor/","tools/apex-log-viewer/","tools/custom-field-name-builder/","tools/json-path-explorer/","tools/json-to-typescript/","tools/http-headers-to-json/","tools/unix-permissions/","tools/markdown-table-maker/","tools/email-list-extractor/","tools/url-extractor/","tools/paragraph-formatter/","tools/anagram-checker/","tools/list-comparison/","tools/business-days/","tools/weighted-average/","tools/organize-pdf/","tools/remove-pdf-pages/","tools/reverse-pdf/","tools/pdf-page-numbers/","tools/watermark-pdf/","tools/pdf-metadata-editor/","tools/insert-blank-pages/","tools/pdf-page-selector/","tools/pdf-crop-margins/","tools/pdf-highlight-stamp/","tools/pdf-image-overlay/","tools/pdf-page-layout/","tools/image-watermark/","tools/rotate-image/","tools/flip-image/","tools/photo-adjustments/","tools/pixel-art-maker/","tools/image-border/","tools/circle-avatar/","tools/rounded-corners/","tools/image-collage/","tools/color-key-remover/","tools/photo-filters/","tools/image-caption/","tools/image-redactor/","tools/social-banner-maker/","games/skyway-3d/","games/tower-flip-3d/","games/paddle-duel/","games/flash-faceoff/","games/last-lantern/","games/risky-roll/","tools/pdf-viewer/","tools/pdf-text-extractor/","tools/pdf-to-word/","tools/pdf-to-excel/","tools/pdf-to-jpg/","tools/pdf-compressor/","tools/pdf-signature/","tools/pdf-annotation/","tools/image-to-text/","tools/image-to-base64/","tools/bulk-image-compressor/","tools/ai-background-remover/","tools/photo-enhancer/","tools/meme-generator/","tools/screenshot-beautifier/","tools/image-comparison/","tools/visual-soql-builder/","tools/json-to-apex/","tools/apex-test-data-generator/","tools/debug-log-analyzer/","tools/id-prefix-finder/","tools/package-xml-generator/","tools/formula-formatter/","tools/lwc-starter/","tools/apex-formatter/","tools/record-url-builder/","tools/bulk-id-converter/","tools/deployment-checklist/","tools/resume-builder/","tools/invoice-generator/","tools/expense-tracker/","tools/break-even-calculator/","tools/hourly-rate/","tools/sales-conversion/","tools/inventory-reorder-point/","tools/customer-acquisition-cost/","tools/monthly-runway/","tools/project-estimate/","tools/scientific-calculator/","tools/cgpa-calculator/","tools/timetable-maker/","tools/flashcard-maker/","tools/typing-practice/","tools/final-exam-target/","tools/attendance-planner/","tools/quadratic-solver/","tools/distance-between-points/","tools/cylinder-calculator/","tools/arithmetic-sequence/","tools/combinations-calculator/","tools/habit-tracker/","tools/decision-maker/","tools/shopping-list/","tools/meeting-agenda/","tools/recipe-scaler/","tools/trip-budget/","tools/reading-planner/","tools/packing-weight/","tools/box-shadow-designer/","tools/border-radius-designer/","tools/button-designer/","tools/text-shadow-designer/","tools/fluid-type-designer/","tools/stripe-pattern-maker/","games/chess/","games/ludo-sprint/","games/carrom-pocket/","games/circuit-3d/","games/maze-escape/","games/word-search/","games/minesweeper/","games/daily-arithmetic/","games/lights-out/","games/word-rescue/","games/color-recall/","games/digit-detective/"];
const shell=['./','./directory/','./salesforce/','style.css','workspace.css','favicon.svg','studio.svg','site.webmanifest','app192.png','app512.png','vendor/chess.js','vendor/pdf-lib.min.js','vendor/qrcode.js','vendor/zip.js',"catalog.js","common.js","art.js","storage.js","workspace.js","app.js","compress-worker.js","arena.js","breaks.js","pro.js","desk.js","studio.js","av.js","basic.js","classic.js","utilities.js","files.js","games.js","collection.js","advanced.js","arcade.js","documents.js","hub.js","daily.js","play.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(shell.map(x=>new Request(new URL(x,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('toolcut-')&&name!==cacheName)await caches.delete(name);
 await self.clients.claim()
})()));
// Only cache fixed, versioned tool dependencies requested by this app.
const optional=new Set([
  "papaparse@5.5.3/papaparse.min.js",
  "gifenc@1.0.3/dist/gifenc.esm.js",
  "jsqr@1.4.0/dist/jsQR.js",
  "pptxgenjs@3.12.0/dist/pptxgen.bundle.js",
  "pdfjs-dist@4.10.38/build/pdf.min.mjs",
  "pdfjs-dist@4.10.38/build/pdf.worker.min.mjs"
].map(path=>"https://cdn.jsdelivr.net/npm/"+path));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method==='GET' && req.mode==='cors' && optional.has(req.url)){
   e.respondWith((async()=>{
     const cache=await caches.open(cacheName).catch(()=>null);
     const saved=await cache?.match(req);
     if(saved)return saved;
     const response=await fetch(req);
     if(cache && response.ok && !response.redirected && response.type==='cors' && /javascript/i.test(response.headers.get("Content-Type")||"")){
       await cache.put(req,response.clone()).catch(()=>{});
     }
     return response;
   })());
   return;
 }
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
 const cache=await caches.open(cacheName);
 const hit=await cache.match(req,{ignoreSearch:true});
 if(hit&&req.mode!=='navigate')return hit;
 try{
 const response=await fetch(req);
 if(response.ok&&req.mode==='navigate'&&!new URL(req.url).search)await cache.put(req,response.clone()).catch(()=>{});
 return response
 }catch{
 if(hit)return hit;
 if(req.mode==='navigate'){
 const home=await cache.match('./');
 const path=new URL(req.url).pathname.slice(new URL(self.registration.scope).pathname.length);
 const match=path.match(/^(?:games|tools)\/([a-z0-9-]+)\/?$/);
 if(match&&!routes.includes(path.replace(/\/?$/, '/')))return new Response('Page unavailable',{status:404});
 if(match)return new Response((await home.text()).replace('<head>','<head><base href="'+self.registration.scope+'">').replace('<script type="module">boot()</script>',(match[1]==='games'?'<script defer src="arena.js"></script>':'')+'<script type="module">boot()</script>').replace('<body>','<body data-page="'+match[1]+'">'),{headers:{'Content-Type':'text/html;charset=utf-8'}});
 return home
 }
 return Response.error()
 }
 })())
});
