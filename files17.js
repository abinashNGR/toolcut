export function manager(area){
  area.innerHTML='<a href="#home">← Home</a><h1>Files</h1><p>Drop files here or choose files. Temporary selections are cleared when you leave this page. Up to 100 files and 100 MB together.</p><input type="file" multiple aria-label="Add files"><div class="deck5"><button>Download ZIP</button><button>Clear list</button><button>Load saved copies</button></div><p role="status"></p><div class="entries17"></div><div class="compare17"></div>';
  const input=area.querySelector("input"), [pack,clear,load]=area.querySelectorAll("button"),
    status=area.querySelector("[role=status]"),list=area.querySelector(".entries17"),preview=area.lastChild;
  const files=[],chosen=new Set(),urls=[];
  const trash=[],folders=new Map(),history=[];
  let live=true,busy=false;
  const tools=document.createElement("details");
  tools.className="extra18";
  tools.innerHTML='<summary>Organize, inspect & recover</summary><div class="deskHead18"><input aria-label="File folder name" placeholder="Folder name" maxlength="40"><button>Move into folder</button><input aria-label="Rename prefix" placeholder="Rename prefix" maxlength="50"><button>Rename selected</button><button>Find duplicates</button><button>Extract ZIP</button><button>Move to bin</button><button>Restore last batch</button><button>Empty bin</button></div><p>Changes apply to this visit. Folder names are included in the ZIP. The bin is cleared on exit.</p><pre></pre><ol></ol>';
  list.before(tools);
  const [folder,prefix]=tools.querySelectorAll("input"),report=tools.querySelector("pre");
  const [move,rename,dupes,extract,remove,undo,empty]=tools.querySelectorAll("button");
  const selected=()=>files.filter(f=>chosen.has(f));
  const safe=name=>name.trim().replace(/[^ \p{L}\p{N}_-]/gu,"_");
  function record(text){
    const line=document.createElement("li");line.textContent=text;
    history.unshift(line);history.length=Math.min(10,history.length);
    tools.lastChild.replaceChildren(...history);report.textContent=text;
  }
  move.onclick=()=>{
    for(const f of selected())folders.set(f,safe(folder.value));
    paint();record(chosen.size+" moved");
  };
  rename.onclick=()=>{
    if(!safe(prefix.value))return toast("Enter a prefix.");
    selected().forEach((f,i)=>{
      const next=new File([f],safe(prefix.value)+"-"+(i+1)+(f.name.match(/\.[a-z0-9]{1,12}$/i)?.[0]||""),{type:f.type,lastModified:f.lastModified});
      folders.set(next,folders.get(f));folders.delete(f);
      files[files.indexOf(f)]=next;chosen.delete(f);chosen.add(next);
    });
    paint();record(chosen.size+" renamed");
  };
  dupes.onclick=async()=>{
    const seen=new Map(),pairs=[];
    try{
      for(const f of selected()){
        const hash=String(new Uint8Array(await crypto.subtle.digest("SHA-256",await f.arrayBuffer())));
        if(seen.has(hash))pairs.push(seen.get(hash)+" = "+f.name);
        else seen.set(hash,f.name);
      }
      record(pairs.join("\n")||"No duplicates in selection.");
    }catch{record("Could not compare selected files.")}
  };
  remove.onclick=()=>{
    if(!chosen.size)return;
    const batch=selected();trash.push(batch);
    for(const f of batch){files.splice(files.indexOf(f),1);chosen.delete(f)}
    paint();record(batch.length+" moved to bin");
  };
  undo.onclick=()=>{
    if(!trash.length)return record("Bin is empty.");
    const batch=trash.at(-1);
    if(!add(batch,true))return;
    trash.pop();record(batch.length+" restored");
  };
  empty.onclick=()=>{for(const f of trash.flat())folders.delete(f);trash.length=0;record("Bin emptied")};
  extract.onclick=async()=>{
    const batch=selected();
    if(batch.length!==1||!batch[0].name.toLowerCase().endsWith(".zip"))return record("Select one ZIP archive.");
    extract.disabled=true;
    try{
      const Zip=await library("JSZip","zip"),zip=await Zip.loadAsync(batch[0]);
      const entries=Object.values(zip.files).filter(f=>!f.dir);
      if(!entries.length||entries.length>100)throw Error();
      let bytes=0;
      const out=[];
      for(const entry of entries){
        if(!live)return;
        const parts=[];
        await new Promise((resolve,reject)=>{
          const stream=entry.internalStream("uint8array");
          stream.on("data",chunk=>{
            bytes+=chunk.length;
            if(!live||bytes>100000000){stream.pause();reject(Error());return}
            parts.push(chunk);
          }).on("error",reject).on("end",resolve).resume();
        });
        const name=entry.name.split(/[\\/]/).pop().replace(/[\x00-\x1f]/g,"_");
        if(!name||name==="."||name==="..")throw Error();
        const type=({png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",pdf:"application/pdf"})[name.split(".").pop().toLowerCase()]||"";
        out.push(new File(parts,name,{type}));
      }
      if(live&&add(out))record(out.length+" extracted");
    }catch{record("Could not extract ZIP. Use an unencrypted archive under 100 files and 100 MB expanded.")}
    finally{extract.disabled=false}
  };
  load.hidden=private16||!window.indexedDB;
  function release(){
    for(const url of urls)URL.revokeObjectURL(url);
    urls.length=0;
    preview.replaceChildren();
  }
  function update(){
    release();
    const batch=files.filter(f=>chosen.has(f));
    pack.disabled=!batch.length||busy;
    status.textContent=batch.length+" selected · "+batch.reduce((n,f)=>n+f.size,0).toLocaleString()+" bytes";
    if(batch.length===1){
      const f=batch[0];
      if(/^image\/(png|jpeg|webp)$/.test(f.type)){
        const img=new Image();img.alt=f.name;urls.push(img.src=URL.createObjectURL(f));preview.append(img);
      }else if(/\.(txt|json|xml|csv|md|js|cls|html|css)$/i.test(f.name)){
        const text=document.createElement("pre");preview.append(text);
        f.slice(0,16000).text().then(s=>text.textContent=s);
      }
    }
    if(batch.length!==2)return;
    const [a,b]=batch;
    if(a.size===b.size)status.append(" · Same size");
    else if(a.size)status.append(" · Second file is "+Math.abs(100-b.size/a.size*100).toFixed(1)+"% "+(b.size>a.size?"larger":b.size<a.size?"smaller":"different in size"));
    if(batch.every(f=>/^image\/(png|jpeg|webp)$/.test(f.type)))for(const f of batch){
      const img=new Image();
      img.alt=f.name;
      urls.push(img.src=URL.createObjectURL(f));
      preview.append(img);
    }
  }
  function paint(){
    list.replaceChildren();
    for(const file of files){
      const row=document.createElement("div"),label=document.createElement("label"),box=document.createElement("input");
      box.type="checkbox";box.checked=chosen.has(file);
      box.onchange=()=>{if(box.checked)chosen.add(file);else chosen.delete(file);update()};
      label.append(box," "+(folders.get(file)?folders.get(file)+" / ":"")+file.name+" · "+file.size.toLocaleString()+" B");
      row.append(label);
      const ids=/\.pdf$/i.test(file.name)?["pdf-viewer","pdf-compressor"]: /\.(jpg|jpeg|png|webp)$/i.test(file.name)?["image-resizer","image-compressor"]:[];
      for(const id of ids){
        const btn=document.createElement("button");
        btn.textContent=itemById.get(id)[0];
        btn.onclick=()=>{transfer10={id,payload:file};location.hash="workspace"};
        row.append(btn);
      }
      list.append(row);
    }
    update();
  }
  function add(incoming,restoring=false){
    const all=[...files,...incoming,...(restoring?[]:trash.flat())];
    if(all.length>100||all.reduce((n,f)=>n+f.size,0)>100000000)return toast("Selection exceeds 100 files or 100 MB.");
    for(const f of incoming){chosen.add(f);files.push(f)}
    paint();return true;
  }
  input.onchange=()=>{add(input.files);input.value=""};
  area.ondragover=e=>e.preventDefault();
  area.ondrop=e=>{e.preventDefault();add(e.dataTransfer.files)};
  clear.onclick=()=>{for(const f of files)folders.delete(f);files.length=0;chosen.clear();paint()};
  load.onclick=()=>{
    const req=indexedDB.open("toolcut-files-11",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("files");
    req.onerror=()=>toast("Saved files unavailable");
    req.onsuccess=()=>{
      const db=req.result,tx=db.transaction("files"),cursor=tx.objectStore("files").openCursor();
      db.close();
      const batch=[];let size=0;
      cursor.onsuccess=()=>{
        const c=cursor.result;
        if(!live)return;
        if(!c)return batch.length?add(batch):toast("No saved files.");
        for(const f of c.value){
          size+=f.bytes.byteLength;
          if(size>100000000||batch.length>=100)return toast("Saved copies exceed the batch limit. Open them from the original tools.");
          batch.push(new File([f.bytes],f.name,f));
        }
        c.continue();
      };
    };
  };
  pack.onclick=async()=>{
    const batch=files.filter(f=>chosen.has(f));
    busy=pack.disabled=clear.disabled=true;
    try{
      const Zip=await library("JSZip","zip"),zip=new Zip();
      batch.forEach((f,i)=>zip.file((folders.get(f)?folders.get(f)+"/":"")+(i+1)+"-"+f.name.replace(/[\\/]/g,"_"),f));
      const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE",compressionOptions:{level:3}});
      if(live){downloadBlob(blob,"toolcut-files.zip");status.textContent=batch.reduce((n,f)=>n+f.size,0)+" bytes → "+blob.size+" ZIP bytes"}
    }catch{if(live)toast("ZIP creation failed. Try fewer files.")}
    finally{busy=clear.disabled=false;pack.disabled=!chosen.size}
  };
  if(drops18.length){add(drops18);drops18=[]}else paint();
  return ()=>{live=false;release();chosen.clear();files.length=0};
}
