// Only ToolCut-owned keys participate in export and restore.
const knownKeys = [
  "type171","contrast171","battery17","sort7","name17","landing17","minimal17","order17","color17",
  "hover11",
  "categories12",
  "motion14","backdrop14","accent15","tile16","editorWidth16","railWidth16",
  "personal13","pinFolders13","favFolders13","layout13","sort13",
  "jump11",
  "appearance",
  "lang6",
  "sizes6",
  "volume6",
  "sudokuLevel",
  "kanban",
  "compact5",
  "invoice9",
  "roomy8",
  "rail7",
  "home7",
  "widgetOrder",
  "benchSets",
  "workflows",
  "lastBench",
  "benchHistory",
  "arcadeDays",
  "visits",
  "pins",
  "shortcut",
  "historyEnabled",
  "difficulty",
  "podium",
  "favorites",
  "recent",
  "achievements",
  "dark",
  "list",
  "accent",
  "note",
  "todos",
  "expenses",
  "shopping",
  "habits",
  "deploy",
  "sound",
];
const isOwned = (k) =>
  knownKeys.includes(k) ||
  /^quest-(fraction-trail|word-workshop|sequence-steps|binary-beacon|orbit-arithmetic)$/.test(
    k,
  ) ||
  /^habit-[A-Za-z]{3} [A-Za-z]{3} \d\d \d{4}$/.test(k);
const pendingData = new Map();
// Per-tab flag only. Private tool values live in the current document's Map.
function privateFlag16(){
  try{return sessionStorage.getItem("toolcutPrivate16")==="1"}catch{return false}
}
const private16=privateFlag16();
const activity16=k=>["desktops18","desktopIndex18","challenges18","activity18"].includes(k)||k.startsWith("rounds173-")||["recent","search15","visits","lastFolder13","recentFolders14","names6","downloads16","arcadeDays"].includes(k) ||
  /^(lastBench|benchHistory|layout171)(@.+)?$/.test(k);
