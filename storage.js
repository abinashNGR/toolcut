// Only ToolCut-owned keys participate in export and restore.
const knownKeys = [
  "sudokuLevel",
  "kanban",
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
  knownKeys.includes(k) || /^habit-[A-Za-z]{3} [A-Za-z]{3} \d\d \d{4}$/.test(k);
const pendingData = new Map();
function read(key, fallback) {
  if (pendingData.has(key)) return pendingData.get(key);
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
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
    keys = Object.keys(localStorage);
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
  a.click();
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
  if (k === "difficulty" || k === "sudokuLevel") return [0, 1, 2].includes(v);
  if (k === "shortcut") return ["k", "j", "y"].includes(v);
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
  if (k === "accent") return ["Violet", "Ocean", "Rose", "Forest"].includes(v);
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
  const values = Object.entries(snapshot?.data || {});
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
  const section = document.createElement("section");
  section.className = "backup";
  section.innerHTML =
    '<h2>Backup and restore</h2><p>A backup includes personal notes, lists, preferences and scores. Keep the JSON file private. A device snapshot stays in this browser.</p><div class="row"><button class="action">Export JSON</button><button>Create snapshot</button><button>Restore snapshot</button><button>Import JSON</button><input type="file" hidden accept=".json" aria-label="Import backup"></div>';
  main.append(section);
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
