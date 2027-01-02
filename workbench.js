export function workbench() {
  const incoming=transfer10;
  transfer10=null;
  const shelf = document.createElement("section");
  shelf.className = "bench";
  shelf.innerHTML =
    '<div class="benchHead"><div><small>TOOLCUT / WORKSPACE</small><h1>My workspace</h1></div><button id="openTool">＋ Add tool</button><button id="splitView">Split view</button><button id="focusView">Focus</button><button id="brOptions">Sessions</button></div><div class="benchTabs" aria-label="Open tools"></div><div id="benchTools"><button id="send">Send result →</button><select id="destinationTab" aria-label="Destination tool"></select><label><input type="checkbox" id="persist"> Save text drafts on this device</label></div><div class="panes"></div><dialog class="palette"><div><h2>Open a tool</h2><button aria-label="Close tool picker">×</button></div><input type="search" aria-label="Find tool" placeholder="Search 300 tools"><section></section></dialog><dialog class="sessions"><div><h2>Sessions & collections</h2><button aria-label="Close sessions">×</button></div><p>Save sets of tools. Files and results stay in the current tabs. Drafts include plain text areas only, up to 50,000 characters each. Avoid saving sensitive information.</p><input placeholder="Collection name" aria-label="Collection name"><button id="collect">Save collection</button><section></section><button id="clearBench">Clear session history and drafts</button></dialog>';
  const command=document.createElement("button");
  command.textContent="Commands";command.title="Ctrl + Shift + K";command.onclick=launch8;
  shelf.querySelector(".benchHead").append(command);
  const desktop=document.createElement("a");
  desktop.href="#desktop";desktop.textContent="Floating desktop ↗";
  shelf.querySelector(".benchHead").append(desktop);
  main.append(shelf);
  import("./desktop.js").then(m=>m.navigator16(shelf,open)).catch(()=>toast("Folder panel unavailable. Use Add tool."));
  scratch12(shelf);
  const panes = $(".panes"),
    tabs = [],
    bar = $(".benchTabs"),
    choice = $("#destinationTab"),
    picker = $(".palette"),
    options = $(".sessions"),
    query = picker.querySelector("input"),
    persist = $("#persist");
  let selected,
    other,
    split = false,
    timer,
    closed = false;
  const size = document.createElement("label");
  size.className="resize9";
  size.innerHTML='Left pane <input type="range" min="30" max="70" value="50"><span>50%</span>';
  const slider=size.querySelector("input");
  slider.oninput=()=>{
    panes.style.setProperty("--left9",slider.value+"fr");
    panes.style.setProperty("--right9",(100-slider.value)+"fr");
    size.lastChild.textContent=slider.value+"%";
    if(read("historyEnabled",true))save("divider12",slider.value);
  };
  if(read("historyEnabled",true)){
    slider.value=read("divider12","50");
    slider.oninput();
  }
  panes.before(size);
  size.hidden=true;
  const valid = (id) => tools.includes(itemById.get(id));
  const clean = (ids) =>
    Array.isArray(ids) ? [...new Set(ids.filter(valid))].slice(0, 8) : [];
  const sets = read("benchSets", []).filter(
    (a) => a && typeof a.title === "string" && clean(a.ids).length,
  );
  const projects = read("projects6", []);
  const project = projects.find(
    (x) => x.id === new URLSearchParams(location.search).get("project"),
  );
  const suffix = project ? "@" + project.id : "";
  const historyKey = "benchHistory" + suffix,
    lastKey = "lastBench" + suffix;
  const draftKey = (id) => "draft-" + id + suffix;
  const projectBar = document.createElement("div");
  projectBar.className = "deck5";
  projectBar.innerHTML =
    '<label>Project <select id="project6"><option value="">Default</option></select></label><button>New project</button><button>Delete project</button>';
  $(".benchTabs").before(projectBar);
  const picker6 = $("#project6"),
    [create, remove] = projectBar.querySelectorAll("button");
  projects.forEach((p) => picker6.add(new Option(p.name, p.id)));
  picker6.value = project?.id || "";
  remove.disabled = !project;
  function go(id) {
    location.href = "./" + (id ? "?project=" + id : "") + "#workspace";
  }
  picker6.onchange = () => {
    if (
      confirm("Switch projects? Unsaved inputs and selected files will close.")
    )
      go(picker6.value);
    else picker6.value = project?.id || "";
  };
  create.onclick = () => {
    const name = prompt(
      "Project name. This opens a fresh workspace and closes unsaved inputs.",
    )?.trim();
    if (!name) return;
    if (projects.some((p) => p.name === name))
      return toast("Choose another name.");
    const id = crypto.randomUUID();
    if (save("projects6", [...projects, { id, name }])) go(id);
  };
  remove.onclick = () => {
    if (!project || !confirm("Delete this project and its saved drafts?"))
      return;
    persist.checked = false;
    clearProject6(project.id, true);
    save(
      "projects6",
      projects.filter((x) => x.id !== project.id),
    );
    go("");
  };
  let old = read(historyKey, [])
    .map(clean)
    .filter((x) => x.length);
  persist.checked = read("benchConsent", false) === true;
  function button(title, fn) {
    const b = document.createElement("button");
    b.textContent = title;
    b.onclick = fn;
    return b;
  }
  function inside(t) {
    return t?.frame.contentDocument;
  }
  function saveDraft(t) {
    if (!persist.checked || !t.ready || t.transient) return;
    const el = inside(t)?.querySelector("#work textarea:not([readonly])");
    if (!el || el.type === "password") return;
    if (el.value.length > 50000) {
      save(draftKey(t.id), null);
      toast("Draft too long to save");
      return;
    }
    save(draftKey(t.id), el.value);
  }
  let serial=0,dragTab=null,restoring=true;
  const layoutKey="layout171"+suffix;
  const saved=read("historyEnabled",true)?read(layoutKey,{}):{};
  const closedTabs=[];
  function open(id,copy=false,meta={}) {
    copy=copy===true;
    if (!valid(id)) return;
    const found = tabs.find((t) => t.id === id && !t.copy);
    if (found && !copy) return activate(found);
    if (tabs.length >= 8) return toast("Close a tab before opening another.");
    const item = itemById.get(id),
      frame = document.createElement("iframe"),
      box = document.createElement("div"),
      t = { id, uid:copy?id+"#"+(++serial):id, title:meta.title||item[0], pinned:!!meta.pinned, copy, transient:copy, frame, box };
    box.className = "slot loading";
    frame.title = t.title;
    frame.onload = () => {
      if (closed || !tabs.includes(t)) return;
      const doc = inside(t);
      box.classList.remove("loading");
      if (!doc?.querySelector("#work"))
        return toast("Could not open " + t.title);
      t.ready = true;
      const area = doc.querySelector("#work textarea:not([readonly])"),
        draft = read(draftKey(id), null);
      if (incoming?.id===id && incoming.payload!=null) {
        const data=incoming.payload;
        incoming.payload=null;
        t.transient=true;
        const upload=doc.querySelector("#work input[type=file]");
        if(typeof data==="string" && area){
          area.value=data;
          area.dispatchEvent(new Event("input",{bubbles:true}));
        } else if(upload && data instanceof File){
          const transfer=new DataTransfer();
          // Keep binary readers' ArrayBuffer checks in the receiving window.
          transfer.items.add(new frame.contentWindow.File([data], data.name, {
            type: data.type, lastModified: data.lastModified
          }));
          upload.files=transfer.files;
          upload.dispatchEvent(new Event("change",{bubbles:true}));
        } else toast("Choose the input in the opened tool.");
      } else if (!copy && area && persist.checked && typeof draft === "string") {
        area.value = draft;
        area.dispatchEvent(new Event("input", { bubbles: true }));
      }
      doc.addEventListener("input", () => {
        clearTimeout(t.timeout);
        t.timeout = setTimeout(() => saveDraft(t), 450);
      });
      doc.addEventListener("keydown", hotkey);
      doc.addEventListener("dragstart",e=>{
        if(t!==selected||!e.target.closest("a[download]"))return;
        e.dataTransfer.setData("application/x-toolcut-result",id);
        e.dataTransfer.effectAllowed="copy";
      });
      doc.addEventListener("pointerdown", () => {
        if (selected !== t) {
          selected = t;
          other = tabs.find((x) => x !== t && !x.box.hidden);
          paint(false);
        }
      });
    };
    frame.src = hrefFor(item) + "?embedded=1";
    box.append(frame);
    panes.append(box);
    tabs.push(t);
    if(!restoring && t.pinned)tabs.sort((a,b)=>Number(b.pinned)-Number(a.pinned));
    activate(t);
  }
  function activate(t) {
    if (t !== selected) {
      other = selected;
      selected = t;
    }
    paint();
  }
  function remember() {
    if (!read("historyEnabled", true)) return;
    if(restoring)return;
    save(layoutKey,{split,active:tabs.indexOf(selected),second:tabs.indexOf(other),tabs:tabs.map(({id,title,pinned,copy})=>({id,title,pinned,copy}))});
    const ids = [...new Set(tabs.map((t) => t.id))];
    save(lastKey, ids);
    if (ids.length) {
      const history = [
        ids,
        ...old.filter((x) => x.join() !== ids.join()),
      ].slice(0, 6);
      save(historyKey, history);
    }
  }
  let closedTool;
  const actions=document.createElement("dialog");
  actions.className="dialog13 tabActions171";
  actions.setAttribute("aria-label","Tab actions");
  shelf.append(actions);
  function move(t,to){
    const i=tabs.indexOf(t);
    if(i<0||!tabs[to]||tabs[to].pinned!==t.pinned)return;
    tabs.splice(to,0,...tabs.splice(i,1));paint();
  }
  function menu(){
    const t=selected;
    actions.replaceChildren();
    function add(label,fn){actions.append(button(label,()=>{actions.close();fn()}))}
    add("Close menu",()=>{});
    if(t){
      const title=document.createElement("input");
      title.value=t.title;title.maxLength=40;title.setAttribute("aria-label","Tab name");
      actions.append(title);
      add("Rename",()=>{t.frame.title=t.title=title.value.trim()||itemById.get(t.id)[0];paint()});
      add(t.pinned?"Unpin tab":"Pin tab",()=>{
        t.pinned=!t.pinned;tabs.sort((a,b)=>Number(b.pinned)-Number(a.pinned));paint();
      });
      add("Duplicate tool",()=>open(t.id,true,{title:t.title+" (copy)"}));
      add("Move left",()=>move(t,tabs.indexOf(t)-1));
      add("Move right",()=>move(t,tabs.indexOf(t)+1));
    }
    for(const entry of closedTabs)
      add("Reopen "+entry.title,()=>{
        if(tabs.length>=8)return toast("Close a tab first.");
        closedTabs.splice(closedTabs.indexOf(entry),1);
        open(entry.id,entry.copy,entry);
      });
    const help=document.createElement("p");
    help.textContent="Alt + 1–8 switches tabs. Ctrl or ⌘ + K opens the picker. Use Sessions to save a template. Copies open fresh and do not save drafts. Reopening restores tools, not files.";
    actions.append(help);
    actions.showModal();
  }
  $("#brOptions").after(button("Tab actions",menu));
  const next10=document.createElement("div");
  next10.className="deck5 next10";
  $("#benchTools").after(next10);
  function paint(reorder = true) {
    next10.replaceChildren();
    if(closedTool && !tabs.some(t=>t.id===closedTool&&!t.copy))
      next10.append(button("Reopen "+itemById.get(closedTool)[0],()=>{
        if(tabs.length>=8)return toast("Close a tab first.");
        const id=closedTool;
        closedTool=null;
        const i=closedTabs.findIndex(t=>t.id===id&&!t.copy);
        open(id,false,i<0?{}:closedTabs.splice(i,1)[0]);
      }));
    const next={
      "json-formatter":["json-to-apex","json-to-csv"],
      "csv-to-json":["json-formatter","json-to-apex"],
      "csv-editor":["csv-to-json"],"xml-formatter":["flow-map","metadata-compare"],
      "image-compressor":["pdf-desk","layered-image-editor"],
      "layered-image-editor":["image-compressor"],
      "pdf-desk":["pdf-compressor","pdf-to-word"],
      "word-counter":["text-compare"],"json-to-apex":["apex-formatter"],
      "audio-cutter":["audio-normalizer"],"video-timeline":["video-to-gif"]
    }[selected?.id] || [];
    for(const id of next){
      if(valid(id) && !tabs.some(t=>t.id===id))
        next10.append(button("Add "+itemById.get(id)[0],()=>open(id)));
    }
    bar.replaceChildren();
    choice.replaceChildren();
    if (!tabs.includes(other) || selected === other)
      other = tabs.find((t) => t !== selected);
    const dual = !!(split && other);
    panes.classList.toggle("dual", dual);
    size.hidden=!dual;
    for (const t of tabs) {
      const wrap = document.createElement("span"),
        tab = button(t.title, () => activate(t)),
        close = button("×", () => {
          if(t.pinned)return toast("Unpin the tab to close it.");
          closedTabs.unshift({id:t.id,title:t.title,copy:t.copy});
          closedTabs.length=Math.min(6,closedTabs.length);
          saveDraft(t);
          clearTimeout(t.timeout);
          closedTool=t.copy?null:t.id;
          tabs.splice(tabs.indexOf(t), 1);
          t.box.remove();
          if (selected === t) selected = tabs.includes(other) ? other : tabs[0];
          paint();
        });
      close.setAttribute("aria-label", "Close " + t.title);
      tab.setAttribute("aria-pressed", selected === t);
      tab.title="Drop a result here to transfer it";
      tab.ondragover=e=>{
        if(t!==selected&&e.dataTransfer.types.includes("application/x-toolcut-result")){
          e.preventDefault();
          tab.classList.add("drop17");
        }
      };
      tab.ondragleave=()=>tab.classList.remove("drop17");
      tab.ondrop=e=>{
        e.preventDefault();
        tab.classList.remove("drop17");
        if(t===selected||e.dataTransfer.getData("application/x-toolcut-result")!==selected?.id)return;
        choice.value=t.uid;
        $("#send").click();
      };
      wrap.draggable=true;
      wrap.classList.toggle("pinned171",t.pinned);
      wrap.ondragstart=e=>{dragTab=t;e.dataTransfer.setData("text/plain",t.title)};
      wrap.ondragover=e=>{if(dragTab)e.preventDefault()};
      wrap.ondrop=e=>{if(dragTab){e.preventDefault();move(dragTab,tabs.indexOf(t));dragTab=null}};
      wrap.ondragend=()=>dragTab=null;
      wrap.append(tab, close);
      bar.append(wrap);
      t.box.hidden = t !== selected && !(dual && t === other);
      t.box.classList.toggle("current", selected === t);
      if (reorder) t.box.style.order = t === selected ? 0 : 1;
      if (t !== selected) choice.add(new Option(t.title, t.uid));
      const doc = inside(t);
      if (doc?.body) {
        doc.body.classList.toggle(
          "dark",
          document.body.classList.contains("dark"),
        );
        doc.body.dataset.accent = document.body.dataset.accent;
      }
    }
    if (other) choice.value = other.uid;
    $("#send").disabled = tabs.length < 2;
    choice.disabled = tabs.length < 2;
    $("#splitView").setAttribute("aria-pressed", dual);
    panes.querySelector(".emptyBench")?.remove();
    if (!tabs.length) {
      const empty = button("＋ Choose a tool to begin", launch);
      empty.className = "emptyBench";
      panes.append(empty);
    }
    remember();
  }
  function launch() {
    query.value = "";
    suggest();
    picker.showModal();
    query.focus();
  }
  function suggest() {
    const list = picker.querySelector("section");
    list.replaceChildren();
    const results = query.value.trim()
      ? rankItems(query.value.toLowerCase().trim()).filter((x) =>
          tools.includes(x),
        )
      : tools;
    for (const item of results)
      list.append(
        button(item[0] + " · " + item[5], () => {
          picker.close();
          open(slug(item));
        }),
      );
    if (!results.length) list.textContent = "No matching tools.";
  }
  function hotkey(e) {
    if(actions.open)return;
    if(e.altKey && !e.ctrlKey && !e.metaKey && !picker.open && !options.open && /^Digit[1-8]$/.test(e.code)){
      const tab=tabs[Number(e.code.at(-1))-1];
      if(tab){e.preventDefault();activate(tab);bar.querySelector("[aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"})}
      return;
    }
    if (
      (e.ctrlKey || e.metaKey) &&
      ["k", read("shortcut", "k")].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!options.open && !picker.open){
        if(e.shiftKey)launch8();else launch();
      }
    }
  }
  document.addEventListener("keydown", hotkey, true);
  query.oninput = suggest;
  query.onkeydown = (e) => {
    if (e.key === "Enter")
      picker.querySelector(":scope > section button")?.click();
  };
  for (const d of [picker, options])
    d.querySelector("button").onclick = () => d.close();
  $("#openTool").onclick = launch;
  $("#splitView").onclick = () => {
    split = !split || tabs.length < 2;
    if (tabs.length < 2) launch();
    paint();
  };
  $("#focusView").onclick = () =>
    $("#focusView").setAttribute(
      "aria-pressed",
      document.body.classList.toggle("focused"),
    );
  $("#send").onclick = () => {
    const dest = tabs.find((t) => t.uid === choice.value),
      src = inside(selected),
      target = inside(dest);
    if (!dest?.ready || !selected?.ready)
      return toast("Wait for both tools to load.");
    const link = src.querySelector(
        "#result a[download],#download[download][href]",
      ),
      file = target.querySelector("#work input[type=file]");
    const field = target.querySelector("#work textarea:not([readonly])"),
      text =
        src.querySelector("output")?.textContent ||
        src.querySelector("#work textarea")?.value;
    if (file && link) {
      const source = link.href;
      if (!source.startsWith("blob:"))
        return toast("Download this file to transfer it manually.");
      fetch(source)
        .then((r) => r.blob())
        .then((blob) => {
          const f = new dest.frame.contentWindow.File([blob], link.download, { type: blob.type }),
            dt = new DataTransfer();
          if (
            file.accept &&
            !file.accept.split(",").some((v) => {
              const k = v.trim().toLowerCase();
              return k.startsWith(".")
                ? f.name.toLowerCase().endsWith(k)
                : k.endsWith("/*")
                  ? f.type.startsWith(k.slice(0, -1))
                  : f.type === k;
            })
          )
            return toast("File type is incompatible.");
          if (
            !file.isConnected ||
            !tabs.includes(dest) ||
            (file.files.length && !confirm("Replace the selected files?"))
          )
            return;
          dt.items.add(f);
          file.files = dt.files;
          file.dispatchEvent(new Event("change", { bubbles: true }));
          activate(dest);
          toast("File transferred");
        })
        .catch(() =>
          toast("File transfer unavailable. Download and select the file."),
        );
    } else if (field && text) {
      if (field.value && !confirm("Replace the text in " + dest.title + "?"))
        return;
      field.value = text;
      field.dispatchEvent(new Event("input", { bubbles: true }));
      activate(dest);
      field.focus();
      toast("Text transferred");
    } else
      toast(
        "Run the source tool and choose a compatible text or file destination.",
      );
  };
  function forgetDrafts() {
    for (const p of projects) clearProject6(p.id, true, true);
    for (const t of tools) {
      const k = "draft-" + slug(t);
      try {
        if(!private16)localStorage.removeItem(k);
        pendingData.delete(k);
      } catch {
        toast("Storage unavailable");
      }
    }
  }
  persist.onchange = () => {
    if (
      persist.checked &&
      !confirm(
        "Save plain textarea contents locally, including pasted text? Do not use for confidential data.",
      )
    )
      persist.checked = false;
    save("benchConsent", persist.checked);
    if (persist.checked) tabs.forEach(saveDraft);
    else forgetDrafts();
  };
  const share=button("Export collections",()=>{
    if(!sets.length)return toast("Save a collection first.");
    const data=sets.map(({title,ids})=>({title,ids:clean(ids)}));
    downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),"toolcut-collections.json");
  });
  const importPicker=document.createElement("input");
  importPicker.type="file";
  importPicker.accept=".json";
  importPicker.hidden=true;
  importPicker.setAttribute("aria-label","Import collections file");
  const report=document.createElement("p");
  report.setAttribute("role","status");
  importPicker.onchange=async()=>{
    const file=importPicker.files[0];
    importPicker.value="";
    if(!file)return;
    try{
      if(file.size>200000)throw Error();
      const data=JSON.parse(await file.text());
      if(!Array.isArray(data)||!data.length||data.length>100)throw Error();
      const incoming=data.map(x=>{
        const ids=clean(x.ids);
        if(!ids.length||ids.length!==x.ids.length||typeof x.title!=="string"||!x.title.trim()||x.title.length>200)throw Error();
        return {title:x.title.trim(),ids};
      });
      if(!importPicker.isConnected)return;
      let count=0;
      for(const entry of incoming){
        if(sets.some(s=>s.title===entry.title&&s.ids.join()===entry.ids.join()))continue;
        sets.push(entry);
        count++;
      }
      save("benchSets",sets);
      listSets();
      report.textContent="Collections imported · "+count;
    }catch{report.textContent="Choose a valid ToolCut collection file with up to 100 collections."}
  };
  $("#collect").after(share,button("Import collections",()=>importPicker.click()),importPicker,report);
  const prefs=["tile16","railWidth16","editorWidth16","type171","contrast171","motion14","accent15","battery17"];
  const prefFile=document.createElement("input");
  prefFile.type="file";prefFile.accept=".json";prefFile.hidden=true;
  prefFile.setAttribute("aria-label","Import workspace preferences file");
  const exportPrefs=button("Export preferences",()=>{
    const settings=Object.fromEntries(prefs.map(k=>[k,read(k,null)]).filter(([k,v])=>validSetting(k,v)));
    downloadBlob(new Blob([JSON.stringify({version:1,settings})],{type:"application/json"}),"toolcut-preferences.json");
  });
  prefFile.onchange=async()=>{
    const file=prefFile.files[0];prefFile.value="";
    if(!file)return;
    try{
      if(file.size>10000)throw Error();
      const data=JSON.parse(await file.text());
      if(data.version!==1||!data.settings||Array.isArray(data.settings)||typeof data.settings!=="object")throw Error();
      const values=Object.entries(data.settings);
      if(!values.every(([k,v])=>prefs.includes(k)&&validSetting(k,v)))throw Error();
      if(!shelf.isConnected)return;
      for(const [k,v] of values)save(k,v);
      display14();
      report.textContent=values.length+" preferences imported. Reopen Workspace for pane changes.";
    }catch{report.textContent="Invalid workspace preferences."}
  };
  report.before(exportPrefs,button("Import preferences",()=>prefFile.click()),prefFile);
  let removedSet=null;
  function listSets() {
    const list = options.querySelector("section");
    list.replaceChildren();
    function row(label, ids, remove) {
      const r = document.createElement("div");
      r.append(
        button(label, () => {
          options.close();
          clean(ids).forEach(open);
        }),
      );
      if (remove) r.append(button("Remove", remove));
      list.append(r);
    }
    sets.forEach((s, i) =>
      row(s.title, s.ids, () => {
        removedSet={index:i,entry:sets.splice(i,1)[0]};
        save("benchSets", sets);
        listSets();
      }),
    );
    if(removedSet)list.append(button("Undo removal",()=>{
      sets.splice(removedSet.index,0,removedSet.entry);
      removedSet=null;
      save("benchSets",sets);
      listSets();
    }));
    if (read("historyEnabled", true))
      old.forEach((ids) =>
        row(ids.map((id) => itemById.get(id)[0]).join(" + "), ids),
      );
  }
  $("#collect").onclick = () => {
    const n = options.querySelector("input");
    if (!n.value.trim() || !tabs.length)
      return toast("Name the collection and open at least one tool.");
    sets.unshift({ title: n.value.trim(), ids: tabs.map((t) => t.id) });
    save("benchSets", sets);
    n.value = "";
    listSets();
  };
  $("#brOptions").onclick = () => {
    listSets();
    options.showModal();
  };
  $("#clearBench").onclick = () => {
    old = [];closedTabs.length=0;save(layoutKey,{});
    save(historyKey, []);
    save(lastKey, []);
    closedTool=null;
    next10.replaceChildren();
    persist.checked = false;
    persist.onchange();
    listSets();
  };
  const observer = new MutationObserver(() => paint(false));
  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ["class", "data-accent"],
  });
  const flush = () => tabs.forEach(saveDraft);
  window.addEventListener("pagehide", flush);
  cleanup = () => {
    closed = true;
    document.removeEventListener("commands18",populateCommands);
    flush();
    observer.disconnect();
    document.body.classList.remove("focused");
    document.removeEventListener("keydown", hotkey, true);
    window.removeEventListener("pagehide", flush);
    tabs.forEach((t) => clearTimeout(t.timeout));
  };
  function populateCommands(e){
    for(const t of tabs)e.detail.push(["Switch to "+t.title,()=>activate(t),"Open tab"]);
    for(const t of closedTabs)e.detail.push(["Reopen "+t.title,()=>{
      if(tabs.length>=8)return toast("Close a tab first");
      closedTabs.splice(closedTabs.indexOf(t),1);open(t.id,t.copy,t);
    },"Closed tab"]);
  }
  document.addEventListener("commands18",populateCommands);
  const previous = read("historyEnabled", true) ? clean(read(lastKey, [])) : [];
  const requested = new URLSearchParams(location.search).get("tool");
  const initial = previous.length
    ? previous
    : ["json-formatter", "json-to-apex"];
  if(incoming && valid(incoming.id)){
    initial.filter(id=>id!==incoming.id).slice(0,7).forEach(open);
    open(incoming.id);
  } else if(!requested && Array.isArray(saved.tabs)&&saved.tabs.length&&saved.tabs.length<=8&&saved.tabs.every(t=>t&&valid(t.id))){
    saved.tabs.forEach(t=>open(t.id,t.copy,t));
    selected=tabs[saved.active]||tabs[0];other=tabs[saved.second];
    split=!!saved.split;
  } else initial.forEach(id=>open(id));
  if (valid(requested)) open(requested);
  restoring=false;paint();
}

