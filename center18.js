function tag(type,text="",cls=""){
  const el=document.createElement(type);el.className=cls;el.textContent=text;return el;
}
function link(text,href){const a=tag("a",text);a.href=href;return a}
function button(text,fn){const b=tag("button",text);b.onclick=fn;return b}
function card(host,title,desc){
  const c=tag("section","","box18");
  c.append(tag("h2",title));
  if(desc)c.append(tag("p",desc));
  host.append(c);return c;
}
function jsonFile(data,name){
  downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),name+".json");
}
const presets={
  "Developer":["code-editor","json-formatter","regex-tester","json-schema-draft","json-path-explorer","xml-formatter"],
  "Apex":["apex-studio","apex-review","apex-formatter","apex-dependency-map"],
  "SOQL":["visual-soql-builder","soql-playground","soql-relationship-map","soql-to-apex"],
  "Debug":["execution-waterfall","debug-log-analyzer","governor-limit-chart","apex-log-viewer"],
  "Flow & metadata":["flow-map","metadata-compare","apex-dependency-map","package-xml-generator"],
  "Testing":["apex-test-data-generator","apex-test-class-builder","record-factory"],
  "Deployment":["deployment-manifest","deployment-checklist","package-xml-generator"],
  "Integration":["json-to-apex","apex-http-integration","xml-formatter","json-formatter"],
  "Image":["layered-image-editor","image-compressor","image-watermark","background-replacement","ai-background-remover","workflow-builder"],
  "PDF":["pdf-desk","merge-pdf","split-pdf","scanned-pdf-ocr","pdf-page-numbers","watermark-pdf","pdf-compressor"],
  "Office":["compare-excel","spreadsheet-studio","text-compare","notes"]
};
function studios(root){
  const nav=tag("div","","deskHead18");
  for(const name of ["Salesforce","JSON","SQL","API","Regex","Image","PDF"])nav.append(link(name+" studio","#studio/"+name));
  nav.append(link("Workflow builder","tools/workflow-builder/"));
  const grid=tag("div","","boxes18");root.append(nav,grid);
  for(const [name,ids] of Object.entries(presets)){
    const tools=ids.filter(id=>itemById.has(id));
    const c=card(grid,name);
    for(const id of tools)c.append(link(itemById.get(id)[0],hrefFor(itemById.get(id))));
    c.append(link("Open first two side by side →","#desktop?tools="+tools.slice(0,2).join(",")));
  }
  const stash=card(root,"Snippet library","Saved in this browser. Leave passwords and tokens out of snippets.");
  stash.insertAdjacentHTML("beforeend",'<label>Title<input maxlength="64"></label><textarea aria-label="Snippet" maxlength="20000"></textarea><div class="deskHead18"></div><div></div>');
  const title=stash.querySelector("input"),code=stash.querySelector("textarea"),list=stash.lastChild;
  let snippets=read("snippets18",[]);
  const valid=data=>Array.isArray(data)&&data.length<=50&&data.every(x=>x&&typeof x.title==="string"&&x.title.length<=64&&typeof x.code==="string"&&x.code.length<=20000);
  if(!valid(snippets))snippets=[];
  function paint(){
    list.replaceChildren();
    for(const s of snippets){
      const row=tag("div");
      row.append(button(s.title,()=>{code.value=s.code;title.value=s.title}),
        button("Open in editor",()=>{transfer10={id:"code-editor",payload:s.code};location.hash="workspace"}),
        button("Remove",()=>{snippets=snippets.filter(x=>x!==s);save("snippets18",snippets);paint()}));
      list.append(row);
    }
  }
  const upload=tag("input");upload.type="file";upload.accept=".json";upload.hidden=true;
  upload.onchange=async()=>{
    try{
      const file=upload.files[0];if(!file||file.size>3000000)throw Error();
      const data=JSON.parse(await file.text());
      if(!valid(data)||!valid([...snippets,...data]))throw Error();
      snippets.push(...data);save("snippets18",snippets);paint();
    }catch{toast("Use a valid snippet file. Limit 50 stored snippets.")}
    upload.value="";
  };
  stash.querySelector(".deskHead18").append(button("Save snippet",()=>{
    if(!title.value.trim()||!code.value||snippets.length>=50)return toast("Use a name and code. Limit 50 snippets.");
    snippets.unshift({title:title.value.trim(),code:code.value});save("snippets18",snippets);paint();
  }),button("Export snippets",()=>jsonFile(snippets,"snippets")),button("Import snippets",()=>upload.click()),upload);
  paint();
}
const themes={font:["System","Humanist","Serif","Mono"],pattern:["None","Grid","Dots","Sunrise"],palette:["Standard","Blue and gold","Ink"]};
function personalize(root){
  const grid=tag("div","","boxes18");root.append(grid);
  const display=card(grid,"Display","These changes apply to this browser.");
  const current=read("theme18",{}),form={};
  function update(){
    const value=Object.fromEntries(Object.entries(form).map(([k,e])=>[k,e.value]));
    save("theme18",value);display14();
  }
  for(const [k,values] of Object.entries(themes)){
    const label=tag("label",k[0].toUpperCase()+k.slice(1)+" "),select=tag("select");
    for(const v of values)select.add(new Option(v,v));
    select.value=values.includes(current[k])?current[k]:values[0];select.onchange=update;
    form[k]=select;label.append(select);display.append(label);
  }
  const file=tag("input");file.type="file";file.accept=".json";file.hidden=true;
  const settings=["appearance","motion14","type171","contrast171","color17","accent15","tile16","backdrop14"];
  file.onchange=async()=>{
    try{
      const source=file.files[0];if(!source||source.size>10000)throw Error();
      const data=JSON.parse(await source.text());
      if(!Object.keys(themes).every(k=>themes[k].includes(data[k]))||
        !Object.entries(data.settings).every(([k,v])=>settings.includes(k)&&validSetting(k,v)))throw Error();
      for(const k of Object.keys(form))form[k].value=data[k];
      for(const [k,v] of Object.entries(data.settings))save(k,v);
      update();applyTheme6(read("appearance","System"));toast("Theme applied");
    }catch{toast("Choose a valid theme export")}
    file.value="";
  };
  display.append(button("Export theme",()=>{
    update();
    jsonFile({...read("theme18",{}),settings:Object.fromEntries(settings.map(k=>[k,read(k,null)]).filter(([k,v])=>validSetting(k,v)))},"toolcut-theme");
  }),button("Import theme",()=>file.click()),file,link("Appearance, language & motion →","#dashboard"));
  const keys=card(grid,"Shortcuts","Use Alt + Shift with a letter on the main site. The browser may reserve some combinations.");
  const bindings=read("keys18",{});
  for(const key of ["desktop","files","studios","challenges","guide"]){
    const label=tag("label",key+" "),input=tag("input");
    input.maxLength=1;input.size=2;input.value=bindings[key]||"";
    input.onchange=()=>{
      const v=input.value.toLowerCase().trim();
      if(v&&(!/^[a-z]$/.test(v)||v===read("jump11","")||Object.keys(bindings).some(k=>k!==key&&bindings[k]===v))){
        input.value=bindings[key]||"";return toast("Use a different letter");
      }
      bindings[key]=v;save("keys18",bindings);
    };
    label.append(input);keys.append(label);
  }
  const icons=card(grid,"Tool icons");
  const pick=tag("select"),symbol=tag("select");
  pick.setAttribute("aria-label","Customize tool");symbol.setAttribute("aria-label","Icon");
  for(const t of tools)pick.add(new Option(t[0],slug(t)));
  for(const id of ["",...Object.keys(paths)])symbol.add(new Option(id||"Default",id));
  const mapping=read("icons18",{});
  pick.onchange=()=>symbol.value=mapping[pick.value]||"";pick.onchange();
  symbol.onchange=()=>{mapping[pick.value]=symbol.value;save("icons18",mapping);customIcons18=mapping;toast("Icon saved")};
  icons.append(pick,symbol);
  const local=card(grid,"Storage & recovery","Remove individual saved configurations or drafts. Undo is available until you leave this view.");
  if(!private16){
    try{
      const list=tag("select");list.setAttribute("aria-label","Stored tool data");
      function refresh(){
        list.replaceChildren();
        for(const k of Object.keys(localStorage).filter(k=>/^(inputs172-|draft-|editor18-|quest-|snippet|rounds173-|desktops18|theme18|icons18|keys18|macros18)/.test(k)))
          list.add(new Option(k+" · "+new Blob([localStorage.getItem(k)]).size+" bytes",k));
      }
      refresh();const stack=[];
      local.append(list,button("Remove selected",()=>{
        if(list.value){stack.push([list.value,localStorage.getItem(list.value)]);localStorage.removeItem(list.value);refresh()}
      }),button("Undo removal",()=>{
        const entry=stack.at(-1);
        if(!entry)return toast("Nothing to restore");
        if(localStorage.getItem(entry[0])!==null)return toast("A newer value exists.");
        localStorage.setItem(...entry);stack.pop();refresh();
      }));
    }catch{local.append("Storage unavailable.")}
    encrypted(local);
  }else local.append("Private session · persistent storage is hidden.");
  local.append(link("Selective backup and retention →","#dashboard"));
  const install=card(grid,"Install & offline","Use the browser’s Install app or Add to Home Screen action when available. Some media tools require an initial online visit for their libraries.");
  const state=tag("p");install.append(state,button("Check for updates",async()=>{
    try{
      const reg=await navigator.serviceWorker.getRegistration();
      if(!reg)return toast("Wait for offline installation to finish");
      await reg.update();toast(reg.installing||reg.waiting?"Update found":"Checked for updates");
    }catch{toast("Unable to check while offline")}
  }),link("Release notes →","#guide"));
  if(installOffer)install.append(button("Install ToolCut",()=>installOffer.prompt()));
  state.textContent=navigator.serviceWorker?.controller?"Offline shell active":"Offline shell not active yet";
  navigator.storage?.estimate?.().then(({usage,quota})=>{
    state.append(" · "+Math.round(usage/1024)+" KB used of "+Math.floor(quota/1048576)+" MB origin quota");
  }).catch(()=>{});
}
function encrypted(host){
  if(!globalThis.crypto?.subtle)return;
  const details=tag("details"),pass=tag("input"),file=tag("input"),status=tag("p");
  status.setAttribute("role","status");
  pass.type="password";pass.autocomplete="new-password";pass.setAttribute("aria-label","Backup passphrase");
  file.type="file";file.accept=".tc18";file.hidden=true;
  details.append(tag("summary","Password-protected backup"),tag("p","Covers the same settings and local content as standard backup. Excludes files, desktop layouts, editor drafts and snippets. Keep the passphrase safe. It cannot be recovered."),pass);
  const encode=s=>new TextEncoder().encode(s);
  async function key(salt,usage){
    if(pass.value.length<12)throw Error();
    const material=await crypto.subtle.importKey("raw",encode(pass.value),"PBKDF2",false,["deriveKey"]);
    return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",iterations:600000,salt},material,{name:"AES-GCM",length:256},false,[usage]);
  }
  const start=button("Encrypt & download",async()=>{
    start.disabled=true;
    try{
      const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
      const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},await key(salt,"encrypt"),encode(JSON.stringify(backupData())));
      if(host.isConnected){downloadBlob(new Blob(["TC18",salt,iv,cipher]),"toolcut.tc18");status.textContent="Backup created."}
    }catch{status.textContent="Use at least 12 characters and try again."}
    finally{start.disabled=false;pass.value=""}
  });
  file.onchange=async()=>{
    try{
      const f=file.files[0];if(!f||f.size>25000000)throw Error();
      const buf=new Uint8Array(await f.arrayBuffer()),decode=a=>new TextDecoder().decode(a);
      if(decode(buf.slice(0,4))!=="TC18")throw Error();
      const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:buf.slice(20,32)},await key(buf.slice(4,20),"decrypt"),buf.slice(32));
      if(host.isConnected)restoreSnapshot(JSON.parse(decode(plain)));
    }catch{status.textContent="Check the backup file and passphrase."}
    finally{pass.value=file.value=""}
  };
  details.append(start,button("Restore protected backup",()=>file.click()),file,status);host.append(details);
}
function challenges(root){
  const day=Math.floor(Date.now()/86400000),week=Math.floor((day+3)/7),log=read("challenges18",[]);
  const grid=tag("div","","boxes18");root.append(grid);
  for(const [label,n,ids,period] of [["Daily",day,[day%games.length],1],["Weekly",week,[0,1,2].map(i=>(week*3+i)%games.length),7]]){
    const card18=card(grid,label+" challenge","Play each featured game in this UTC period. A session counts on first interaction with the game.");
    for(const index of ids){
      const t=games[index],done=log.some(([d,id])=>id===slug(t)&&(period===1?d:Math.floor((d+3)/7))===n);
      card18.append(link((done?"✓ ":"")+t[0],hrefFor(t)));
    }
  }
  const scores=card(root,"My arcade","Sessions and personal bests recorded on this browser.");
  if(!read("historyEnabled",true))scores.append("Activity history is off. Challenges are not recorded.");
  for(const game of [...games].sort((a,b)=>read("rounds173-"+slug(b),0)-read("rounds173-"+slug(a),0))){
    const row=link(game[0],hrefFor(game));
    row.append(tag("small"," · "+read("rounds173-"+slug(game),0)+" sessions · best "+(read("achievements",{})[game[0]]??"—")));
    scores.append(row);
  }
}
function tour(root){
  const steps=[["Find anything","Press Ctrl + K. Try 42 * 6, 10 km to mi or 10 USD to INR @ 85. Supply your own currency rate.","#home"],["Bring your files","Drop files on Home. Inspect, rename or package them in Files.","#files"],["Run two tools","Open a studio pair, then snap, resize and save your arrangement.","#studios"],["Reuse steps","Drag workflow steps into order and export reusable recipes.","tools/workflow-builder/"],["Make it yours","Choose a palette, assign keys and manage local data.","#personalize"]];
  let i=0;
  const host=card(root,"","");
  function paint(){
    const [name,desc,path]=steps[i];
    host.replaceChildren(tag("small",(i+1)+" / "+steps.length),tag("h2",name),tag("p",desc),link("Try it →",path));
    if(i)host.append(button("Back",()=>{i--;paint()}));
    if(i<steps.length-1)host.append(button("Next",()=>{i++;paint()}));else host.append(link("Finish","#home"));
  }
  paint();
}
export function insights(root){
  const rows=read("activity18",[]),today=new Date().toDateString();
  const grid=tag("div","","boxes18");root.append(grid);
  const log=card(grid,"Recent activity",rows.filter(([t])=>new Date(t).toDateString()===today).length+" opens today in your last 100 visits.");
  for(const [at,id] of rows.slice(0,8)){
    const item=itemById.get(id);
    if(item)log.append(link(item[0]+" · "+new Date(at).toLocaleTimeString(),hrefFor(item)));
  }
  const notes=card(grid,"Quick notes","Shares your local Notes tool.");
  const input=tag("textarea");input.setAttribute("aria-label","Dashboard quick notes");
  input.value=read("note","");input.oninput=()=>save("note",input.value);
  notes.append(input,link("Personalize & data →","#personalize"),link("My arcade →","#challenges"));
}
export function mount(root,screen){
  root.replaceChildren(link("← Home","#home"),tag("h1",({studios:"Studio library",challenges:"Game challenges",personalize:"Personalize & data",tour:"Quick tour"})[screen]));
  ({studios,challenges,personalize,tour})[screen](root);
}
