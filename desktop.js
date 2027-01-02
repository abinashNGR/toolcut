// Loaded only when Workspace or the dashboard is opened.
function node(tag,text=""){
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
}
function action(text,fn){
  const button=node("button",text);
  button.type="button";
  button.onclick=fn;
  return button;
}
function windowGroups(){return Object.fromEntries(Object.entries(groups).map(([name,list])=>[name,list.map(slug)]))}
export function navigator16(shelf,open){
  if(!shelf.isConnected)return;
  const aside=node("aside"), toggle=action("Folders",()=>display(aside.hidden)),
    filter=node("input"), range=node("input"), tree=node("div");
  aside.className="rail16";
  aside.id="workspaceFolders";
  aside.setAttribute("aria-label","Workspace folders");
  toggle.setAttribute("aria-controls",aside.id);
  function display(on){
    aside.hidden=!on;
    toggle.setAttribute("aria-expanded",String(on));
    shelf.classList.toggle("withRail16",on);
    if(on)filter.focus({preventScroll:true});
  }
  filter.type="search";
  filter.placeholder="Filter tools";
  filter.setAttribute("aria-label","Filter workspace tools");
  range.type="range";
  range.min=210;range.max=360;
  range.setAttribute("aria-label","Folder panel width");
  range.value=read("railWidth16",252);
  range.oninput=()=>shelf.style.setProperty("--rail16",range.value+"px");
  range.onchange=()=>save("railWidth16",Number(range.value));
  range.oninput();
  const groups=[
    ["Pinned",read("pins",[])],
    ...read("personal13",[]).map(f=>[f.name,f.ids]),
    ...(typeof folderCatalog==="undefined"?Object.entries(windowGroups()):Object.values(folderCatalog).map(([name,,sections])=>[name,Object.values(sections).flat()]))
  ];
  function paint(){
    tree.replaceChildren();
    const query=filter.value.trim().toLowerCase();
    const results=query ? new Set(rankItems(query).map(slug)) : null;
    for(const [title,ids] of groups){
      const visible=[...new Set(ids)].filter(id=>itemById.has(id)&&!games.includes(itemById.get(id))&&(!results||results.has(id)));
      if(!visible.length)continue;
      const folder=node("details");
      folder.append(node("summary",title+" · "+visible.length));
      function fill(){
        if(folder.childElementCount>1)return;
        for(const id of visible)folder.append(action(itemById.get(id)[0],()=>{
          open(id);
          if(innerWidth<960)display(false);
        }));
      }
      folder.ontoggle=()=>{if(folder.open)fill()};
      if(results){folder.open=true;fill()}
      tree.append(folder);
    }
    if(!tree.childElementCount)tree.append(node("p","No matching tools. Try a shorter name."));
  }
  filter.oninput=paint;
  aside.append(node("strong","Tool folders"),filter,tree,range,node("small","Alt + 1–8 switches tabs"));
  shelf.querySelector(".benchHead").insertBefore(toggle,shelf.querySelector("#openTool"));
  shelf.prepend(aside);
  display(false);
  paint();
}

export function storage16(section){
  if(!section.isConnected)return;
  const card=node("section");
  card.className="backup data16";
  section.before(card);
  card.append(node("h2","Storage & privacy"));
  const mode=action(private16?"End private session":"Start private session",()=>{
    if(!confirm("Reload this tab? Unsaved work will be lost."))return;
    try{
      sessionStorage.removeItem("copies172");
      if(private16)sessionStorage.removeItem("toolcutPrivate16");
      else sessionStorage.setItem("toolcutPrivate16","1");
      location.reload();
    }catch{toast("Session storage is unavailable.")}
  });
  card.append(node("p","Private mode uses temporary ToolCut settings and data. Reloading clears changes. Browser history, downloads and offline caches are separate."),mode);
  if(private16){section.remove();return}
  const expiry=node("select"),label=node("label","Clear activity after inactivity ");
  for(const n of [0,1,7,30,90])expiry.add(new Option(n ? n+" day"+(n===1?"":"s"):"Never",n));
  expiry.value=read("expiry16",0);
  expiry.onchange=()=>{
    save("expiry16",Number(expiry.value));
    save("seen16",Date.now());
  };
  label.append(expiry);
  card.append(label,node("p","On your next visit, clear recent tools, searches, folder history, file names, download names and session lists. Drafts and saved files are kept."));
  const history=node("label"),enabled=node("input"),downloads=node("ol");
  enabled.type="checkbox";
  enabled.checked=read("downloadsOn16",false);
  enabled.disabled=!read("historyEnabled",true);
  enabled.onchange=()=>{
    save("downloadsOn16",enabled.checked);
    if(!enabled.checked){save("downloads16",[]);downloads.replaceChildren()}
  };
  history.append(enabled," Remember the last 20 download names locally");
  for(const [name,when] of read("downloads16",[]))downloads.append(node("li",name+" · "+new Date(when).toLocaleString()));
  card.append(history,downloads);
  const keys=new Set(Object.keys(backupData().data));
  try{
    for(const k of Object.keys(localStorage))
      if(activity16(k)||/^draft-/.test(k)&&itemById.has(k.slice(6).split("@")[0]))keys.add(k);
  }catch{}
  const list=node("details"), selected=new Set();
  let bytes=0;
  for(const k of [...keys].sort()){
    const size=new Blob([JSON.stringify(read(k,null))]).size;
    bytes+=size;
    const row=node("div"),box=node("input"),name=node("label");
    box.type="checkbox";
    box.disabled=!isOwned(k);
    box.onchange=()=>box.checked?selected.add(k):selected.delete(k);
    name.append(box," "+k+" · "+size+" B");
    row.append(name,action("Remove",()=>{
      if(!confirm("Remove "+k+" from this browser and reload?"))return;
      try{localStorage.removeItem(k);location.reload()}catch{toast("Storage unavailable")}
    }));
    list.append(row);
  }
  list.prepend(node("summary","Manage local data · "+bytes.toLocaleString()+" bytes of listed JSON"));
  const exportSelected=action("Export selected",()=>{
    if(!selected.size)return toast("Select at least one setting.");
    const data=backupData();
    data.data=Object.fromEntries(Object.entries(data.data).filter(([k])=>selected.has(k)));
    downloadBlob(new Blob([JSON.stringify(data)],{type:"application/json"}),"toolcut-selected.json");
  });
  list.append(exportSelected);
  card.append(list);
  const file=node("input"),review=node("div");
  file.type="file";file.accept=".json";file.hidden=true;
  file.onchange=async()=>{
    review.replaceChildren();
    try{
      const snapshot=JSON.parse(await file.files[0].text());
      if(snapshot.version!==1||!snapshot.data)throw Error();
      const values=new Map();
      for(const [k,v] of Object.entries(snapshot.data)){
        if(!isOwned(k)||!validSetting(k,v))continue;
        const row=node("label"),box=node("input");
        box.type="checkbox";
        box.onchange=()=>box.checked?values.set(k,v):values.delete(k);
        row.append(box," "+k);
        review.append(row);
      }
      if(!review.childElementCount)throw Error();
      review.append(action("Restore selected",()=>{
        if(!values.size)return toast("Select at least one setting.");
        try{restoreSnapshot({version:1,data:Object.fromEntries(values)})}catch(e){toast(e.message)}
      }));
    }catch{toast("Choose a valid ToolCut JSON backup.")}
    file.value="";
  };
  card.append(action("Choose data to restore",()=>file.click()),file,review);
}