// Scratch data belongs to this workspace visit only.
function scratch12(shelf){
  const pad=document.createElement("aside");
  pad.hidden=true;
  pad.className="scratch12";
  pad.setAttribute("aria-label","Scratchpad");
  pad.innerHTML='<button type="button">Close</button><label>Temporary notes<textarea rows="4" placeholder="Cleared when you leave the workspace"></textarea></label><div><input type="number" aria-label="First number" step="any"><select aria-label="Operator"><option>+</option><option>−</option><option>×</option><option>÷</option></select><input type="number" aria-label="Second number" step="any"></div><span role="status"></span><button type="button">Append result</button>';
  const toggle=document.createElement("button");
  toggle.textContent="Scratchpad";
  toggle.setAttribute("aria-expanded","false");
  shelf.querySelector(".benchHead").append(toggle);
  shelf.append(pad);
  const notes=pad.querySelector("textarea"), [a,b]=pad.querySelectorAll("input"),
    op=pad.querySelector("select"), result=pad.querySelector("span"), append=pad.lastChild;
  function update(){
    const x=a.valueAsNumber,y=b.valueAsNumber,v=[x+y,x-y,x*y,x/y][op.selectedIndex];
    append.disabled=!Number.isFinite(v);
    result.textContent=Number.isNaN(x+y)?"Enter two numbers":append.disabled?"Undefined result":String(+v.toPrecision(14));
  }
  toggle.onclick=pad.firstChild.onclick=()=>{
    pad.hidden=!pad.hidden;
    toggle.setAttribute("aria-expanded",String(!pad.hidden));
    (pad.hidden?toggle:notes).focus();
  };
  pad.oninput=update;
  append.onclick=()=>notes.setRangeText(a.value+" "+op.value+" "+b.value+" = "+result.textContent+"\n",notes.value.length,notes.value.length,"end");
  update();
}
