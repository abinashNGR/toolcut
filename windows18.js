// Layouts contain tool IDs and geometry only. Tool documents stay in their frames.
export function desktop(root){
  root.innerHTML='<div class="deskHead18"><h1>Desktop</h1><select aria-label="Virtual desktop"></select><button>New desktop</button><button>Save snapshot</button><button>Restore snapshot</button><a href="#workspace">Tabbed workspace</a></div><div class="deskHead18"><input type="search" aria-label="Find a window tool" placeholder="Filter tools"><select aria-label="Window tool"></select><button>Open tool</button><button>Tile windows</button><button>Reopen closed</button></div><div class="surface18"></div><div class="task18" aria-label="Window taskbar"></div><p>Drag a title bar or resize from the lower corner. Layouts remember window positions, not unsaved inputs. Close windows to release memory.</p>';
  const [desks,picker]=root.querySelectorAll("select"),find=root.querySelector("input");
  const [create,snap,restore,add,tile,reopen]=root.querySelectorAll("button");
  const stage=root.querySelector(".surface18"),bar=root.querySelector(".task18");
  const valid=id=>tools.includes(itemById.get(id));
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number(n)||0));
  const clean=rows=>Array.isArray(rows)?rows.filter(x=>x&&valid(x.id)).slice(0,6).map(x=>({
    id:x.id,x:clamp(x.x,0,.78),y:clamp(x.y,0,.85),w:clamp(x.w,.22,1),h:clamp(x.h,.2,1),hidden:x.hidden===true
  })):[];
  const historyOn=()=>read("historyEnabled",true);
  const saved=historyOn()?read("desktops18",[]):[];
  let data=Array.isArray(saved)?saved.slice(0,5).filter(d=>d&&typeof d.name==="string").map(d=>({name:d.name.slice(0,40),rows:clean(d.rows),snapshot:clean(d.snapshot)})):[];
  const start=new URLSearchParams(location.hash.split("?")[1]).get("tools")?.split(",").filter(valid).slice(0,6);
  const pair=ids=>ids.map((id,i)=>({id,x:i%2/2,y:Math.floor(i/2)/Math.ceil(ids.length/2),w:ids.length===1?1:.5,h:1/Math.ceil(ids.length/2),hidden:false}));
  if(!data.length)data.push({name:"Main",rows:pair(["json-formatter","code-editor"]),snapshot:[]});
  let active=0,z=1,closed=[],current=null;
  const oldIndex=historyOn()?read("desktopIndex18",0):0;
  if(Number.isInteger(oldIndex)&&data[oldIndex])active=oldIndex;
  if(start?.length){
    const existing=data.findIndex(d=>d.rows.map(r=>r.id).join()===start.join());
    if(existing>=0)active=existing;
    else if(data.length<5){active=data.length;data.push({name:"Studio "+(active+1),rows:pair(start),snapshot:[]})}
    else toast("Remove a desktop before opening a new pair.");
  }
  const live=new Map();
  function saveAll(){if(historyOn())save("desktops18",data)}
  function choices(){
    picker.replaceChildren();
    for(const t of (find.value?rankItems(find.value).filter(t=>tools.includes(t)):tools))picker.add(new Option(t[0],slug(t)));
    add.disabled=!picker.options.length;
  }
  choices();find.oninput=choices;
  find.onkeydown=e=>{if(e.key==="Enter")add.click()};
  function focus(row){
    const rec=live.get(row);
    if(!rec||!data[active].rows.includes(row))return;
    row.hidden=false;current=row;
    rec.win.hidden=false;
    rec.win.style.zIndex=++z;
    for(const [other,v] of live)v.task.setAttribute("aria-pressed",String(current===other));
    saveAll();
  }
  function place(row){
    const win=live.get(row).win,W=stage.clientWidth,H=stage.clientHeight;
    if(!W||!H)return;
    const w=clamp(row.w*W,Math.min(W,315),W),h=clamp(row.h*H,Math.min(H,210),H);
    Object.assign(win.style,{width:w+"px",height:h+"px",left:clamp(row.x*W,0,W-w)+"px",top:clamp(row.y*H,0,H-h)+"px"});
  }
  const resize=new ResizeObserver(()=>data[active].rows.forEach(r=>{if(live.has(r))place(r)}));
  resize.observe(stage);
  function mount(row){
    const item=itemById.get(row.id),win=document.createElement("section"),task=document.createElement("button");
    win.className="window18";
    win.innerHTML='<div class="handle18"><strong></strong></div><iframe loading="lazy"></iframe><button class="grip18" aria-label="Resize window">◢</button>';
    const head=win.firstChild,frame=win.querySelector("iframe");
    frame.title=task.textContent=head.firstChild.textContent=item[0];
    frame.src=hrefFor(item)+"?embedded=1";
    frame.onload=()=>{
      frame.contentWindow?.addEventListener("focus",()=>{if(live.has(row)&&!row.hidden)focus(row)});
      if(frame.contentDocument)frame.contentDocument.addEventListener("pointerdown",()=>{if(current!==row&&live.has(row))focus(row)},true);
    };
    win.hidden=row.hidden;
    live.set(row,{win,task});
    stage.append(win);bar.append(task);place(row);
    task.onclick=()=>focus(row);
    win.onpointerdown=()=>focus(row);
    let previous;
    function action(label,symbol,fn){
      const btn=document.createElement("button");
      btn.title=label;btn.setAttribute("aria-label",label+" "+item[0]);btn.textContent=symbol;
      btn.onclick=fn;head.append(btn);
    }
    for(const [x,label,symbol] of [[0,"Snap left","◧"],[.5,"Snap right","◨"]])
      action(label,symbol,()=>{Object.assign(row,{x,y:0,w:.5,h:1});place(row);saveAll()});
    action("Minimize","−",()=>{
      win.hidden=row.hidden=true;current=null;task.setAttribute("aria-pressed","false");saveAll();
    });
    action("Maximize or restore","□",()=>{
      if(previous){Object.assign(row,previous);previous=null}
      else {previous={...row};Object.assign(row,{x:0,y:0,w:1,h:1})}
      place(row);saveAll();
    });
    action("Close","×",()=>{
      closed.unshift(row);closed.length=Math.min(closed.length,10);
      data[active].rows=data[active].rows.filter(r=>r!==row);
      live.delete(row);win.remove();task.remove();saveAll();
    });
    for(const handle of [head,win.lastChild]){
      const sizing=handle!==head;
      if(sizing)handle.onkeydown=e=>{
        if(!e.key.startsWith("Arrow"))return;
        e.preventDefault();
        row.w=clamp(row.w+(e.key==="ArrowRight" ? .05:e.key==="ArrowLeft"?-.05:0),.22,1);
        row.h=clamp(row.h+(e.key==="ArrowDown" ? .05:e.key==="ArrowUp"?-.05:0),.2,1);
        place(row);saveAll();
      };
      handle.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0||(!sizing&&e.target.closest("button")))return;
        const x=win.offsetLeft,y=win.offsetTop,w=win.offsetWidth,h=win.offsetHeight,W=stage.clientWidth,H=stage.clientHeight;
        handle.setPointerCapture(e.pointerId);
        handle.onpointermove=p=>{
          const dx=p.clientX-e.clientX,dy=p.clientY-e.clientY;
          if(sizing){row.w=clamp(w+dx,Math.min(315,W-x),W-x)/W;row.h=clamp(h+dy,Math.min(210,H-y),H-y)/H}
          else {row.x=clamp(x+dx,0,W-w)/W;row.y=clamp(y+dy,0,H-h)/H}
          place(row);
        };
        handle.onlostpointercapture=()=>{handle.onpointermove=null;saveAll()};
      };
    }
  }
  function switchTo(index){
    active=index;current=null;
    if(historyOn())save("desktopIndex18",index);
    desks.replaceChildren(...data.map((d,i)=>new Option(d.name,i)));desks.selectedIndex=active;
    for(const [row,{win,task}] of live){
      const here=data[active].rows.includes(row);
      task.hidden=!here;win.hidden=!here||row.hidden;
      win.inert=!here;
      if(here)place(row);
    }
    for(const r of data[active].rows)if(!live.has(r))mount(r);
    saveAll();
  }
  function open(row){
    if(data[active].rows.length>=6||live.size>=12){toast("Close a window first. Limit 6 per desktop and 12 open at once.");return false}
    data[active].rows.push(row);mount(row);focus(row);return true;
  }
  create.onclick=()=>{
    if(data.length>=5)return toast("Up to five desktops.");
    const name=prompt("Desktop name")?.trim().slice(0,40);
    if(!name)return;
    data.push({name,rows:[],snapshot:[]});switchTo(data.length-1);
  };
  const remove=document.createElement("button");
  remove.textContent="Remove desktop";
  create.after(remove);
  remove.onclick=()=>{
    if(data.length===1)return toast("Keep one desktop.");
    if(!confirm("Remove this desktop, its snapshot and unsaved window inputs?"))return;
    for(const row of data[active].rows){
      live.get(row)?.win.remove();live.get(row)?.task.remove();live.delete(row);
    }
    data.splice(active,1);switchTo(0);
  };
  desks.onchange=()=>switchTo(desks.selectedIndex);
  snap.onclick=()=>{data[active].snapshot=clean(data[active].rows);saveAll();toast(historyOn()?"Layout snapshot saved":"Snapshot available until you leave")};
  restore.onclick=()=>{
    const desk=data[active];
    if(!desk.snapshot.length)return toast("Save a nonempty layout first.");
    if(!confirm("Restore the snapshot? Unsaved window inputs will be lost."))return;
    for(const r of desk.rows){const v=live.get(r);live.delete(r);v.win.remove();v.task.remove()}
    desk.rows=clean(desk.snapshot);switchTo(active);
  };
  add.onclick=()=>{if(valid(picker.value))open({id:picker.value,x:.06*(data[active].rows.length+1),y:.06,w:.6,h:.86,hidden:false})};
  reopen.onclick=()=>{if(!closed.length)return toast("Nothing closed in this visit");if(open(closed[0]))closed.shift()};
  tile.onclick=()=>{
    const rows=data[active].rows,layout=pair(rows.map(r=>r.id));
    rows.forEach((r,i)=>{Object.assign(r,layout[i]);live.get(r).win.hidden=false;place(r)});saveAll();
  };
  switchTo(active);
  return ()=>{resize.disconnect();live.clear()};
}
