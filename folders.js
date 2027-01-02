// Each leaf references catalog slugs. Cross-listing is intentional.
const folderCatalog = {
  pdf: ["PDF Tools", "rose", {
    "Convert": ["image-to-pdf", "pdf-to-word", "pdf-to-excel", "pdf-to-jpg", "pdf-to-powerpoint"],
    "Merge & split": ["merge-pdf", "split-pdf", "remove-pdf-pages", "pdf-page-selector"],
    "Edit pages": ["pdf-desk", "rotate-pdf", "organize-pdf", "reverse-pdf", "pdf-page-numbers", "watermark-pdf", "pdf-metadata-editor", "insert-blank-pages", "pdf-crop-margins", "pdf-page-layout"],
    "Compress": ["pdf-compressor"],
    "Sign & annotate": ["pdf-highlight-stamp", "pdf-image-overlay", "pdf-signature", "pdf-annotation", "pdf-desk"],
    "Read, extract & compare": ["pdf-viewer", "pdf-text-extractor", "scanned-pdf-ocr", "compare-pdfs"],
  }],
  images: ["Image Tools", "jade", {
    "Resize & compress": ["image-compressor", "image-resizer", "image-cropper", "passport-photo-maker", "bulk-image-compressor"],
    "Convert & extract": ["image-converter", "image-to-text", "image-to-base64", "image-to-pdf"],
    "Edit & enhance": ["layered-image-editor", "image-watermark", "rotate-image", "flip-image", "photo-adjustments", "photo-filters", "image-redactor", "photo-enhancer", "image-comparison", "object-patch", "image-workflow"],
    "Backgrounds": ["color-key-remover", "ai-background-remover", "background-replacement"],
    "Frames & effects": ["pixel-art-maker", "image-border", "circle-avatar", "rounded-corners", "image-collage", "image-caption", "social-banner-maker", "meme-generator", "screenshot-beautifier"],
  }],
  media: ["Media Tools", "violet", {
    "Audio": ["audio-cutter", "wav-converter", "audio-normalizer", "reverse-audio", "mono-mixer"],
    "Video & GIF": ["video-frame", "video-to-gif", "video-trimmer", "video-compressor", "video-timeline"],
    "Recording": ["voice-recorder", "screen-recorder"],
  }],
  developer: ["Developer Tools", "blue", {
    "JSON": ["json-formatter", "json-string-escaper", "json-key-sorter", "json-lines-converter", "csv-to-json", "json-to-csv", "json-path-explorer", "json-to-typescript", "http-headers-to-json", "json-pointer", "json-flatten", "environment-to-json", "json-schema-draft", "json-to-apex"],
    "XML & SQL": ["xml-formatter", "sql-list-builder", "package-xml-generator"],
    "API & URLs": ["jwt-decoder", "url-encoder", "query-string-parser", "http-headers-to-json", "url-batch-inspector", "apex-http-integration"],
    "Encoding": ["base64-converter", "html-entities", "utf8-hex-converter", "unicode-inspector", "number-base-converter", "byte-counter", "image-to-base64"],
    "Code & regex": ["code-editor", "markdown-studio", "regex-tester", "css-minifier", "markdown-table-maker"],
    "System & identifiers": ["uuid-generator", "timestamp-converter", "unix-permissions"],
  }],
  salesforce: ["Salesforce Tools", "sky", {
    "Apex": ["soql-to-apex", "anonymous-apex-builder", "apex-test-class-builder", "trigger-framework", "apex-http-integration", "apex-loop-practice", "apex-string-generator", "json-to-apex", "apex-test-data-generator", "apex-formatter", "apex-studio", "apex-dependency-map", "apex-review", "record-factory"],
    "SOQL": ["soql-to-apex", "soql-playground", "soql-builder", "soql-in-list", "visual-soql-builder", "soql-relationship-map"],
    "Lightning components": ["lwc-record-form", "lwc-starter"],
    "Logs & limits": ["log-timeline", "governor-limit-chart", "apex-log-viewer", "debug-log-analyzer", "execution-waterfall"],
    "Records & IDs": ["object-id-lookup", "salesforce-id-converter", "salesforce-id-extractor", "custom-field-name-builder", "id-prefix-finder", "record-url-builder", "bulk-id-converter"],
    "Metadata & deployment": ["deployment-manifest", "formula-validator", "package-xml-generator", "formula-formatter", "deployment-checklist", "flow-map", "metadata-compare"],
    "Interview practice": ["salesforce-interview-lab", "apex-loop-practice"],
  }],
  text: ["Text Tools", "amber", {
    "Writing & editing": ["markdown-studio", "rich-text-editor", "action-item-extractor", "meeting-minutes", "find-and-replace", "paragraph-formatter", "resume-builder"],
    "Format & clean": ["case-converter", "duplicate-line-remover", "line-sorter", "text-reverser", "whitespace-cleaner", "slug-generator", "line-numberer", "initials-maker", "list-joiner"],
    "Compare & analyze": ["word-counter", "text-compare", "reading-time", "word-frequency", "palindrome-checker", "anagram-checker", "list-comparison", "compare-word"],
    "Extract & redact": ["action-item-extractor", "text-redactor", "email-list-extractor", "url-extractor", "image-to-text", "pdf-text-extractor"],
  }],
  calculators: ["Calculators", "violet", {
    "Everyday math": ["percentage-calculator", "discount-calculator", "percentage-change", "bill-splitter", "fuel-cost", "average-speed", "aspect-ratio", "download-time", "electricity-cost"],
    "Scientific & geometry": ["scientific-calculator", "quadratic-solver", "distance-between-points", "cylinder-calculator", "circle-calculator", "triangle-calculator", "flooring-calculator", "statistics-calculator", "gcd-and-lcm", "weighted-average"],
    "Financial": ["emi-calculator", "sip-calculator", "gst-calculator", "simple-interest", "compound-interest", "cagr-calculator", "profit-margin", "savings-goal", "salary-calculator"],
    "Health & fitness": ["bmi-calculator", "age-calculator", "running-pace"],
    "Dates & time": ["date-difference", "date-offset", "world-clock", "work-hours", "business-days"],
  }],
  finance: ["Finance & Business", "jade", {
    "Loans & EMI": ["loan-comparison", "loan-schedule", "debt-payoff", "down-payment-planner", "emi-calculator", "simple-interest", "compound-interest"],
    "Savings & investment": ["step-up-sip-planner", "inflation-planner", "recurring-deposit", "emergency-fund", "real-return", "savings-rate", "sip-calculator", "cagr-calculator", "savings-goal"],
    "Budget & expenses": ["rent-split", "data-transfer-cost", "trip-budget", "budget-envelopes", "subscription-audit", "expense-tracker", "expense-claim", "bill-splitter", "electricity-cost"],
    "Invoices & documents": ["quotation-generator", "invoice-generator", "purchase-order", "payment-receipt", "delivery-note", "project-brief"],
    "Tax & income": ["salary-calculator", "freelance-rate", "gst-calculator", "hourly-rate"],
    "Business metrics": ["break-even-calculator", "sales-conversion", "inventory-reorder-point", "customer-acquisition-cost", "monthly-runway", "project-estimate", "discount-calculator", "profit-margin"],
  }],
  spreadsheets: ["Spreadsheet Tools", "sky", {
    "Excel & charts": ["spreadsheet-studio", "compare-excel", "pdf-to-excel"],
    "CSV & conversion": ["csv-editor", "csv-to-json", "json-to-csv", "markdown-table-maker"],
    "Data analysis": ["statistics-calculator", "weighted-average", "list-comparison", "percentile-rank"],
  }],
  design: ["Design Tools", "rose", {
    "Colors & gradients": ["color-picker", "contrast-checker", "palette-generator", "gradient-generator"],
    "Web design": ["box-shadow-designer", "border-radius-designer", "button-designer", "text-shadow-designer", "fluid-type-designer", "stripe-pattern-maker"],
    "Canvas & graphics": ["design-canvas", "layered-image-editor", "pixel-art-maker", "image-collage", "social-banner-maker", "meme-generator", "screenshot-beautifier", "social-quote-card", "caption-planner"],
  }],
  construction: ["Construction Tools", "amber", {
    "Plans & drawings": ["stair-layout", "scale-drawing", "floor-plan-sketch"],
    "Materials": ["paint-quantity", "brick-count", "concrete-volume", "flooring-calculator"],
    "Area & measurements": ["tapered-plot-area", "tank-capacity", "circle-calculator", "triangle-calculator", "unit-converter"],
  }],
  education: ["Education", "blue", {
    "Mathematics": ["scientific-calculator", "quadratic-solver", "distance-between-points", "cylinder-calculator", "arithmetic-sequence", "combinations-calculator", "vector-components", "gcd-and-lcm"],
    "Grades & statistics": ["cgpa-calculator", "final-exam-target", "attendance-planner", "weighted-grade", "percentile-rank", "statistics-calculator", "weighted-average"],
    "Study planning": ["timetable-maker", "revision-planner", "exam-time-split", "study-streak-target", "reading-planner"],
    "Practice": ["flashcard-maker", "typing-practice", "salesforce-interview-lab"],
  }],
  productivity: ["Productivity", "jade", {
    "Notes & tasks": ["kanban-board", "notes", "to-do-list", "habit-tracker", "decision-maker", "shopping-list"],
    "Time & focus": ["stopwatch", "pomodoro", "countdown", "date-difference", "date-offset", "world-clock", "work-hours", "business-days"],
    "Workflows & meetings": ["workflow-builder", "meeting-agenda", "action-item-extractor", "meeting-minutes", "image-workflow"],
    "Travel & home": ["recipe-scaler", "trip-budget", "reading-planner", "packing-weight"],
  }],
  utilities: ["Utilities", "violet", {
    "QR codes": ["qr-generator", "qr-scanner"],
    "Generators & randomizers": ["password-generator", "random-picker", "spin-wheel", "dice-roller", "coin-toss", "team-generator", "random-number-generator", "uuid-generator"],
    "Converters": ["unit-converter", "timestamp-converter", "number-base-converter", "image-converter"],
    "Everyday helpers": ["decision-maker", "recipe-scaler", "packing-weight", "stopwatch", "countdown", "world-clock"],
  }],
  games: ["Games", "amber", {
    "Board games": ["tic-tac-toe", "connect-four", "chess", "ludo-sprint"],
    "Puzzles": ["daily-crossword", "memory-match", "number-puzzle", "sudoku", "word-scramble", "last-lantern", "word-search", "minesweeper", "lights-out", "word-rescue", "color-recall", "digit-detective", "sequence-steps"],
    "Arcade": ["harbor-defense", "reaction-test", "snake", "brick-breaker", "paddle-duel", "flash-faceoff"],
    "Educational": ["typing-speed-test", "daily-arithmetic", "fraction-trail", "orbit-arithmetic", "binary-beacon", "word-workshop"],
    "Multiplayer": ["tic-tac-toe", "connect-four", "paddle-duel", "flash-faceoff", "last-lantern", "chess", "ludo-sprint"],
    "3D games": ["skyway-3d", "tower-flip-3d", "circuit-3d"],
  }],
};

