// Only explicit copies and manually saved settings can leave the current view.
export function mount(panel,item,copy){
  if(!panel.isConnected)return;
  const id=slug(item),work=panel.querySelector("#work");
  const controls=[...work.querySelectorAll('input[type=number],input[type=range],select,input[type=color]')];
  const calc=item[5]==="Calculators";
  const box=document.createElement("details");
  box.className="results172";
  box.innerHTML="<summary>Results & settings</summary>";
  const log=document.createElement("div");
  function action(host,name,fn){
    const button=document.createElement("button");
    button.textContent=name;
    button.onclick=fn;
    host.append(button);
    return button;
  }
  function apply(values){
    if(!Array.isArray(values)||values.length!==controls.length)return;
    controls.forEach((el,i)=>{
      if(el.tagName==="SELECT"&&![...el.options].some(o=>o.value===values[i]))return;
      el.value=values[i];
      for(const type of ["input","change"])el.dispatchEvent(new Event(type,{bubbles:true}));
    });
    toast("Inputs restored");
  }
  const snapshot=()=>controls.map(el=>el.value);
  if(controls.length){
    const key="inputs172-"+id;
    const saveButton=action(box,"Save settings",()=>{
      if(save(key,snapshot()))toast("Saved numeric and menu settings");
      restore.disabled=forget.disabled=false;
    });
    saveButton.title="Save numbers, sliders, colors and menu selections on this device";
    const restore=action(box,"Restore settings",()=>apply(read(key,[])));
    const forget=action(box,"Forget settings",()=>{
      save(key,null);
      restore.disabled=forget.disabled=true;
    });
    restore.disabled=forget.disabled=!Array.isArray(read(key,null));
    if(calc){
      const runs=document.createElement("div");
      box.append(runs);
      const result=panel.querySelector("output");
      new MutationObserver(()=>{
        const text=result.textContent.trim();
        if(!text||!/\d/.test(text)||!panel.isConnected)return;
        const data=snapshot();
        const row=action(runs,data.join(" · ")+" → "+text.slice(0,100),()=>apply(data));
        runs.prepend(row);
        if(runs.childElementCount>8)runs.lastChild.remove();
      }).observe(result,{childList:true});
      action(box,"Clear calculations",()=>runs.replaceChildren());
    }
  }
  if(copy.isConnected&&!private16&&read("historyEnabled",true)&&!/password|secret|token|key-generator/i.test(id)){
    const key="copies172";
    function readCopies(){
      try{return JSON.parse(sessionStorage.getItem(key))}catch{return null}
    }
    function write(data){
      try{
        if(data)sessionStorage.setItem(key,JSON.stringify(data));
        else sessionStorage.removeItem(key);
      }catch{toast("Session storage unavailable")}
      paint();
    }
    const toggle=action(box,"",()=>write(Array.isArray(readCopies())?null:[]));
    box.append(log);
    function paint(){
      const rows=readCopies();
      const on=Array.isArray(rows);
      toggle.textContent=on?"Stop and clear copied results":"Keep last 5 copied results in this tab";
      toggle.setAttribute("aria-pressed",on);
      log.replaceChildren();
      if(!on)return;
      log.append("Only Copy result, up to 10,000 characters each. Avoid sensitive information.");
      for(const text of rows)action(log,"Copy again · "+text.slice(0,65),async()=>{
        try{await navigator.clipboard.writeText(text);toast("Copied")}catch{toast("Clipboard unavailable")}
      });
    }
    copy.addEventListener("copied172",e=>{
      const rows=readCopies();
      if(Array.isArray(rows)&&read("historyEnabled",true)&&e.detail.length<=10000)
        write([e.detail,...rows.filter(x=>x!==e.detail)].slice(0,5));
    });
    box.ontoggle=paint;
    paint();
  }
  if(box.childElementCount>1)panel.append(box);
}