if(window===window.parent && !private16){
  try{
    const days=read("expiry16",0),last=read("seen16",0);
    if(days && last && Date.now()-last>=days*86400000)
      for(const key of Object.keys(localStorage).filter(activity16))localStorage.removeItem(key);
    if(days)localStorage.setItem("seen16",String(Date.now()));
  }catch{}
}
window.addEventListener("pageshow",e=>{
  if(e.persisted && (private16 || privateFlag16()!==private16))location.reload();
});
function logDownload16(name){
  if(private16 || !name || !read("downloadsOn16",false)||!read("historyEnabled",true))return;
  save("downloads16",[[name.slice(0,160),Date.now()],...read("downloads16",[])].slice(0,20));
}
document.addEventListener("click",event=>{
  const link=event.target.closest?.("a[download][href]");
  if(link)logDownload16(link.download);
},true);
function read(key, fallback) {
  if (pendingData.has(key)) return pendingData.get(key);
  if(private16)return fallback;
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  if(private16){pendingData.set(key,value);return true}
  try {
    localStorage.setItem(key, JSON.stringify(value));
    pendingData.delete(key);
    return true;
  } catch {
    pendingData.set(key, value);
    let warning = document.querySelector("#storageWarning");
    if (!warning) {
      warning = document.createElement("div");
      warning.id = "storageWarning";
      warning.setAttribute("role", "alert");
      warning.textContent =
        "Storage unavailable. Changes may be lost on reload. ";
      const exportButton = document.createElement("button");
      exportButton.textContent = "Export backup";
      exportButton.onclick = exportBackup;
      warning.append(exportButton);
      document.body.prepend(warning);
    }
    return false;
  }
}
function backupData() {
  let keys = [];
  try {
    if(!private16)keys = Object.keys(localStorage);
  } catch {}
  const snapshot = {};
  for (const key of new Set([...keys, ...pendingData.keys()]))
    if (isOwned(key)) snapshot[key] = read(key, null);
  return { version: 1, savedAt: new Date().toISOString(), data: snapshot };
}
function downloadBlob(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  logDownload16(name);
  a.click();
  if(typeof toast==="function")toast("Download requested");
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function exportBackup() {
  downloadBlob(
    new Blob([JSON.stringify(backupData(), null, 2)], {
      type: "application/json",
    }),
    "toolcut-backup.json",
  );
}
function validSetting(k, v) {
  if(k==="type171")return ["Default","Large","Extra large"].includes(v);
  if(k==="contrast171")return ["Standard","High"].includes(v);
  if(k==="name17")return typeof v==="string"&&v.length<=32;
  if(k==="landing17")return ["home","dashboard","workspace","favorites","folders","games","files"].includes(v);
  if(k==="battery17"||k==="minimal17")return typeof v==="boolean";
  if(k==="color17")return v===""||/^#[0-9a-f]{6}$/i.test(v);
  if(k==="order17")return Array.isArray(v)&&v.length<=50&&v.every(s=>typeof s==="string"&&s.length<100);
  if(k==="accent15")return accents16.includes(v);
  if(k==="tile16")return ["Automatic","Small","Medium","Large"].includes(v);
  if(k==="editorWidth16")return Number.isInteger(v)&&v>=32&&v<=68;
  if(k==="railWidth16")return Number.isInteger(v)&&v>=210&&v<=360;
  if(k==="motion14")return ["Full","Subtle","Off"].includes(v);
  if(k==="backdrop14")return ["Mesh","Soft","Plain"].includes(v);
  if(k==="personal13")return Array.isArray(v) && v.every(f=>f && typeof f.id==="string" &&
    /^mine-[a-z0-9-]+$/.test(f.id) && typeof f.name==="string" && f.name.trim() && f.name.length<=48 &&
    ["blue","jade","rose","violet","sky","amber"].includes(f.color) &&
    Array.isArray(f.ids) && f.ids.every(id=>typeof id==="string" && /^[a-z0-9-]+$/.test(id))) &&
    v.length===new Set(v.map(f=>f.id)).size;
  if(["pinFolders13","favFolders13"].includes(k))return Array.isArray(v) &&
    v.every(id=>typeof id==="string" && /^[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(id));
  if(k==="layout13")return ["Folders","Explorer","List","Tiles"].includes(v);
  if(k==="sort13")return ["Name","Most used","Recently used"].includes(v);
  if(k==="categories12")return Array.isArray(v) && v.length<=Object.keys(groups).length && v.every(x=>typeof x==="string" && Object.hasOwn(groups,x));
  if (k === "sort7")
    return ["Default order", "A to Z", "Z to A", "Favorites first"].includes(v);
  if (k === "appearance")
    return ["Light", "Dark", "AMOLED", "System"].includes(v);
  if (k === "lang6") return ["English", "हिन्दी", "ଓଡ଼ିଆ"].includes(v);
  if (k === "sizes6")
    return (
      v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      Object.values(v).every((n) => [70, 85, 100].includes(n))
    );
  if (k === "volume6") return Number.isInteger(v) && v >= 0 && v <= 100;
  const ids = (a) =>
    Array.isArray(a) &&
    a.length <= 8 &&
    a.every((id) => typeof id === "string" && itemById.has(id));
  if (k === "widgetOrder")
    return (
      Array.isArray(v) && v.length <= 5 && v.every((x) => typeof x === "string")
    );
  if(k==="invoice9") return Array.isArray(v) && v.length===4 && v.every(x=>typeof x==="string") && ["Classic","Ocean","Forest","Plum","Slate"].includes(v[3]);
  if (k === "home7") return Array.isArray(v) && v.length <= 50 && v.every(x => typeof x === "string");
  if (["compact5","roomy8","rail7","hover11"].includes(k)) return typeof v === "boolean";
  if (k === "benchSets")
    return (
      Array.isArray(v) &&
      v.every((x) => x && typeof x.title === "string" && ids(x.ids))
    );
  if (k === "benchHistory") return Array.isArray(v) && v.every(ids);
  if (k === "lastBench") return ids(v);
  if (k === "visits")
    return (
      !!v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      Object.entries(v).every(
        ([id, n]) => itemById.has(id) && Number.isSafeInteger(n) && n >= 0,
      )
    );
  if (k === "arcadeDays")
    return Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger);
  if (k.startsWith("quest-"))
    return (
      !!v &&
      [v.round, v.score, v.seed].every(Number.isSafeInteger) &&
      v.round >= 0 &&
      v.round <= 12
    );
  if (k === "workflows")
    return (
      Array.isArray(v) &&
      v.every(
        (x) =>
          x &&
          typeof x.name === "string" &&
          ["Developer", "Images", "Documents"].includes(x.kind) &&
          [x.width, x.quality].every((n) => typeof n === "string") &&
          Array.isArray(x.steps) &&
          x.steps.length <= 15 &&
          x.steps.every(
            (n) => typeof n === "string" && /^[a-zA-Z ]{1,40}$/.test(n),
          ),
      )
    );
  if (k === "difficulty" || k === "sudokuLevel") return [0, 1, 2].includes(v);
  if (k === "shortcut") return ["k", "j", "y"].includes(v);
  if (k === "jump11") return typeof v==="string" && /^(|[a-z])$/.test(v);
  if (k === "historyEnabled") return typeof v === "boolean";
  if (k === "kanban")
    return (
      Array.isArray(v) &&
      v.every(
        (r) =>
          Array.isArray(r) &&
          typeof r[0] === "string" &&
          [0, 1, 2].includes(r[1]),
      )
    );
  if (k === "podium")
    return (
      Array.isArray(v) &&
      v.every(
        (r) =>
          Array.isArray(r) &&
          typeof r[0] === "string" &&
          r.length === 4 &&
          r.slice(1).every(Number.isFinite),
      )
    );

  if (["list", "dark", "sound"].includes(k)) return typeof v === "boolean";
  if (k === "accent") return ["Violet", "Ocean", "Rose", "Forest", "Amber", "Indigo"].includes(v);
  if (k === "note") return typeof v === "string";
  if (k === "achievements")
    return (
      !!v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      Object.values(v).every(Number.isFinite)
    );
  if (!Array.isArray(v)) return false;
  if (["shopping", "expenses"].includes(k))
    return v.every(
      (r) =>
        Array.isArray(r) && typeof r[0] === "string" && Number.isFinite(r[1]),
    );
  if (k === "todos")
    return v.every(
      (t) => t && typeof t.name === "string" && typeof t.done === "boolean",
    );
  if (k === "deploy" || k.startsWith("habit-"))
    return v.every(Number.isInteger);
  return v.every((x) => typeof x === "string");
}
function restoreSnapshot(snapshot) {
  if(private16)return;
  const values = Object.entries(snapshot?.data || {}).map(([key, value]) => {
    // Older backups can contain links to retired pages. Keep the remaining data.
    if (
      key === "visits" &&
      value &&
      typeof value === "object" &&
      !Array.isArray(value)
    )
      return [
        key,
        Object.fromEntries(
          Object.entries(value).filter(([id]) => itemById.has(id)),
        ),
      ];
    return [key, value];
  });
  if (
    snapshot?.version !== 1 ||
    !values.length ||
    !values.every(([k, v]) => isOwned(k) && validSetting(k, v))
  )
    throw Error("Invalid ToolCut backup.");
  if (!confirm("Replace matching saved data with this backup?")) return;
  const old = values.map(([k]) => [k, localStorage.getItem(k)]);
  try {
    for (const [k, v] of values) localStorage.setItem(k, JSON.stringify(v));
  } catch {
    for (const [k] of old) localStorage.removeItem(k);
    for (const [k, v] of old) if (v !== null) localStorage.setItem(k, v);
    throw Error("Restore failed. Check available storage.");
  }
  location.reload();
}
function snapshotDB(mode, record) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("toolcut-backup", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("snapshots");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result,
        tx = db.transaction("snapshots", mode),
        store = tx.objectStore("snapshots");
      const request = record ? store.put(record, "last") : store.get("last");
      tx.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
function backupPanel() {
  if(private16){const slot=document.createElement("section");main.append(slot);import("./desktop.js").then(m=>m.storage16(slot)).catch(()=>toast("Storage settings unavailable"));return}
  const section = document.createElement("section");
  section.className = "backup";
  section.innerHTML =
    '<h2>Backup and restore</h2><p>A backup includes personal notes, lists, preferences and scores. Keep the JSON file private. A device snapshot stays in this browser.</p><div class="row"><button class="action">Export JSON</button><button>Create snapshot</button><button>Restore snapshot</button><button>Import JSON</button><input type="file" hidden accept=".json" aria-label="Import backup"></div>';
  main.append(section);
  import("./desktop.js").then(m=>m.storage16(section)).catch(()=>toast("Storage settings unavailable"));
  const [download, create, restore, choose] =
      section.querySelectorAll("button"),
    file = section.querySelector("input");
  download.onclick = exportBackup;
  create.onclick = async () => {
    try {
      await snapshotDB("readwrite", backupData());
      toast("Device snapshot saved");
    } catch {
      toast("Snapshot unavailable. Export JSON instead.");
    }
  };
  restore.onclick = async () => {
    try {
      const record = await snapshotDB("readonly");
      if (!record) return toast("No snapshot available");
      restoreSnapshot(record);
    } catch (e) {
      toast(e.message);
    }
  };
  choose.onclick = () => file.click();
  file.onchange = async () => {
    try {
      restoreSnapshot(JSON.parse(await file.files[0].text()));
    } catch {
      toast("Unable to restore this file. Check backup and storage.");
    } finally {
      file.value = "";
    }
  };
}
