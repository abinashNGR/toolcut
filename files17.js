export function manager(area){
  area.innerHTML='<a href="#home">← Home</a><h1>Files</h1><p>Drop files here or choose files. Temporary selections are cleared when you leave this page. Up to 100 files and 100 MB together.</p><input type="file" multiple aria-label="Add files"><div class="deck5"><button>Download ZIP</button><button>Clear list</button><button>Load saved copies</button></div><p role="status"></p><div class="entries17"></div><div class="compare17"></div>';
  const input=area.querySelector("input"), [pack,clear,load]=area.querySelectorAll("button"),
    status=area.querySelector("[role=status]"),list=area.querySelector(".entries17"),preview=area.lastChild;
  const files=[],chosen=new Set(),urls=[];
  let live=true,busy=false;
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
      label.append(box," "+file.name+" · "+file.size.toLocaleString()+" B");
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
  function add(incoming){
    const all=[...files,...incoming];
    if(all.length>100||all.reduce((n,f)=>n+f.size,0)>100000000)return toast("Selection exceeds 100 files or 100 MB.");
    for(const f of incoming){chosen.add(f);files.push(f)}
    paint();
  }
  input.onchange=()=>{add(input.files);input.value=""};
  area.ondragover=e=>e.preventDefault();
  area.ondrop=e=>{e.preventDefault();add(e.dataTransfer.files)};
  clear.onclick=()=>{files.length=0;chosen.clear();paint()};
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
      batch.forEach((f,i)=>zip.file((i+1)+"-"+f.name.replace(/[\\/]/g,"_"),f));
      const blob=await zip.generateAsync({type:"blob",compression:"DEFLATE",compressionOptions:{level:3}});
      if(live){downloadBlob(blob,"toolcut-files.zip");status.textContent=batch.reduce((n,f)=>n+f.size,0)+" bytes → "+blob.size+" ZIP bytes"}
    }catch{if(live)toast("ZIP creation failed. Try fewer files.")}
    finally{busy=clear.disabled=false;pack.disabled=!chosen.size}
  };
  paint();
  return ()=>{live=false;release();chosen.clear();files.length=0};
}