const folderUI=(()=>{
  const symbols=["","★","⚡","♥","✎","✓","◆"];
  const palette=["blue","jade","rose","violet","sky","amber"];
  const modes=["Folders","Tiles","List","Explorer"];
  const built=new Map();
  const element=(tag,cls="",text="")=>{
    const e=document.createElement(tag);
    e.className=cls;
    e.textContent=text;
    return e;
  };
  function link(label,href,cls=""){
    const a=element("a",cls,label);
    a.href=href;
    return a;
  }
  function btn(label,action,cls=""){
    const b=element("button",cls,label);
    b.type="button";
    b.onclick=action;
    return b;
  }
  const hash=id=>"#folders"+(id?"/"+id:"");
  const current=()=>location.hash.startsWith("#folders/")?location.hash.slice(9):"";
  const route=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/,"");
  for(const [id,[name,color,groups]] of Object.entries(folderCatalog)){
    const children=Object.entries(groups).map(([label,ids])=>({
      id:id+"/"+route(label),name:label,color,ids,parent:id
    }));
    built.set(id,{id,name,color,children,ids:[...new Set(children.flatMap(c=>c.ids))]});
    for(const child of children)built.set(child.id,child);
  }
  const roots=[...built.values()].filter(f=>f.children);
  const unique=ids=>[...new Set(Array.isArray(ids)?ids:[])];
  function personal(){
    const data=read("personal13",[]);
    return (Array.isArray(data)?data:[]).filter(f=>f && /^mine-[a-z0-9-]+$/.test(f.id) &&
      typeof f.name==="string" && palette.includes(f.color)).map(f=>({
      id:f.id,name:f.name,symbol:symbols.includes(f.symbol)?f.symbol:"",color:f.color,ids:unique(f.ids).filter(id=>itemById.has(id))
    }));
  }
  function lookup(id){
    return built.get(id)||personal().find(f=>f.id===id);
  }
  function remembered(key){
    return unique(read(key,[])).map(lookup).filter(Boolean);
  }
  function toggle(key,id){
    const ids=remembered(key).map(f=>f.id);
    save(key,ids.includes(id)?ids.filter(x=>x!==id):[id,...ids]);
    render();
  }
  function modal(title){
    // "close" is asynchronous. Dispose of any previous menu before confirming.
    document.querySelectorAll(".dialog13:not([open])").forEach(d=>d.remove());
    const dialog=element("dialog","dialog13"), heading=element("h2","",title);
    heading.id="dialogTitle13";
    dialog.setAttribute("aria-labelledby",heading.id);
    dialog.append(heading,btn("×",()=>dialog.close(),"close13"));
    dialog.lastChild.setAttribute("aria-label","Close folder actions");
    dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    return dialog;
  }
  function edit(folder,first){
    const d=modal(folder?"Edit folder":"New folder"), form=element("form");
    const input=element("input"), color=element("select"), error=element("p");
    input.required=true;
    input.maxLength=48;
    input.value=folder?.name||"";
    input.placeholder="e.g. Office work";
    for(const value of palette)color.add(new Option(value[0].toUpperCase()+value.slice(1),value));
    color.value=folder?.color||"blue";
    const symbol=element("select");
    for(const s of symbols)symbol.add(new Option(s||"Tool previews",s));
    symbol.value=folder?.symbol||"";
    for(const [title,control] of [["Folder name",input],["Folder color",color],["Folder icon",symbol]]){
      const label=element("label","",title);
      label.append(control);
      form.append(label);
    }
    error.setAttribute("role","alert");
    form.append(error,element("button","primary13",folder?"Save changes":"Create folder"));
    form.onsubmit=e=>{
      e.preventDefault();
      const all=personal(), name=input.value.trim();
      if(!name || all.some(f=>f.id!==folder?.id && f.name.toLowerCase()===name.toLowerCase())){
        error.textContent="Choose a unique folder name.";
        return;
      }
      const record=folder?all.find(f=>f.id===folder.id):{id:"mine-"+crypto.randomUUID(),ids:first?[first]:[]};
      if(!record)return d.close();
      record.name=name;
      record.color=color.value;
      record.symbol=symbol.value;
      if(!folder)all.push(record);
      save("personal13",all);
      d.close();
      render();
      toast(name+(first?" · Item added":" · Saved"));
    };
    d.append(form);
    input.focus();
  }
  function remove(folder){
    const d=modal("Delete "+folder.name+"?");
    d.append(element("p","","Only the folder will be removed. Its tools and games remain available."),
      btn("Delete folder",()=>{
        d.close();
        save("personal13",personal().filter(f=>f.id!==folder.id));
        for(const key of ["pinFolders13","favFolders13","recentFolders14"])
          save(key,unique(read(key,[])).filter(id=>id!==folder.id));
        if(current()===folder.id)location.hash="folders";
        else render();
      }),btn("Cancel",()=>d.close()));
  }
  function assign(id,destination,source){
    const all=personal(), target=all.find(f=>f.id===destination);
    if(destination && !target)return;
    if(target && !target.ids.includes(id))target.ids.push(id);
    const from=all.find(f=>f.id===source);
    if(from && source!==destination)from.ids=from.ids.filter(x=>x!==id);
    save("personal13",all);
    render();
    toast(target?"Saved in "+target.name:"Removed from folder");
  }
  function folderMenu(f){
    const d=modal(f.name);
    function action(name,fn){d.append(btn(name,()=>{d.close();fn()}))}
    action("Open folder",()=>location.hash=hash(f.id));
    for(const [key,on,off] of [["pinFolders13","Pin to home","Unpin from home"],["favFolders13","Favorite folder","Unfavorite folder"]])
      action(remembered(key).some(x=>x.id===f.id)?off:on,()=>toggle(key,f.id));
    if(!built.has(f.id)){
      action("Rename or change color",()=>edit(f));
      action("Delete folder",()=>remove(f));
    }
  }
  function itemMenu(id,source){
    const item=itemById.get(id);
    if(!item)return;
    const d=modal(item[0]);
    d.append(link("Open "+item[0],hrefFor(item)),element("p","","Organize on this device"));
    if(window===window.parent && !games.includes(item)){
      const preview=btn("Try tool",()=>{
        const open=d.querySelector(".demo15");
        if(open){
          open.remove();
          preview.textContent="Try tool";
        }else{
          const frame=element("iframe","demo15");
          frame.title=item[0]+" preview";
          frame.src=hrefFor(item)+"?embedded=1";
          preview.after(frame);
          preview.textContent="Close preview";
        }
        preview.setAttribute("aria-expanded",String(!open));
      });
      preview.setAttribute("aria-expanded","false");
      d.querySelector("a").after(preview);
    }
    const pins=read("pins",[]);
    d.append(btn(pins.includes(id)?"Unpin from home":"Pin to home",()=>{
      d.close();
      if(!pins.includes(id) && pins.length>=8)return toast("Unpin one of your eight shortcuts first.");
      save("pins",pins.includes(id)?pins.filter(x=>x!==id):[id,...pins]);
      render();
    }));
    const from=personal().find(f=>f.id===source);
    if(from)d.append(btn("Remove from "+from.name,()=>{d.close();assign(id,null,source)}));
    for(const f of personal()){
      if(f.id===source)continue;
      const has=f.ids.includes(id);
      const b=btn(from?"Move to "+f.name:has?"Remove from "+f.name:"Add to "+f.name,()=>{
        d.close();
        if(from)assign(id,f.id,source);
        else if(has)assign(id,null,f.id);
        else assign(id,f.id);
      });
      d.append(b);
    }
    d.append(btn("＋ New folder",()=>{d.close();edit(null,id)}));
  }
  function more(name,fn){
    const button=btn("•••",fn,"more13");
    button.setAttribute("aria-label","Actions for "+name);
    return button;
  }
  function tile(f){
    const box=element("div","folder13 "+f.color);
    box.dataset.folder=f.id;
    const a=link("",hash(f.id)), art=element("span","art13");
    art.setAttribute("aria-hidden","true");
    if(f.symbol)art.append(element("strong","symbol172",f.symbol));
    else for(const id of f.ids.slice(0,3)){
      const item=itemById.get(id), paper=element("i");
      paper.innerHTML=icon(paths[item[2]]?item[2]:"grid");
      art.append(paper);
    }
    const info=element("small","",f.ids.length+" "+(f.id.split("/")[0]==="games"?"games":built.has(f.id)?"tools":f.ids.length===1?"item":"items"));
    if(f.children)info.append(" · "+f.children.length+" folders");
    a.append(art,element("b","",f.name),info);
    a.title=f.children?f.children.map(c=>c.name).join(" · "):f.ids.slice(0,6).map(id=>itemById.get(id)[0]).join(" · ");
    box.append(a,more(f.name,()=>folderMenu(f)));
    return box;
  }
  function shelf(parent,title,folders,allowCreate=false){
    if(!folders.length && !allowCreate)return;
    const header=element("div","head13"), grid=element("div","folders13");
    header.append(element("h2","",title));
    if(folders.length){
      const key="fold172-"+title;
      grid.hidden=read(key,false)===true;
      const toggle=btn(grid.hidden?"+":"−",()=>{
        grid.hidden=!grid.hidden;
        save(key,grid.hidden);
        toggle.textContent=grid.hidden?"+":"−";
        toggle.setAttribute("aria-expanded",String(!grid.hidden));
      });
      toggle.setAttribute("aria-label","Toggle "+title);
      toggle.setAttribute("aria-expanded",String(!grid.hidden));
      header.append(toggle);
    }
    if(allowCreate)header.append(btn("＋ New folder",()=>edit()));
    for(const f of folders)grid.append(tile(f));
    parent.append(header,grid);
    if(!folders.length)parent.append(element("p","empty13","Keep shortcuts together here. Use ••• on a tool or game to add it to a folder."));
  }
  function tree(active){
    const tree=element("aside","tree13");
    tree.setAttribute("aria-label","Folder tree");
    tree.append(link("All folders",hash()),link("All tools","#tools"));
    function entry(f){
      const a=link(f.name,hash(f.id));
      a.dataset.folder=f.id;
      if(active?.id===f.id)a.setAttribute("aria-current","page");
      return a;
    }
    for(const f of roots){
      const branch=element("details"), title=element("summary","",f.name);
      branch.open=active?.parent===f.id || active?.id===f.id;
      branch.append(title,link("All "+f.name,hash(f.id)),...f.children.map(entry));
      tree.append(branch);
    }
    tree.append(element("b","","My folders"),...personal().map(entry),btn("＋ New folder",()=>edit()));
    return tree;
  }
  function mode(){
    const saved=read("layout13","Folders");
    return modes.includes(saved)?saved:"Folders";
  }
  function layout(value){
    save("layout13",value);
    save("list",value==="List");
    document.body.classList.toggle("list",value==="List");
    $("#view").setAttribute("aria-pressed",String(value==="List"));
    $("#tiles7").setAttribute("aria-pressed",String(value!=="List"));
    render();
  }
  function toolbar(root){
    const bar=element("div","bar13"), group=element("div","modes13");
    group.setAttribute("role","group");
    group.setAttribute("aria-label","Browse layout");
    for(const name of modes){
      const b=btn(name,()=>changeLayout14(()=>layout(name)));
      b.setAttribute("aria-pressed",String(mode()===name));
      group.append(b);
    }
    bar.append(group,link("All tools ↗","#tools"));
    const last=lookup(read("lastFolder13",""));
    if(read("historyEnabled",true) && last && last.id!==current())bar.append(link("Resume "+last.name,hash(last.id)));
    root.append(bar);
  }
  function listing(parent,ids,label,source){
    const sort=element("select"), header=element("div","head13"), grid=element("div","grid content13");
    sort.setAttribute("aria-label","Sort folder items");
    for(const name of ["Name","Most used","Recently used"])sort.add(new Option(name));
    sort.value=read("sort13","Name");
    header.append(element("h2","",label+" · "+ids.length),sort);
    const visits=read("visits",{}),collator=new Intl.Collator("en",{numeric:true});
    const ranks=new Map(recent.map((id,i)=>[id,recent.length-i]));
    const rank=id=>sort.selectedIndex===1?visits[id]||0:sort.selectedIndex===2?ranks.get(id)||0:0;
    if(ids.length>=50)grid.classList.add("longCatalog");
    function paint(){
      const sorted=[...ids].sort((a,b)=>rank(b)-rank(a)||collator.compare(itemById.get(a)[0],itemById.get(b)[0]));
      grid.innerHTML=sorted.map(id=>cardMarkup(itemById.get(id))).join("");
      if(source)for(const card of grid.children)card.dataset.source=source;
    }
    sort.onchange=()=>{save("sort13",sort.value);paint()};
    paint();
    parent.append(header,grid);
    if(!ids.length)parent.append(element("p","empty13","Find a tool or game using search, then choose ••• to add it here."),link("Browse all tools","#tools"));
  }
  function directory(home=false){
    const folder=lookup(current()), root=element("section","directory13"), pane=element("div","pane13");
    if(!home){
      const crumbs=element("div","crumbs13");
      crumbs.append(link("Home","#home")," › ",link("Folders",hash()));
      if(folder?.parent){
        const group=built.get(folder.parent);
        crumbs.append(" › ",link(group.name,hash(group.id)));
      }
      if(folder)crumbs.append(" › ",folder.name);
      root.append(crumbs);
    }
    toolbar(root);
    const region=element("div","region13");
    if(mode()==="Explorer")region.append(tree(folder));
    region.append(pane);
    root.append(region);
    if(!home && folder && !built.has(folder.id)){
      const create=btn("＋ New folder",()=>edit(),"browse13");
      root.querySelector(".bar13").append(create);
    }
    if(folder){
      if(read("historyEnabled",true)){
        save("lastFolder13",folder.id);
        const history=unique([folder.id,...unique(read("recentFolders14",[]))]).slice(0,5);
        save("recentFolders14",history);
      }
      document.title=folder.name+" | ToolCut";
      const title=element("div","head13");
      title.append(element("h1","",folder.name),more(folder.name,()=>folderMenu(folder)));
      pane.append(title);
      if(folder.children && !["List","Tiles"].includes(mode()))shelf(pane,"Subfolders",folder.children);
      const mine=!built.has(folder.id);
      if(mine){
        const targets=element("div","dropzones13");
        for(const f of personal().filter(f=>f.id!==folder.id)){
          const zone=link(f.name,hash(f.id));
          zone.dataset.folder=f.id;
          targets.append(zone);
        }
        if(targets.childElementCount){
          targets.prepend("Move by dragging to ");
          pane.append(targets);
        }
      }
      listing(pane,folder.ids,folder.children?"All items":"Items",mine?folder.id:null);
    } else {
      if(!home && current())pane.append(element("p","","Folder unavailable. Browse the current catalog below."));
      shelf(pane,"Pinned folders",remembered("pinFolders13"));
      if(["List","Tiles"].includes(mode()))listing(pane,items.map(slug),"All tools and games");
      else shelf(pane,"Browse folders",roots);
      shelf(pane,"My folders",personal(),true);
      shelf(pane,"Favorite folders",remembered("favFolders13"));
      if(read("historyEnabled",true)){
        const recent=remembered("recentFolders14");
        if(recent.length){
          const links=element("div","recent14","Recent folders");
          for(const f of recent)links.append(link(f.name,hash(f.id)));
          pane.append(links);
        }
      }
    }
    return root;
  }
  function home(){
    const root=directory(true);
    const sections=[...main.querySelectorAll(":scope > .heading")];
    if(read('order17',[]).length){main.prepend(root);return}
    for(const name of ["Recently Used","Pinned by you"]){
      const section=sections.find(h=>h.querySelector("h2").textContent.trim()===name);
      if(section)root.prepend(section,section.nextElementSibling);
    }
    main.prepend(root);
    const gamesHeading=sections.find(h=>h.querySelector("h2").textContent.trim()==="Play Games");
    if(gamesHeading)main.append(gamesHeading,gamesHeading.nextElementSibling);
  }
  function searchFolders(q){
    const matches=[...built.values(),...personal()].filter(f=>f.name.toLowerCase().includes(q.toLowerCase()));
    if(!matches.length)return;
    const row=element("div","dropzones13","Folders ");
    for(const f of matches.slice(0,5)){
      const a=link(f.name,hash(f.id));
      a.dataset.folder=f.id;
      row.append(a);
    }
    main.prepend(row);
  }
  function init(){
    const shortcut=link("Browse folders",hash());
    shortcut.onclick=()=>{
      if(["Tiles","List"].includes(mode()))layout("Folders");
    };
    window.addEventListener("hashchange",()=>$(".dialog13[open]")?.close());
    main.addEventListener("click",e=>{
      const a=e.target.closest(".dropzones13 a");
      if(a && a.hash===location.hash && search.value){
        search.value="";
        render();
      }
    });
    $("#sidebar h3").before(shortcut);
    const menuTarget=e=>e.target.closest(".folder13,.card");
    function openMenu(node){
      if(node.dataset.folder)return folderMenu(lookup(node.dataset.folder));
      const id=node.querySelector(".save")?.dataset.id;
      if(id)itemMenu(id,node.dataset.source);
    }
    main.addEventListener("click",e=>{
      const b=e.target.closest(".organize13");
      if(b)openMenu(b.closest(".card"));
    });
    main.addEventListener("contextmenu",e=>{
      const node=menuTarget(e);
      if(!node)return;
      e.preventDefault();
      if(!$(".dialog13[open]"))openMenu(node);
    });
    let hold, origin, suppress;
    const cancel=()=>{clearTimeout(hold);origin=null};
    main.addEventListener("pointerdown",e=>{
      cancel();
      suppress=null;
      const node=menuTarget(e);
      if(!e.isPrimary || !node || e.pointerType==="mouse" || e.target.closest("button"))return;
      origin=[e.clientX,e.clientY];
      hold=setTimeout(()=>{
        if(!node.isConnected || $(".dialog13[open]"))return;
        suppress=node;
        openMenu(node);
      },550);
    });
    window.addEventListener("blur",cancel);
    window.addEventListener("hashchange",()=>{cancel();suppress=null});
    main.addEventListener("pointermove",e=>{
      if(origin && Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>9)cancel();
    });
    for(const type of ["pointerup","pointercancel","dragstart"])document.addEventListener(type,cancel);
    main.addEventListener("click",e=>{
      if(suppress?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();suppress=null}
    },true);
    const mime="application/x-toolcut-item";
    let drag;
    main.addEventListener("dragstart",e=>{
      const card=e.target.closest(".card");
      if(!card)return;
      const id=card.querySelector(".save")?.dataset.id;
      if(!id)return;
      drag={id,source:card.dataset.source};
      e.dataTransfer.setData(mime,id);
      e.dataTransfer.effectAllowed="copyMove";
    });
    for(const type of ["dragover","dragleave","drop"])main.addEventListener(type,e=>{
      const dest=e.target.closest('[data-folder^="mine-"]');
      if(!dest || !drag || !e.dataTransfer.types.includes(mime))return;
      e.preventDefault();
      dest.classList.toggle("over13",type==="dragover");
      if(type==="drop"){
        assign(drag.id,dest.dataset.folder,drag.source);
        drag=null;
      }
    });
    main.addEventListener("dragend",()=>{
      drag=null;
      main.querySelectorAll(".over13").forEach(el=>el.classList.remove("over13"));
    });
  }
  return {init,home,directory,searchFolders,shelf,remembered,layout,mode};
})();
