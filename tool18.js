function panel(parent,title,html){
  const el=document.createElement("details");
  el.className="extra18";
  el.innerHTML="<summary>"+title+"</summary>"+html+'<p role="status"></p>';
  parent.append(el);
  return el;
}
function act(host,fn){
  return async e=>{
    const b=e.currentTarget;
    b.disabled=true;
    try{const msg=await fn();if(msg)host.lastChild.textContent=msg}
    catch(error){host.lastChild.textContent=error.message}
    finally{b.disabled=false}
  };
}
function replace(box,value){
  box.value=value;
  box.dispatchEvent(new Event("input",{bubbles:true}));
}
function tree(parent,box){
  const host=panel(parent,"Edit JSON by path",'<label>JSONPath<input value="$" placeholder="$.account.items[0]"></label><button>Look up</button><pre></pre><label>Replacement JSON<textarea placeholder="Enter a JSON value"></textarea></label><button>Apply edit</button><button>Undo edit</button><div class="branches18"></div>');
  const [lookup,apply,undo]=host.querySelectorAll("button"),path=host.querySelector("input"),text=host.querySelector("textarea"),branches=host.querySelector(".branches18");
  let previous;
  function resolve(){
    let p=path.value.trim(),obj=JSON.parse(box.value),parent,key,value=obj;
    if(!p.startsWith("$"))throw Error("Start with $");
    p=p.slice(1);
    while(p){
      const m=p.match(/^(?:\.([a-zA-Z_$][\w$]*)|\[(\d+|"(?:[^"\\]|\\.)*")\])/);
      if(!m)throw Error('Use $.name, [0] or ["key"].');
      key=m[1]??JSON.parse(m[2]);parent=value;
      if(!value||typeof value!=="object"||!Object.hasOwn(value,key))throw Error("Path not found.");
      value=value[key];p=p.slice(m[0].length);
    }
    return {obj,parent,key,value};
  }
  lookup.onclick=act(host,()=>{
    const {value}=resolve();
    text.value=JSON.stringify(value,null,2);
    host.querySelector("pre").textContent=text.value.slice(0,800);
    branches.replaceChildren();
    if(value&&typeof value==="object"){
      const keys=Object.keys(value),prefix=path.value.trim();
      for(const key of keys.slice(0,100)){
        const btn=document.createElement("button");
        btn.textContent=key||'""';
        btn.onclick=()=>{path.value=prefix+"["+(Array.isArray(value)?key:JSON.stringify(key))+"]";lookup.click()};
        branches.append(btn);
      }
      return keys.length+" keys · showing first 100";
    }
    return "Value loaded";
  });
  const label=text.parentElement;
  label.remove();
  host.ontoggle=()=>{if(host.open){apply.before(label);lookup.click()}else label.remove()};
  apply.onclick=act(host,()=>{
    const {obj,parent,key}=resolve(),v=JSON.parse(text.value);
    previous=box.value;
    if(parent)parent[key]=v;
    replace(box,JSON.stringify(parent?obj:v,null,2));lookup.click();return "Input updated. Run Format for a new result.";
  });
  undo.onclick=()=>{if(previous!==undefined){replace(box,previous);previous=undefined;path.value="$";lookup.click()}};
}
function editor(host,box,id){
  const opts=panel(host,"Editor history & appearance",'<button>Undo typing</button><button>Redo typing</button><label>Syntax theme<select><option>Default</option><option>Midnight</option><option>Paper</option></select></label><label><input type="checkbox"> Autosave the current file on this device</label><button>Load last draft</button><button>Delete draft</button><p>One draft per editor, up to 100,000 characters. Avoid sensitive code.</p>');
  const [undo,redo,load,remove]=opts.querySelectorAll("button"),theme=opts.querySelector("select"),auto=opts.querySelector("input");
  const key="editor18-"+id;
  const histories=new Map();
  let internal=false;
  function history(){
    const n=box.dataset.file||"0";
    if(!histories.has(n))histories.set(n,{states:[box.value],i:0});
    return histories.get(n);
  }
  function record(){
    const h=history();
    if(h.states[h.i]===box.value)return;
    h.states.splice(h.i+1);
    h.states.push(box.value);
    if(h.states.length>30)h.states.shift();
    h.i=h.states.length-1;
  }
  box.addEventListener("beforeinput",record);
  box.addEventListener("input",()=>{
    if(!internal)record();
    if(auto.checked&&box.value.length<=100000)save(key,box.value);
  });
  auto.checked=window===window.parent&&read("auto18-"+id,false);
  auto.onchange=()=>save("auto18-"+id,auto.checked);
  for(const [btn,n] of [[undo,-1],[redo,1]])btn.onclick=()=>{
    const h=history();if(h.states[h.i+n]===undefined)return;
    internal=true;replace(box,h.states[h.i+=n]);internal=false;
  };
  theme.onchange=()=>{host.querySelector(".v4 pre").dataset.syntax=theme.value;save("syntax18",theme.value)};
  theme.value=read("syntax18","Default");theme.onchange();
  load.onclick=()=>{const s=read(key,null);if(typeof s==="string"){record();replace(box,s)}else toast("No saved draft")};
  remove.onclick=()=>{auto.checked=false;auto.onchange();save(key,null);toast("Draft cleared")};
  history();
}
function merge(host,box){
  const right=host.querySelector("#other");
  const c=panel(host,"Resolve line differences",'<label>Line number<input type="number" min="1" value="1"></label><button>Use left line</button><button>Use right line</button><button>Undo merge</button><p>Lines are matched by number. A missing source line removes that line on the other side.</p>');
  const [a,b,undo]=c.querySelectorAll("button"),stack=[];
  function take(from,to){
    const i=+c.querySelector("input").value-1,x=from.value.split("\n"),y=to.value.split("\n");
    if(!Number.isInteger(i)||i<0||i>=Math.max(x.length,y.length)||i>y.length)return toast("Choose an aligned line");
    stack.push([to,to.value]);if(stack.length>20)stack.shift();
    if(i>=x.length)y.splice(i,1);else y[i]=x[i];
    replace(to,y.join("\n"));host.querySelector(".action").click();
  }
  a.onclick=()=>take(box,right);b.onclick=()=>take(right,box);
  undo.onclick=()=>{if(stack.length){replace(...stack.pop());host.querySelector(".action").click()}};
}
function chart(host){
  const result=document.querySelector("output");
  const card=panel(host,"Compare calculations",'<button>Add current result</button><button>Clear chart</button><p>Compares the first numeric result by magnitude during this visit.</p><div></div>');
  const list=card.querySelector("div"),rows=[];
  const [add,clear]=card.querySelectorAll("button");
  add.onclick=()=>{
    const text=result.textContent.trim().split("\n")[0],match=text.replaceAll(",","").match(/-?\d+(?:\.\d+)?/);
    if(!match)return toast("Calculate a result first");
    const label=[...host.querySelectorAll('input[type=number]')].map(el=>el.value).join(" · ");
    rows.push([label+" → "+text,Math.abs(+match[0])]);if(rows.length>10)rows.shift();
    const max=Math.max(1,...rows.map(r=>r[1]));list.replaceChildren();
    for(const [label,value] of rows){
      const line=document.createElement("label"),bar=document.createElement("progress");
      bar.max=max;bar.value=value;line.append(label,bar);list.append(line);
    }
  };
  clear.onclick=()=>{rows.length=0;list.replaceChildren()};
}
export function attach(work,id){
  const box=work.querySelector("textarea");
  if(id==="json-formatter")tree(work,box);
  if(["code-editor","apex-studio"].includes(id))editor(work,box,id);
  if(id==="text-compare")merge(work,box);
  if(id.endsWith("-calculator"))chart(work);
  if(id==="image-compressor"){
    const card=panel(work,"Batch target size",'<p>Set a KB or MB target above, then choose up to 20 images here. Each JPEG must fit the target.</p><input aria-label="Batch images" type="file" multiple accept="image/jpeg,image/png,image/webp"><button>Compress batch to ZIP</button>');
    const filesInput=card.querySelector("input");
    filesInput.remove();
    card.ontoggle=()=>{if(card.open)card.querySelector("button").before(filesInput);else filesInput.remove()};
    card.querySelector("button").onclick=act(card,async()=>{
      const files=Array.from(card.querySelector("input").files),limit=+$("#target173").value*($("#unit173").value==="MB"?1048576:1024);
      if(!limit||limit<1||limit>52428800)throw Error("Set a size target up to 50 MB.");
      const {batch}=await import("./batch18.js");
      await batch(files,limit,card);return "Batch complete";
    });
  }
}
