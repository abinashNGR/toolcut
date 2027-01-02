function softReveal(el, scale = 1) {
  if (!el?.animate || !animated14())
    return;
  el.animate(
    [
      {
        opacity: 0.56,
        transform: scale === 1 ? "none" : "scale(" + scale + ")",
      },
      { opacity: 1, transform: "none" },
    ],
    { duration: 170, easing: "cubic-bezier(.2,.75,.3,1)" },
  );
}
let toastTimer;
function toast(text,undo) {
  const el = $("#toast");
  el.dataset.kind=/error|failed|unavailable|unable|incompatible/i.test(text)?"error":/choose|select|first|limit|close/i.test(text)?"notice":"success";
  el.textContent = text;
  if(undo){
    const button=document.createElement("button");
    button.textContent="Undo";
    button.onclick=()=>{undo();toast("Undone")};
    el.append(" ",button);
  }
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), undo?7000:2500);
}
const accents16=["Violet","Ocean","Rose","Forest","Amber","Indigo","Berry","Teal"];
function offerUpdate17(){
  if(window!==window.parent || $(".update17"))return;
  const banner=document.createElement("aside");
  banner.className="update17";
  banner.innerHTML='<span>Update ready. Save your work before reloading.</span> <a href="#guide" target="_blank" rel="noopener">Release notes</a> <button>Reload</button> <button>Later</button>';
  banner.querySelector("button").onclick=()=>location.reload();
  banner.lastChild.onclick=()=>banner.remove();
  document.body.prepend(banner);
}
function startWorkspace() {
  const drawer = $("#sidebar"),
    menu = $("#menu");
  const view = $("#view"),
    tiles = document.createElement("button"),
    switcher = document.createElement("div");
  switcher.className = "views7";
  switcher.setAttribute("role", "group");
  switcher.setAttribute("aria-label", "Catalog layout");
  view.before(switcher);
  switcher.append(tiles, view);
  tiles.id = "tiles7";
  tiles.setAttribute("aria-label", "Tile view");
  tiles.innerHTML = icon("grid") + "<span>Tiles</span>";
  view.innerHTML = icon("list") + "<span>List</span>";
  function layout(list) {
    document.body.classList.toggle("list", list);
    view.setAttribute("aria-pressed", list);
    tiles.setAttribute("aria-pressed", !list);
    view.title = "List view";
    tiles.title = "Tile view";
    save("list", list);
  }
  layout(read("list", false));
  function switchLayout(list){
    changeLayout14(()=>{
    layout(list);
    if(typeof folderUI!=="undefined"){
      save("layout13",list?"List":"Tiles");
      if(main.querySelector(".directory13"))render();
    }
    });
  }
  tiles.onclick=()=>switchLayout(false);
  view.onclick=()=>switchLayout(true);
  drawer.innerHTML =
    '<div class="brand"><h2>ToolCut</h2><button aria-label="Close menu">×</button></div><a href="#studio/JSON">Studios</a><a href="#workspace">Smart workspace</a><a href="#dashboard">My dashboard</a><a href="salesforce/">Salesforce workspace</a><a href="#games">Games <b>' +
    games.length +
    "</b></a><h3>Tool categories</h3>" +
    Object.entries(groups)
      .map(
        ([key, indices]) =>
          '<a href="#tools/' +
          key +
          '">' +
          key +
          "<b>" +
          indices.length +
          "</b></a>",
      )
      .join("") +
    '<h3>Accent color</h3><div class="brand">' +
    accents16
      .map(
        (name) =>
          '<button class="swatch" data-name="' +
          name +
          '" aria-label="' +
          name +
          ' theme"></button>',
      )
      .join("") +
    '</div><p id="offline"></p>';
  const categories=document.createElement("details");
  categories.className="browse171";
  categories.open=true;
  categories.innerHTML="<summary>Tool categories</summary>";
  const heading=drawer.querySelector("h3");
  for(const a of drawer.querySelectorAll('a[href^="#tools/"]'))categories.append(a);
  heading.replaceWith(categories);
  menu.onclick = () => {
    drawer.setAttribute("aria-label", "Tool categories and settings");
    drawer.showModal();
    menu.setAttribute("aria-expanded", "true");
  };
  drawer.onclose = () => menu.setAttribute("aria-expanded", "false");
  drawer.onclick = (e) => {
    if (e.target.dataset.name){
      save("color17","");save("accent15",e.target.dataset.name);
      display14();
      if($("#accent15"))$("#accent15").value=e.target.dataset.name;
    }
    else if (e.target.closest("a,button") || e.clientX > drawer.offsetWidth)
      drawer.close();
  };
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    if (navigator.serviceWorker.controller)
      navigator.serviceWorker.addEventListener("controllerchange", () =>
        offerUpdate17(),
      );
    const install=()=>navigator.serviceWorker
      .register("sw.js", { updateViaCache: "none" })
      .then(() => navigator.serviceWorker.ready)
      .then(
        () =>
          ($("#offline").textContent =
            "Offline cache enabled · Revisit saved pages without a connection."),
      )
      .catch(() => ($("#offline").textContent = "Offline cache unavailable."));
    // Let the first view settle before fetching offline editors and vendor libraries.
    const schedule=()=>setTimeout(()=>{
      if("requestIdleCallback" in window)requestIdleCallback(install,{timeout:1500});
      else install();
    },3200);
    if(document.readyState==="complete")schedule();
    else window.addEventListener("load",schedule,{once:true});
  }
}
function enhanceWorkspace(item) {
  if (slug(item) === "screenshot-beautifier")
    $("#work").insertAdjacentHTML(
      "beforebegin",
      '<a class="try7" href="tools/layered-image-editor/">Annotate a screenshot ↗</a>',
    );
  const panel = $(".panel"),
    work = $("#work");
  const full = document.createElement("button");
  full.className = "expand";
  full.textContent = "⛶";
  full.setAttribute("aria-label", "Expand workspace");
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await panel.requestFullscreen();
    } catch {
      panel.classList.toggle("wide");
    }
  };
  panel.prepend(full);
  if (!games.includes(item)) {
    const focus = document.createElement("button");
    focus.className = "focus7";
    focus.textContent = "Focus mode";
    focus.onclick = () => {
      const active = panel.classList.toggle("solo7");
      focus.setAttribute("aria-pressed",active);
      focus.textContent = active ? "Exit focus" : "Focus mode";
    };
    focus.setAttribute("aria-pressed","false");
    panel.prepend(focus);
  }
  workspaceTools(item, work, panel);
  if (
    work.querySelector("textarea") &&
    !games.includes(item) &&
    !work.querySelector("canvas")
  ) {
    const split = document.createElement("div");
    split.className = "split";
    work.before(split);
    split.append(work, $("output"));
    if(window===window.parent && !work.querySelector(".v4,.texts9")){
      const label=document.createElement("label"), width=document.createElement("input");
      label.className="editorWidth16";
      width.type="range";
      width.min=32;width.max=68;width.value=read("editorWidth16",50);
      width.oninput=()=>split.style.setProperty("--input16",width.value+"fr "+(100-width.value)+"fr");
      width.onchange=()=>save("editorWidth16",Number(width.value));
      width.oninput();
      label.append("Input width ",width);
      split.before(label);
    }
  }
  for (const el of work.querySelectorAll("input[type=file]")) {
    el.ondragover = (e) => {
      e.preventDefault();
      el.classList.add("over");
    };
    el.ondragleave = () => el.classList.remove("over");
    el.ondrop = (e) => {
      e.preventDefault();
      el.classList.remove("over");
      const files = e.dataTransfer.files;
      if (!files.length || (files.length > 1 && !el.multiple))
        return toast("Choose one file.");
      el.files = files;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      toast("Added " + files.length + " file(s)");
    };
  }
}
function loadScript(url) {
  if (!loadScript.cache) loadScript.cache = new Map();
  if (!loadScript.cache.has(url))
    loadScript.cache.set(
      url,
      new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = url;
        s.crossOrigin = "anonymous";
        s.onload = resolve;
        s.onerror = () => {
          loadScript.cache.delete(url);
          reject(
            Error(
              "Could not load this feature. Check your connection and retry.",
            ),
          );
        };
        document.head.append(s);
      }),
    );
  return loadScript.cache.get(url);
}
function runAsync(fn) {
  return async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.setAttribute("aria-busy", "true");
    const out = $("output");
    $("#work .send15")?.remove();
    const sourceFile=$("#work input[type=file]")?.files[0];
    out.textContent = "Working…";
    try {
      const result = await fn();
      if (out.isConnected) {
        out.textContent = result ?? "";
        if(document.body.dataset.page==="pdf-text-extractor" && result && sourceFile===$("#work input[type=file]")?.files[0])
          send15($("#work"),"word-counter",()=>result);
      }
    } catch (err) {
      out.textContent = err.message || String(err);
    } finally {
      btn.removeAttribute("aria-busy");
      btn.disabled = false;
    }
  };
}
const cdn = "https://cdn.jsdelivr.net/npm/";

let gameAudio;
function workspaceTools(item, work, panel) {
  const bar = document.createElement("div");
  bar.className = "workbar";
  panel.append(bar);
  function button(label, fn) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = fn;
    bar.append(b);
    return b;
  }
  const pin = button("Pin to home", () => {
    const pins = read("pins", []),
      id = slug(item);
    save(
      "pins",
      pins.includes(id)
        ? pins.filter((x) => x !== id)
        : [id, ...pins].slice(0, 8),
    );
    updatePin();
  });
  function updatePin() {
    pin.textContent = read("pins", []).includes(slug(item))
      ? "Unpin from home"
      : "Pin to home";
  }
  updatePin();
  button("Copy link", async () => {
    try {
      await navigator.clipboard.writeText(
        new URL(
          (games.includes(item) ? "games/" : "tools/") + slug(item) + "/",
          document.baseURI,
        ).href,
      );
      toast("Link copied");
    } catch {
      toast("Copy the address from your browser");
    }
  });
  if (games.includes(item)) {
    let sound = read("sound", false);
    const toggle = button("", () => {
      sound = !sound;
      save("sound", sound);
      sync();
    });
    function sync() {
      toggle.textContent = sound ? "Sound on" : "Sound off";
      toggle.setAttribute("aria-pressed", sound);
    }
    sync();
    work.addEventListener("click", (e) => {
      if (
        !sound ||
        !read("volume6", 70) ||
        !e.target.closest("button") ||
        !window.AudioContext
      )
        return;
      gameAudio ??= new AudioContext();
      const osc = gameAudio.createOscillator(),
        gain = gameAudio.createGain(),
        t = gameAudio.currentTime;
      osc.frequency.value =
        260 +
        slug(item).length * 17 +
        (e.target.closest("button").textContent.length % 6) * 35;
      osc.type = item[6] === "arcade" ? "triangle" : "sine";
      gain.gain.setValueAtTime((0.045 * read("volume6", 70)) / 100, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      osc.connect(gain).connect(gameAudio.destination);
      osc.start();
      osc.stop(t + 0.09);
    });
    return;
  }
  if (slug(item) === "debug-log-analyzer") {
    const chart = document.createElement("div"),
      output = panel.querySelector("output");
    bar.before(chart);
    new MutationObserver(() => {
      chart.replaceChildren();
      const rows = [
        ...output.textContent.matchAll(/^([A-Z_0-9]+) × (\d+)$/gm),
      ].slice(0, 6);
      const metrics = [
        ...output.textContent.matchAll(
          /(Number of [\w ]+|Maximum CPU time|Maximum heap size):\s*(\d+)\s+out of\s+(\d+)/gi,
        ),
      ];
      for (const [, name, used, max] of metrics.slice(-15)) {
        if (!+max) continue;
        const meter = document.createElement("meter"),
          line = document.createElement("div");
        meter.max = +max;
        meter.high = max * 0.8;
        meter.optimum = 0;
        meter.value = +used;
        meter.setAttribute("aria-label", name);
        line.append(name + " · " + used + " / " + max + " ", meter);
        chart.append(line);
      }
      for (const [, name, value] of rows) {
        const row = document.createElement("div"),
          meter = document.createElement("meter");
        meter.max = Number(rows[0][2]);
        meter.value = Number(value);
        meter.setAttribute("aria-label", name);
        row.append(meter, " " + name + " (" + value + ")");
        chart.append(row);
      }
    }).observe(output, { childList: true });
  }
  const field = work.querySelector("textarea");
  if (field && !field.readOnly && slug(item) !== "notes") {
    const example = {
      "json-formatter": '{"name":"ToolCut","items":[1,2]}',
      "json-to-apex":
        '{"accounts":[{"name":"Ada"},{"name":"Kim","active":true}]}',
      "word-counter": "Small steps make big changes.",
      "json-to-csv": '[{"Name":"North","Amount":650},{"Name":"South","Amount":440}]',
      "csv-to-json": "Name,Amount\nNorth,650\nSouth,440",
      "xml-formatter": "<items><item id='1'>Example</item></items>",
      "apex-formatter": "public class Greeting { public static String hello() { return 'Hello'; } }",
      "apex-test-data-generator": '[{"Name":"A","StageName":"Prospecting","CloseDate":"2027-03-01"},{"Name":"B","StageName":"Prospecting","CloseDate":"2027-03-02"}]',
      "debug-log-analyzer": "12:00:00|SOQL_EXECUTE_BEGIN|[42]\nNumber of SOQL queries: 92 out of 100\n12:00:01|EXCEPTION_THROWN|[48]|Example exception",
      "soql-to-apex":"SELECT Id, Name FROM Account WHERE CreatedDate = LAST_MONTH LIMIT 10",
    }[slug(item)];
    function replace(value) {
      field.focus();
      field.select();
      if (
        !document.execCommand(value ? "insertText" : "delete", false, value)
      ) {
        field.value = value;
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
    if (example) button("Try example", () => {
      if(field.value && field.value!==field.defaultValue && !confirm("Replace the current input with an example?"))return;
      replace(example);
    });
    button("Clear input", () => replace(""));
    for (const cmd of ["Undo", "Redo"])
      button(cmd, () => {
        field.focus();
        document.execCommand(cmd.toLowerCase());
      });
    const run = work.querySelector("button.action");
    if (
      run &&
      /^(Format|Generate|Convert|Calculate|Build|Preview|Count|Validate)$/.test(
        run.textContent,
      )
    ) {
      run.title = "Ctrl or ⌘ + Enter";
      field.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          run.click();
        }
      });
    }
  }
  for (const el of work.querySelectorAll("input[type=file]")) {
    const list = document.createElement("div");
    list.className = "filelist";
    el.after(list);
    el.addEventListener("change", () => {
      list.replaceChildren();
      const files = Array.from(el.files);
      files.forEach((file, i) => {
        const row = document.createElement("div");
        row.textContent =
          file.name + " · " + Math.ceil(file.size / 1024) + " KB ";
        if (i > 0 && window.DataTransfer) {
          const up = document.createElement("button");
          up.textContent = "Move up";
          up.onclick = () => {
            const dt = new DataTransfer();
            [files[i - 1], files[i]] = [files[i], files[i - 1]];
            files.forEach((f) => dt.items.add(f));
            el.files = dt.files;
            el.dispatchEvent(new Event("change", { bubbles: true }));
          };
          row.append(up);
        }
        list.append(row);
      });
    });
  }
}
function rankItems(q) {
  function near(word, term) {
    if (Math.abs(word.length - term.length) > 1) return false;
    let i = 0,
      j = 0,
      d = 0;
    while (i < word.length && j < term.length) {
      if (word[i] === term[j]) {
        i++;
        j++;
        continue;
      }
      if (++d > 1) return false;
      if (
        word.length === term.length &&
        word[i] === term[j + 1] &&
        word[i + 1] === term[j]
      ) {
        i += 2;
        j += 2;
        continue;
      }
      if (word.length >= term.length) i++;
      if (word.length <= term.length) j++;
    }
    return d + word.length - i + term.length - j <= 1;
  }
  q=q.trim().toLowerCase().replace(/\s+/g," ");
  const target=imageGoal173(q)?"image-compressor":intents15.get(q);
  const tokens = q.split(/\s+/);
  return items
    .map((x) => {
      const name = x[0].toLowerCase(),
        body = searchIndex15.get(x) ?? (
          name +
          " " +
          x[1] +
          " " +
          x[5] +
          (multiplayer(x) ? " multiplayer" : "")
        ).toLowerCase();
      searchIndex15.set(x,body);
      const score = target && slug(x)===target ? -1 :
        name === q
          ? 0
          : name.startsWith(q)
            ? 1
            : name.includes(q)
              ? 2
              : body.includes(q)
                ? 3
                : tokens.every(
                      (t) =>
                        body.includes(t) ||
                        (t.length >= 4 &&
                          name.split(" ").some((w) => near(w, t))),
                    )
                  ? 4
                  : 5;
      return [x, score];
    })
    .filter((x) => x[1] < 5)
    .sort((a, b) => a[1] - b[1])
    .map((x) => x[0]);
}
let installOffer;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installOffer = e;
  if (location.hash === "#dashboard") render();
});
function homeLinks() {
  const day = Math.floor(Date.now() / 86400000),
    rotation = games.filter((x) => x[6] === "breaks"),
    daily = rotation[day % rotation.length];
  main.insertAdjacentHTML(
    "beforeend",
    '<div class="launch"><a href="tools/image-workflow/"><b>Image workflow</b>Batch edit & export ↗</a><a href="salesforce/"><b>Salesforce</b>Developer workspace ↗</a><a href="' +
      hrefFor(daily) +
      '"><b>Daily challenge</b>' +
      daily[0] +
      ' ↗</a><a href="#dashboard"><b>My dashboard</b>History & records ↗</a></div>',
  );
}
function dashboardSettings() {
  const section = document.createElement("section");
  section.className = "backup";
  section.innerHTML =
    '<h2>Make it yours</h2><p>Pin up to eight tools and games from their pages. Recent activity records the last twelve page names on this device.</p><label><input type="checkbox" id="historyOn"> Remember recent activity</label><button id="wipe">Clear recent activity</button>' +
    choice("Search shortcut (Ctrl or ⌘)", "hotkey", ["K", "J", "Y"]) +
    '<h2>Arcade leaderboard</h2><p>Best results from the latest 200 arcade rounds on this device. A positive score earns a badge. Daily challenges reset at midnight UTC.</p><output id="records"></output><p id="speed"></p>';
  main.append(section);
  section.insertAdjacentHTML("afterbegin",'<label><input type="checkbox" id="hover11"> Live tool previews on desktop hover or keyboard focus</label>');
  jumpSettings11(section);
  const categories=document.createElement("details");
  categories.innerHTML="<summary>Favorite tool categories</summary>";
  const chosen=new Set(read("categories12",[]));
  for(const name of Object.keys(groups)){
    const label=document.createElement("label"), box=document.createElement("input");
    box.type="checkbox";
    box.checked=chosen.has(name);
    box.onchange=()=>{
      if(box.checked)chosen.add(name);else chosen.delete(name);
      save("categories12",[...chosen]);
    };
    label.append(box," "+name);
    categories.append(label);
  }
  section.append(categories);
  $("#hover11").checked=read("hover11",false);
  $("#hover11").onchange=e=>save("hover11",e.target.checked);
  $("#historyOn").checked = read("historyEnabled", true);
  $("#historyOn").onchange = (e) => {
    save("historyEnabled", e.target.checked);
    if (!e.target.checked) $("#wipe").click();
  };
  $("#wipe").onclick = () => {
    recent = [];
    try{sessionStorage.removeItem("copies172")}catch{}
    save("recent", []);
    save("search15",[]);
    save("downloads16",[]);
    save("lastFolder13","");
    save("recentFolders14",[]);
    save("visits", {});
    save("arcadeDays", [-1, 0]);
    save("desktops18",[]);save("desktopIndex18",0);save("challenges18",[]);save("activity18",[]);
    for(const game of games)save("rounds173-"+slug(game),0);
    save("benchHistory", []);
    save("layout171",{});
    save("lastBench", []);
    for (const p of read("projects6", [])) clearProject6(p.id);
    render();
  };
  $("#hotkey").value = read("shortcut", "k").toUpperCase();
  $("#hotkey").onchange = (e) => {
    save("shortcut", e.target.value.toLowerCase());
    $("#finder kbd").textContent = "Ctrl " + e.target.value;
    $(".quick172").textContent="Search  Ctrl "+e.target.value;
  };
  const rows = read("podium", []),
    names = games.filter((x) => x[6] === "breaks"),
    days = new Set(
      rows
        .filter((r) => r[1] > 0 && r[0] === names[r[2] % names.length]?.[0])
        .map((r) => r[2]),
    );
  let day = Math.floor(Date.now() / 86400000),
    streak = 0;
  if (!days.has(day)) day--;
  while (days.has(day--)) streak++;
  $("#records").textContent =
    "Daily streak · " +
    streak +
    " days\n" +
    names
      .map(
        ([name]) =>
          name +
          " · " +
          (rows
            .filter((r) => r[0] === name)
            .map((r) => r[1])
            .sort((a, b) => b - a)
            .slice(0, 3)
            .join(" / ") || "—"),
      )
      .join("\n");
  const nav = performance.getEntriesByType("navigation")[0];
  $("#speed").textContent =
    "Local performance · " +
    Math.round(nav?.domInteractive || performance.now()) +
    " ms until interactive";
  if (installOffer) {
    const b = document.createElement("button");
    b.textContent = "Install ToolCut";
    b.onclick = async () => {
      await installOffer.prompt();
      installOffer = null;
      b.remove();
    };
    section.append(b);
  }
}

function upgradeTool(item) {
  const panel = $(".panel"),
    file = $("#work input[type=file]");
  if (file) {
    if(window===window.parent)recentFiles11(file,slug(item));
    panel.ondragover = (e) => {
      if (e.dataTransfer.types.includes("Files")) e.preventDefault();
    };
    panel.ondrop = (e) => {
      if (e.defaultPrevented || !e.dataTransfer.files.length) return;
      e.preventDefault();
      const target = [...panel.querySelectorAll("input[type=file]")].find(
        (el) => el.getClientRects().length,
      );
      if (target) target.ondrop(e);
    };
  }
  if (slug(item) === "compare-pdfs") {
    const out = $("output");
    const observer = new MutationObserver(() => {
      const lines = out.textContent.split("\n");
      if (!lines.some((l) => l.includes(" → "))) return;
      observer.disconnect();
      out.replaceChildren();
      for (const line of lines) {
        const [a, ...b] = line.split(" → ");
        const old = document.createElement("del"),
          next = document.createElement("mark");
        old.textContent = a;
        next.textContent = b.join(" → ");
        out.append(old, " → ", next, "\n");
      }
      observer.observe(out, { childList: true });
    });
    observer.observe(out, { childList: true });
  }
  if (
    [
      "flow-map",
      "apex-review",
      "layered-image-editor",
      "deployment-manifest",
    ].includes(slug(item))
  ) {
    const action = document.createElement("button");
    action.textContent = {
      "flow-map": "Compare Flow XML",
      "apex-review": "Analyze governor usage",
      "layered-image-editor": "Document scanner",
      "deployment-manifest": "Generate handover document",
    }[slug(item)];
    action.onclick = runAsync(async () => {
      const mod = await import("./extensions.js");
      return mod.openExtension(slug(item));
    });
    $(".panel > p").after(action);
  }
}
let transfer10 = null;
function quickStart() {
  const box = document.createElement("details");
  box.className = "start5";
  box.innerHTML =
    '<summary>Quick preview & clipboard tools</summary><div class="deck5"><button>Check clipboard</button><a href="tools/layered-image-editor/">Document scanner</a><a href="tools/pdf-desk/">PDF redaction</a></div><textarea aria-label="Preview text" placeholder="Try text or JSON here"></textarea><pre></pre><a></a>';
  main.append(box);
  const field = box.querySelector("textarea"),
    link = box.lastChild;
  const drop = document.createElement("section");
  drop.className = "drop10";
  drop.innerHTML = '<label>Drop or choose a file<input type="file" aria-label="Detect file type"></label><span aria-live="polite"></span><div class="deck5"></div>';
  box.append(drop);
  const actions = drop.lastChild, status = drop.querySelector("span");
  function suggest(ids, payload) {
    actions.replaceChildren();
    for(const id of ids) {
      const item = itemById.get(id);
      if(!item) continue;
      const b = document.createElement("button");
      b.textContent = "Use in " + item[0];
      b.onclick = () => {
        transfer10 = {id,payload};
        location.hash = "workspace";
      };
      actions.append(b);
    }
  }
  const picker=drop.querySelector("input");
  function detect(file) {
    if (!file) return;
    const name=file.name.toLowerCase();
    const ids = /\.pdf$/.test(name) ? ["pdf-desk","pdf-to-word","pdf-compressor"] :
      /\.(png|jpe?g|webp)$/.test(name) ? ["layered-image-editor","image-compressor","image-resizer"] :
      /\.csv$/.test(name) ? ["csv-editor"] :
      /\.xlsx$/.test(name) ? ["compare-excel"] :
      /\.(mp3|wav|ogg|m4a)$/.test(name) ? ["audio-cutter","audio-normalizer"] :
      /\.(webm|mp4|mov)$/.test(name) ? ["video-timeline","video-trimmer"] : [];
    status.textContent=file.name+(ids.length?" · Choose a workspace tool":" · Try PDF, image, CSV, XLSX, audio or video");
    suggest(ids,file);
  }
  picker.onchange=()=>detect(picker.files[0]);
  drop.ondragover=e=>{e.preventDefault();drop.classList.add("over")};
  drop.ondragleave=()=>drop.classList.remove("over");
  drop.ondrop=e=>{
    e.preventDefault();
    drop.classList.remove("over");
    detect(e.dataTransfer.files[0]);
  };
  field.oninput = () => {
    picker.value="";
    status.textContent="";
    const value = field.value.trim();
    let id = "word-counter",
      preview =
        (value ? value.split(/\s+/).length : 0) +
        " words · " +
        field.value.length +
        " characters";
    if (value.length < 50000 && /^[\[{]/.test(value))
      try {
        preview = JSON.stringify(JSON.parse(value), null, 2);
        id = "json-formatter";
      } catch {}
    let ids=[id];
    if(id==="json-formatter") ids.push("json-to-apex","json-to-csv","workflow-builder");
    else if(/^https?:\/\/[^\s]+$/i.test(value)) ids=["qr-generator","query-string-parser","url-encoder"];
    else if(/^</.test(value) && value.length<50000 && !new DOMParser().parseFromString(value,"application/xml").querySelector("parsererror")) ids=["xml-formatter","flow-map","metadata-compare"];
    else if(/^(select|with|insert|update|create|delete)\s/i.test(value)){
      ids=["soql-to-apex","text-compare"];
      preview="SQL or SOQL · Review the query before running it.";
    } else if(value.includes("\n") && value.split("\n",2).every(l=>l.includes(","))) ids=["csv-to-json","workflow-builder"];
    id=ids[0];
    suggest(value?ids:[],field.value);
    if(id==="soql-to-apex"){
      const sql=document.createElement("button");
      sql.textContent="Open in SQL Studio";
      sql.onclick=()=>{
        transfer10={id:"SQL",payload:field.value};
        location.hash="studio/SQL";
      };
      actions.prepend(sql);
    }
    box.querySelector("pre").textContent = preview;
    link.textContent = "Open " + itemById.get(id)[0] + " ↗";
    link.href = "tools/" + id + "/";
  };
  field.oninput();
  box.querySelector("button").onclick = async () => {
    try {
      field.value = await navigator.clipboard.readText();
      field.oninput();
    } catch {
      toast("Clipboard unavailable. Paste into the preview instead.");
    }
  };
}
function arrange5() {
  const deck = document.createElement("section");
  deck.className = "start5";
  deck.innerHTML =
    '<h2>My shortcuts</h2><p>Drag to reorder or use the arrow buttons. Pin more from any tool or game.</p><div></div><button id="density5">Compact layout</button>';
  main.prepend(deck);
  settings6(deck);
  const density = $("#density5"), space = document.createElement("button");
  space.textContent = "Spacious layout";
  density.after(space);
  function setSize(name) {
    for (const key of ["compact5", "roomy8"]) {
      document.body.classList.toggle(key, key === name);
      save(key, key === name);
    }
    sync();
  }
  space.onclick = () => setSize(document.body.classList.contains("roomy8") ? "" : "roomy8");
  function sync() {
    space.setAttribute("aria-pressed",document.body.classList.contains("roomy8"));
    density.setAttribute(
      "aria-pressed",
      document.body.classList.contains("compact5"),
    );
  }
  sync();
  density.onclick = () => {
    setSize(document.body.classList.contains("compact5") ? "" : "compact5");
  };
  let from;
  const pins = read("pins", []).filter((id) => itemById.has(id));
  function move(i, j) {
    if (!Number.isInteger(i) || j < 0 || j >= pins.length) return;
    pins.splice(j, 0, pins.splice(i, 1)[0]);
    save("pins", pins);
    draw();
  }
  function draw() {
    const list = deck.querySelector("div");
    list.replaceChildren();
    pins.forEach((id, i) => {
      const row = document.createElement("div");
      row.draggable = true;
      row.className = "deck5";
      row.innerHTML = "<a></a><button>↑</button><button>↓</button>";
      const item = itemById.get(id);
      row.firstChild.href = hrefFor(item);
      row.firstChild.textContent = item[0];
      row.ondragstart = (e) => {
        from = i;
        e.dataTransfer.setData("text/plain", id);
      };
      row.ondragover = (e) => e.preventDefault();
      row.ondrop = (e) => {
        e.preventDefault();
        move(from, i);
      };
      row.ondragend = () => (from = undefined);
      row.querySelectorAll("button").forEach((b, k) => {
        b.onclick = () => move(i, i + (k ? 1 : -1));
        b.setAttribute("aria-label", "Move " + item[0] + (k ? " down" : " up"));
      });
      list.append(row);
    });
  }
  draw();
}

function orderDashboard() {
  const widgets = new Map(),
    stored = read("widgetOrder", []);
  let current;
  for (const el of Array.from(main.children)) {
    const heading = el.matches("h2") ? el : el.querySelector("h2");
    if (heading) {
      const key = heading.textContent.trim();
      current = document.createElement("section");
      current.className = "widget5";
      widgets.set(key, current);
    }
    if (current) current.append(el);
  }
  const order = [...new Set([...stored, ...widgets.keys()])].filter((k) =>
    widgets.has(k),
  );
  let source;
  function move(from, to) {
    const i = order.indexOf(from),
      j = order.indexOf(to);
    if (i < 0 || j < 0 || i === j) return;
    order.splice(i, 1);
    order.splice(j, 0, from);
    save("widgetOrder", order);
    const settings = $("#historyOn")?.closest("section") || null;
    for (const key of order) main.insertBefore(widgets.get(key), settings);
  }
  for (const key of order) {
    const widget = widgets.get(key),
      handle = document.createElement("div");
    handle.className = "deck5";
    handle.draggable = true;
    handle.innerHTML =
      "<small>⠿ Move widget</small><button>↑</button><button>↓</button>";
    handle.ondragstart = (e) => {
      source = key;
      e.dataTransfer.setData("text/plain", key);
    };
    handle.ondragend = () => (source = null);
    widget.ondragover = (e) => {
      if (source) e.preventDefault();
    };
    widget.ondrop = (e) => {
      if (source) {
        e.preventDefault();
        move(source, key);
        source = null;
      }
    };
    handle.querySelectorAll("button").forEach((b, i) => {
      b.setAttribute("aria-label", "Move " + key + (i ? " down" : " up"));
      b.onclick = () => {
        move(key, order[order.indexOf(key) + (i ? 1 : -1)]);
        b.focus();
      };
    });
    const size = document.createElement("button");
    size.textContent = "Resize";
    size.setAttribute("aria-label", "Resize " + key);
    function resize(n) {
      widget.style.width = n + "%";
      size.textContent = n + "% ↔";
    }
    resize(read("sizes6", {})[key] || 100);
    size.onclick = () => {
      const map = read("sizes6", {});
      map[key] =
        widget.style.width === "100%"
          ? 70
          : widget.style.width === "70%"
            ? 85
            : 100;
      save("sizes6", map);
      resize(map[key]);
    };
    const fold=document.createElement("button");
    function collapse(on){
      widget.classList.toggle("fold10",on);
      fold.textContent=(on?"Show ":"Hide ")+key;
      fold.setAttribute("aria-expanded",String(!on));
    }
    collapse(read("fold10",[]).includes(key));
    fold.onclick=()=>{
      const hidden=new Set(read("fold10",[]));
      if(hidden.has(key))hidden.delete(key);else hidden.add(key);
      save("fold10",[...hidden]);
      collapse(hidden.has(key));
    };
    handle.append(size,fold);
    widget.prepend(handle);
    main.append(widget);
  }
}
function localize6() {
  const languages = {
    हिन्दी: [
      "hi",
      "होम",
      "सभी टूल",
      "खेल",
      "कार्यस्थल",
      "पसंदीदा",
      "टूल या खेल खोजें",
      "काम पूरा करें।",
      "थोड़ा खेलें।",
      "फ़ाइल संपादित करें, वर्कफ़्लो बनाएँ या कोई खेल खेलें।",
    ],
    ଓଡ଼ିଆ: [
      "or",
      "ମୂଳ ପୃଷ୍ଠା",
      "ସମସ୍ତ ଟୁଲ୍",
      "ଖେଳ",
      "କାର୍ଯ୍ୟକ୍ଷେତ୍ର",
      "ପସନ୍ଦ",
      "ଟୁଲ୍ କିମ୍ବା ଖେଳ ଖୋଜନ୍ତୁ",
      "କାମ ସାରନ୍ତୁ।",
      "ଟିକେ ଖେଳନ୍ତୁ।",
      "ଫାଇଲ୍ ସମ୍ପାଦନ କରନ୍ତୁ, କାର୍ଯ୍ୟଧାରା ତିଆରି କରନ୍ତୁ କିମ୍ବା ଖେଳ ଖେଳନ୍ତୁ।",
    ],
  };
  const l = languages[read("lang6", "English")];
  const labels=l?.[0]==="hi"?["कार्यस्थल","सहेजे गए","हाल के","गाइड और अपडेट"]:l?.[0]==="or"?["କାର୍ଯ୍ୟକ୍ଷେତ୍ର","ସଞ୍ଚିତ","ସମ୍ପ୍ରତି","ଗାଇଡ୍ ଓ ଅଦ୍ୟତନ"]:null;
  if(labels)document.querySelectorAll(".introFoot173 a[data-icon]").forEach((a,i)=>{a.lastChild.textContent=labels[i]});
  if (!l) return;
  document.querySelectorAll("nav a").forEach((a, i) => {
    a.lang = l[0];
    a.textContent = l[i + 1];
  });
  search.placeholder = l[6];
  search.setAttribute("aria-label", l[6]);
  const h = $(".intro h1");
  if (h) {
    h.firstChild.textContent = l[7];
    h.querySelector("span").textContent = l[8];
    $(".intro p").textContent = l[9];
    $(".intro").lang = l[0];
  }
}
function settings6(deck) {
  const settings = document.createElement("section");
  settings.className = "deck5";
  settings.innerHTML =
    '<label>Display name<input id="name17" maxlength="32" placeholder="Optional"></label>'+
    choice("Text size","type171",["Default","Large","Extra large"])+
    choice("Contrast","contrast171",["Standard","High"])+
    choice("Start page","landing17",["home","workspace","dashboard","favorites","folders","games","files"])+
    '<label>Custom accent<input type="color" id="color17"></label>'+
    choice("Accent", "accent15", accents16) +
    choice("Desktop tile size","tile16",["Automatic","Small","Medium","Large"]) +
    choice("Motion", "motion14", ["Full","Subtle","Off"]) +
    choice("Home background", "backdrop14", ["Mesh","Soft","Plain"]) +
    choice("Appearance", "look6", ["Light", "Dark", "System", "AMOLED"]) +
    choice("Home and navigation", "language6", ["English", "हिन्दी", "ଓଡ଼ିଆ"]) +
    '<label><input type="checkbox" id="files6"> Remember file names on this device</label><button>Clear file names</button><pre></pre>';
  deck.append(settings);
  for(const id of ["name17","landing17","color17"]){
    const el=$("#"+id);
    el.value=read(id,"")||(id==="landing17"?"home":id==="color17"?"#6844dd":"");
    el.onchange=()=>{save(id,el.value);display14()};
    if(id==="name17")el.oninput=()=>save(id,el.value);
  }
  for(const id of ["motion14","backdrop14","accent15","tile16","type171","contrast171"]){
    const select=$("#"+id);
    select.value=id==="accent15"?document.body.dataset.accent:read(id,select.options[0].value);
    select.onchange=()=>{if(id==="accent15")save("color17","");save(id,select.value);display14()};
  }
  $("#look6").value = read(
    "appearance",
    read("dark", false) ? "Dark" : "Light",
  );
  $("#look6").onchange = (e) => {
    save("appearance", e.target.value);
    applyTheme6(e.target.value);
  };
  $("#language6").value = read("lang6", "English");
  $("#language6").onchange = (e) => {
    save("lang6", e.target.value);
    location.reload();
  };
  const files = $("#files6");
  files.checked = read("fileConsent6", false);
  function clear() {
    save("names6", []);
    settings.lastChild.textContent = "";
  }
  files.onchange = () => {
    save("fileConsent6", files.checked);
    if (!files.checked) clear();
  };
  settings.querySelector("button").onclick = clear;
  if (files.checked)
    settings.lastChild.textContent = read("names6", []).join("\n");
}
document.addEventListener("change", (e) => {
  if (e.target.type === "file" && read("fileConsent6", false))
    save(
      "names6",
      [
        ...new Set([
          ...Array.from(e.target.files, (f) => f.name),
          ...read("names6", []),
        ]),
      ].slice(0, 12),
    );
});
function shell7() {
  const drawer = $("#sidebar"),
    dock = document.createElement("div");
  dock.className = "dock7";
  dock.innerHTML =
    '<button aria-label="Quick access" aria-expanded="false">' +
    icon("bolt") +
    '</button><section hidden><strong>Quick access</strong><a href="#workspace">Workspace</a><a href="#dashboard">Dashboard</a><a href="#studio/Image">Photo studio</a><a href="tools/pdf-desk/">PDF Desk</a><a href="#favorites">Saved tools</a></section>';
  const mobile = document.createElement("div");
  mobile.className = "mobile8";
  mobile.innerHTML = '<a href="#tools">'+icon("grid")+'Tools</a><a href="#games">'+icon("games")+'Games</a><a href="#favorites">'+icon("bookmark")+'Saved</a><button>'+icon("search")+'Find</button>';
  mobile.querySelector("button").onclick = launch8;
  document.body.append(mobile,dock);
  const toggle = dock.firstChild,
    links = dock.lastChild;
  function reveal(on) {
    links.hidden = !on;
    toggle.setAttribute("aria-expanded", on);
  }
  toggle.onclick = () => reveal(links.hidden);
  document.addEventListener("click", (e) => {
    if (!toggle.contains(e.target)) reveal(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !links.hidden) {
      reveal(false);
      toggle.focus();
    }
  });
  drawer.insertAdjacentHTML(
    "afterbegin",
    '<button class="pin7" aria-pressed="false">Keep sidebar open</button>',
  );
  const pin = drawer.firstChild;
  function setPin(on) {
    if(on)populateRail();
    document.body.classList.toggle("rail7", on);
    pin.setAttribute("aria-pressed", on);
    pin.textContent = on ? "Collapse sidebar" : "Keep sidebar open";
    if(read("rail7",false)!==on)save("rail7", on);
  }
  pin.onclick = (e) => {
    e.stopPropagation();
    const on = !document.body.classList.contains("rail7");
    setPin(on);
    drawer.close();
  };
  const rail = document.createElement("aside");
  rail.className = "categories7";
  rail.innerHTML = "<button>Collapse sidebar</button><h3>Browse</h3>";
  rail.firstChild.onclick = () => setPin(false);
  function populateRail(){
    if(!rail.querySelector("a"))drawer.querySelectorAll("a").forEach(a=>rail.append(a.cloneNode(true)));
  }
  document.body.append(rail);
  setPin(read("rail7", false));
  let origin;
  document.addEventListener(
    "touchstart",
    (e) => {
      origin = null;
      if (
        e.touches.length !== 1 ||
        e.target.closest(
          "input,textarea,canvas,select,.filters,.panel,.bench,[contenteditable]",
        )
      )
        return;
      const p = e.touches[0];
      if (drawer.open || p.clientX < 32) origin = [p.clientX, p.clientY];
    },
    { passive: true },
  );
  document.addEventListener(
    "touchend",
    (e) => {
      if (!origin) return;
      const p = e.changedTouches[0],
        dx = p.clientX - origin[0],
        dy = p.clientY - origin[1];
      origin = null;
      if (Math.abs(dy) > 40) return;
      if (dx > 85 && !drawer.open) $("#menu").click();
      if (dx < -85 && drawer.open) drawer.close();
    },
    { passive: true },
  );
}
function customizeHome7() {
  const settings = document.createElement("details");
  settings.className = "homeSettings7";
  settings.innerHTML = "<summary>Customize home</summary><div></div>";
  const hidden = new Set(read("home7", []));
  const order=read("order17",[]);
  const sections=[...main.querySelectorAll(":scope > .heading")].map(h=>[h,h.nextElementSibling,h.querySelector("h2").textContent.trim()]);
  const rank=name=>order.includes(name)?order.indexOf(name):100;
  sections.sort((a,b)=>rank(a[2])-rank(b[2]));
  const minimal=document.createElement("input");
  minimal.type="checkbox";minimal.checked=read("minimal17",false);
  document.body.classList.toggle("minimal17",minimal.checked);
  const toggle=document.createElement("label");
  toggle.append(minimal,"Minimal home");settings.lastChild.append(toggle);
  minimal.onchange=()=>{save("minimal17",minimal.checked);document.body.classList.toggle("minimal17",minimal.checked)};
  let source;
  function move(from,to){
    if(!from||from===to)return;
    const i=sections.indexOf(from),j=sections.indexOf(to);
    if(i<0||j<0)return;
    sections.splice(j,0,...sections.splice(i,1));
    save("order17",sections.map(row=>row[2]));
    render();$(".homeSettings7").open=true;
  }
  for (const row of sections) {
    const [heading,grid]=row;
    main.append(heading,grid);
    const name = heading.querySelector("h2").textContent.trim();
    const label = document.createElement("label"),
      box = document.createElement("input");
    box.type = "checkbox";
    box.checked = !hidden.has(name);
    const update = () => {
      heading.hidden = grid.hidden = !box.checked;
    };
    box.onchange = () => {
      box.checked ? hidden.delete(name) : hidden.add(name);
      save("home7", [...hidden]);
      update();
    };
    label.append(box, name);
    const option=document.createElement("div");
    option.draggable=true;option.className="sort17";
    option.append(label);
    option.ondragstart=e=>{source=row;e.dataTransfer.setData("text/plain",name)};
    option.ondragend=()=>source=null;
    option.ondragover=e=>{if(source)e.preventDefault()};
    option.ondrop=e=>{e.preventDefault();move(source,row)};
    for(const delta of [-1,1]){
      const button=document.createElement("button");
      button.textContent=delta<0?"↑":"↓";
      button.setAttribute("aria-label","Move "+name+(delta<0?" up":" down"));
      button.onclick=()=>move(row,sections[sections.indexOf(row)+delta]);
      option.append(button);
    }
    settings.lastChild.append(option);
    update();
  }
  main.querySelector(".quick").append(settings);
  const quick = main.querySelector(".start5"),
    examples = document.createElement("div");
  examples.className = "deck5";
  for (const [name, value] of [
    ["Count words", "Make every word count."],
    ["Format JSON", '{"project":"ToolCut","active":true}'],
    ["Detect SOQL", "SELECT Id, Name FROM Account"],
  ]) {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      const input = quick.querySelector("textarea");
      input.value = value;
      input.oninput();
    };
    examples.append(b);
  }
  quick.querySelector("textarea").before(examples);
  const demo = document.createElement("button");
  demo.className = "try7";
  demo.textContent = "Try a live preview ↗";
  demo.onclick = () => {
    quick.open = true;
    examples.firstChild.click();
    quick.scrollIntoView({ block: "center" });
    quick.querySelector("textarea").focus({ preventScroll: true });
  };
  main.querySelector(".studios6").append(demo);
}

function quickAnswer18(q){
  const m=q.match(/^(-?\d+(?:\.\d+)?)\s*([+*/%-])\s*(-?\d+(?:\.\d+)?)$/);
  if(m){
    const a=Number(m[1]),b=Number(m[3]),value={"+":a+b,"-":a-b,"*":a*b,"/":a/b,"%":a%b}[m[2]];
    return Number.isFinite(value)?String(+value.toPrecision(14)):"";
  }
  const fx=q.match(/^(\d+(?:\.\d+)?)\s*([a-z]{3})\s+to\s+([a-z]{3})\s*@\s*(\d+(?:\.\d+)?)$/);
  if(fx&&+fx[4]>0&&Number.isFinite(fx[1]*fx[4]))return (fx[1]*fx[4]).toFixed(2)+" "+fx[3].toUpperCase();
  const units={mm:[1,.001],cm:[1,.01],m:[1,1],km:[1,1000],ft:[1,.3048],in:[1,.0254],mi:[1,1609.344],kg:[2,1],g:[2,.001],lb:[2,.45359237],kb:[3,1],mb:[3,1024],gb:[3,1048576]};
  const u=q.match(/^(\d+(?:\.\d+)?)\s*([a-z]+)\s+to\s+([a-z]+)$/);
  if(u&&Object.hasOwn(units,u[2])&&Object.hasOwn(units,u[3])&&units[u[2]][0]===units[u[3]][0])
    return +(u[1]*units[u[2]][1]/units[u[3]][1]).toPrecision(10)+" "+u[3];
}
function launch8() {
  const box = document.createElement("dialog");
  box.className = "picker8";
  box.setAttribute("aria-label", "Quick switcher");
  box.innerHTML = '<div><input type="search" aria-label="Find a tool, game or page" placeholder="Find a tool, game or page…" autofocus><button>Close</button></div><section></section>';
  const field = box.querySelector("input"), list = box.lastChild;
  const commands=[];
  document.dispatchEvent(new CustomEvent("commands18",{detail:commands}));
  const options = [
    ["Workspace", "#workspace"], ["Dashboard", "#dashboard"],
    ["Browse folders","#folders"],["Desktop","#desktop"],["Studio library","#studios"],["Personalize","#personalize"],["Files","#files"],["Game challenges","#challenges"],["Guide & updates","#guide"],
    ...commands,
    ...["Light","Dark","AMOLED","System"].map(mode=>[mode+" theme",()=>{save("appearance",mode);applyTheme6(mode);if($("#look6"))$("#look6").value=mode},"Appearance"]),
    ...read("personal13",[]).map(f=>[f.name,"#folders/"+f.id,"Folder"]),
    ...(typeof folderCatalog==="undefined"?[]:Object.entries(folderCatalog).map(([key,[name]])=>[name,"#folders/"+key,"Folder"])),
    ...recent.filter(id=>itemById.has(id)).map(id=>[itemById.get(id)[0],hrefFor(itemById.get(id)),"History"]),
    ["Favorites", "#favorites"], ["All games", "#games"],
    ...["PDF","Image","JSON","SQL","Salesforce"].map(name=>[name+" Studio","#studio/"+name,"Studio"]),
    ...Object.keys(groups).map(name=>[name,"#tools/"+name,"Category"]),
    ...[...new Set([...favorites,...recent,...itemById.keys()])].map(id => {
      const item = itemById.get(id);
      return [item[0],hrefFor(item),categoryFor(item)];
    })
  ];
  function suggest() {
    const q = field.value.trim().toLowerCase();
    list.replaceChildren();
    const matches = options.filter(([name,,group]) =>
      (name+" "+(group || "")).toLowerCase().includes(q));
    matches.sort(([a],[b]) => Number(b.toLowerCase().startsWith(q))-Number(a.toLowerCase().startsWith(q)));
    if(q){
      const seen=new Set(matches.map(m=>m[1]));
      for(const item of rankItems(q)){
        if(!seen.has(hrefFor(item)))matches.push([item[0],hrefFor(item),categoryFor(item)]);
        if(matches.length>=12)break;
      }
    }
    const answer=quickAnswer18(q);
    if(answer)matches.unshift([answer,async()=>{try{await navigator.clipboard.writeText(answer);toast("Copied")}catch{toast(answer)}},"Copy result"]);
    for (const [name,path,group] of matches.slice(0,12)) {
      const link = document.createElement("a");
      const action=typeof path==="function";
      link.href = action?"#":path;
      const label=document.createElement("span");
      label.textContent=name;
      if(!action)highlight15(label,q);
      link.append(label);
      const item=action?null:itemById.get(path.split("/")[1]);
      const mark=document.createElement("i");
      mark.innerHTML=icon(paths[item?.[2]]?item[2]:"grid");
      link.prepend(mark);
      const meta = document.createElement("small");
      meta.textContent = group || "Navigate";
      link.append(meta);
      link.onclick=e=>{
        box.close();
        if(action){e.preventDefault();path();return}
        rememberSearch15(field.value);
      };
      list.append(link);
    }
    if (!matches.length) list.textContent = "No matches. Try a shorter name.";
  }
  box.querySelector("button").onclick = () => box.close();
  field.oninput = suggest;
  box.onkeydown = e => {
    if (e.isComposing) return;
    if(e.key==="Escape"){e.preventDefault();e.stopPropagation();box.close();return}
    if (e.key === "Enter" && e.target === field) list.firstChild?.click?.();
    if (!["ArrowDown","ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const rows = [field,...list.children];
    rows[(rows.indexOf(e.target)+(e.key==="ArrowUp"?-1:1)+rows.length)%rows.length].focus();
  };
  box.onclose = () => box.remove();
  document.body.append(box);
  suggest();
  box.showModal();
}

function arrangeFavorites8() {
  if (favorites.length < 2) return;
  let source;
  const grid = main.querySelector(".grid");
  const controls = document.createElement("details");
  controls.className = "order8";
  controls.innerHTML = "<summary>Reorder favorites</summary>";
  grid.before(controls);
  function move(i,j) {
    if (!Number.isInteger(i) || i===j || j<0 || j>=favorites.length) return;
    favorites.splice(j,0,...favorites.splice(i,1));
    save("favorites",favorites);
    render();
    const next = main.querySelector(".order8");
    next.open = true;
    next.querySelectorAll("div")[j].focus();
  }
  favorites.forEach((id,i) => {
    const row = document.createElement("div");
    const name = itemById.get(id)[0];
    row.draggable = true;
    row.tabIndex = -1;
    row.textContent = "⠿  "+name;
    row.ondragstart = e => {
      source = i;
      e.dataTransfer.setData("text/plain",name);
    };
    row.ondragend = () => source = undefined;
    row.ondragover = e => e.preventDefault();
    row.ondrop = e => { e.preventDefault(); move(source,i); };
    for (const dir of [-1,1]) {
      const btn = document.createElement("button");
      btn.textContent = dir<0 ? "↑" : "↓";
      btn.setAttribute("aria-label","Move "+name+(dir<0?" up":" down"));
      btn.disabled = !favorites[i+dir];
      btn.onclick = () => move(i,i+dir);
      row.append(btn);
    }
    controls.append(row);
  });
}

// Store only files explicitly saved by the user. Keep them out of backups.
function recentFiles11(input,tool){
  if(private16 || !window.indexedDB)return;
  const panel=document.createElement("details");
  panel.className="local11";
  panel.innerHTML='<summary>Saved files on this device</summary><p>Save a copy of the first selected file for this tool. Up to three files per tool, 5 MB each. Saving a fourth replaces the oldest. Anyone using this browser profile can open them. Avoid sensitive files.</p><button type="button">Save selected file</button><span role="status"></span><div></div>';
  $(".panel").append(panel);
  const list=panel.querySelector("div"), status=panel.querySelector("span");
  function update(change,message=""){
    const req=indexedDB.open("toolcut-files-11",1);
    const fail=()=>status.textContent="Storage unavailable. Check browser permissions and space.";
    req.onupgradeneeded=()=>req.result.createObjectStore("files");
    req.onerror=fail;
    req.onsuccess=()=>{
      const db=req.result, tx=db.transaction("files",change?"readwrite":"readonly");
      db.close();
      const store=tx.objectStore("files"), get=store.get(tool);
      let files=[];
      get.onsuccess=()=>{
        files=get.result||[];
        if(change){
          files=change(files);
          if(files.length)store.put(files,tool);
          else store.delete(tool);
        }
      };
      tx.onabort=fail;
      tx.oncomplete=()=>{
        list.replaceChildren();
        if(!panel.isConnected || !panel.open)return;
        status.textContent=message || (files.length?"":"No files saved.");
        for(const {id,name,type,lastModified,bytes} of files){
          const row=document.createElement("div"), open=document.createElement("button"), remove=document.createElement("button");
          open.textContent="Open "+name;
          open.onclick=()=>{
            const data=new DataTransfer();
            data.items.add(new File([bytes],name,{type,lastModified}));
            input.files=data.files;
            input.dispatchEvent(new Event("change",{bubbles:true}));
            status.textContent="Opened "+name;
          };
          remove.textContent="Delete";
          remove.setAttribute("aria-label","Delete "+name);
          remove.onclick=()=>update(items=>items.filter(x=>x.id!==id),"Deleted.");
          row.append(open,remove);
          list.append(row);
        }
      };
    };
  }
  panel.ontoggle=()=>panel.open?update():list.replaceChildren();
  panel.querySelector("button").onclick=async()=>{
    const file=input.files[0];
    if(!file || file.size>5000000)return status.textContent="Choose a file up to 5 MB.";
    try{
      // WebKit private sessions may reject Blob values in IndexedDB.
      const {name,type,lastModified}=file, bytes=await file.arrayBuffer();
      const entry={id:crypto.randomUUID(),name,type,lastModified,bytes};
      update(items=>[entry,...items].slice(0,3),"Saved.");
    }catch{
      status.textContent="Could not read or save this file.";
    }
  };
}

// Only one live preview at a time, with no entry in recent activity.
function mountPreview11(){
  let timer,active;
  function close(){
    clearTimeout(timer);
    active?.remove();
    active=null;
  }
  function schedule(event){
    const card=event.target.closest(".card:not(.play)");
    if(!card || card.contains(event.relatedTarget) || !read("hover11",false))return;
    const link=card.querySelector("strong a");
    if(!link || !link.getAttribute("href").startsWith("tools/"))return;
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(!card.isConnected || !card.matches(":hover,:focus-within"))return;
      close();
      const box=document.createElement("aside");
      active=box;
      box.className="peek11";
      box.setAttribute("aria-label","Tool preview");
      box.style[card.getBoundingClientRect().left<innerWidth/2?"right":"left"]="16px";
      box.innerHTML='<div><a></a><button type="button">Close preview</button></div>';
      const open=box.querySelector("a"), frame=document.createElement("iframe");
      open.href=link.href;
      open.textContent=link.textContent+" ↗";
      box.querySelector("button").onclick=close;
      frame.title=link.textContent+" preview";
      frame.src=link.href+"?embedded=1";
      box.append(frame);
      document.body.append(box);
    },550);
  }
  main.addEventListener("pointerover",e=>{
    if(e.pointerType==="mouse" && innerWidth>=960)schedule(e);
  });
  main.addEventListener("focusin",e=>{
    if(innerWidth>=960 && e.target.matches("strong a:focus-visible"))schedule(e);
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
  document.addEventListener("pointerdown",e=>{if(!active?.contains(e.target))close()});
  window.addEventListener("hashchange",close);
  window.addEventListener("pagehide",close);
  window.addEventListener("resize",close);
  search.addEventListener("input",close);
}
if(window===window.parent)document.addEventListener("DOMContentLoaded",mountPreview11);

function jumpSettings11(section){
  const label=document.createElement("label"), input=document.createElement("input");
  label.textContent="Open workspace with Alt + Shift + letter";
  input.maxLength=1;
  input.placeholder="Off";
  input.value=read("jump11","");
  input.oninput=()=>{
    input.value=input.value.toLowerCase().replace(/[^a-z]/g,"");
    save("jump11",input.value);
  };
  label.append(input);
  section.querySelector("#hotkey").parentElement.after(label);
}
if(window===window.parent)document.addEventListener("keydown",event=>{
  if(event.defaultPrevented || !event.altKey || !event.shiftKey || event.metaKey || event.ctrlKey ||
     event.repeat || event.target.closest?.('input,select,textarea,[contenteditable],dialog') ||
     document.body.dataset.page || document.querySelector("dialog[open]"))return;
  const binding=Object.entries(read("keys18",{})).find(([key,value])=>["desktop","files","studios","challenges","guide"].includes(key)&&value&&event.code==="Key"+value.toUpperCase());
  if(binding){event.preventDefault();location.hash=binding[0];return}
  const key=read("jump11","");
  if(key && event.code==="Key"+key.toUpperCase()){
    event.preventDefault();
    location.hash="workspace";
  }
});

// Shared display preferences apply to catalog pages and embedded tools.
function display14(){
  const accent=read("accent15",read("accent","Violet"));
  document.body.dataset.accent=accent;
  const prefs=read("theme18",{});
  document.body.dataset.font=prefs.font||"System";
  document.body.dataset.pattern=prefs.pattern||"None";
  document.body.dataset.palette=prefs.palette||"Standard";
  document.body.dataset.tiles=read("tile16","Automatic");
  for(const swatch of document.querySelectorAll("#sidebar .swatch"))
    swatch.setAttribute("aria-pressed",String(swatch.dataset.name===accent));
  const body=document.body;
  const color=read("color17","");
  if(/^#[a-f0-9]{6}$/i.test(color)){
    body.style.setProperty("--picked17",color);
    body.classList.add("picked17");
  }else body.classList.remove("picked17");
  body.dataset.type=read("type171","Default");
  body.dataset.contrast=read("contrast171","Standard");
  body.dataset.motion=read("motion14","Full");
  body.dataset.backdrop=read("backdrop14","Mesh");
}
function animated14(){
  return !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    document.body.dataset.motion!=="Off";
}
function changeLayout14(change){
  if(!animated14() || document.body.dataset.motion!=="Full")return change();
  const visible=()=>[...main.querySelectorAll(".grid .card,.folder13")]
    .slice(0,48).filter(node=>{
      const r=node.getBoundingClientRect();
      return r.bottom>0 && r.top<innerHeight;
    });
  const key=node=>node.dataset.folder || node.querySelector(".save")?.dataset.id;
  const before=new Map(visible().map(node=>[key(node),node.getBoundingClientRect()]));
  change();
  const after=visible().map(node=>[node,node.getBoundingClientRect()]);
  for(const [node,r] of after){
    const old=before.get(key(node));
    if(!old)continue;
    const x=old.left-r.left, y=old.top-r.top;
    if(Math.abs(x)+Math.abs(y)<1)continue;
    node.animate([{transform:"translate("+x+"px,"+y+"px)",opacity:.6},
      {transform:"translate(0,0)",opacity:1}],{duration:260,easing:"cubic-bezier(.2,.78,.23,1)"});
  }
}
function init14(){
  display14();
  if(window!==window.parent)return;
  searchHistory15();
  const top=document.createElement("button");
  top.className="top14";
  top.type="button";
  top.textContent="↑";
  top.setAttribute("aria-label","Back to top");
  top.hidden=true;
  document.body.append(top);
  const update=()=>{top.hidden=scrollY<Math.max(500,innerHeight*.85)};
  window.addEventListener("scroll",update,{passive:true});
  update();
  top.onclick=()=>{
    window.scrollTo({top:0,behavior:animated14()?"smooth":"instant"});
    $("#menu").focus({preventScroll:true});
  };
  document.addEventListener("click",e=>{
    if(e.target.closest("a[download]"))toast("Download requested");
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && !document.fullscreenElement && !$("dialog[open]"))
      $(".panel.solo7 .focus7")?.click();
  });
  if(typeof folderUI==="undefined")return;
  const intro=$(".intro"), art=intro.querySelector("img");
  const counts=[tools.length+" tools",games.length+" games",Object.keys(folderCatalog).length+" folders"];
  intro.querySelectorAll(".eyebrow b").forEach((el,i)=>el.textContent=counts[i]);
  for(const link of intro.querySelectorAll("[data-icon]"))
    link.insertAdjacentHTML("afterbegin",icon(link.dataset.icon));
  const badge=document.createElement("div");
  badge.className="verbs14";
  badge.setAttribute("aria-hidden","true");
  for(const word of ["Create","Convert","Calculate","Play"]){
    const part=document.createElement("b");
    part.textContent=word;
    badge.append(part);
  }
  art.after(badge);
}
function home14(){
  const workspace=$(".heroLinks14 b");
  if(!workspace)return;
  const remember=read("historyEnabled",true);
  if(read("lang6","English")!=="English")return;
  workspace.textContent=remember && read("lastBench",[]).some(id=>itemById.has(id))
    ?"Continue working":"Workspace";
  const last=$(".heroLinks14 a:last-child");
  last.href=remember && recent.length?"#recent":"#dashboard";
  last.lastChild.textContent=remember && recent.length?"Recent":"Dashboard";
}

// Search indexing is deferred until the first query.
const searchIndex15 = new Map();
function imageGoal173(q){
  if(!/\b(image|photo|picture|jpeg|jpg|png)\b/i.test(q))return 0;
  const m=q.match(/\b(\d+(?:\.\d+)?)\s*(kb|mb)\b/i);
  if(!m)return 0;
  const kb=Math.round(Number(m[1])*(m[2].toLowerCase()==="mb"?1024:1));
  return kb>0&&kb<=51200?kb:0;
}
const intents15 = new Map([
  ["compare two spreadsheets","compare-excel"],["compare json","json-formatter"],
  ["compare flows","flow-map"],["compare text","text-compare"],["review apex","apex-review"],
  ["reduce image size","image-compressor"],["make photo smaller","image-compressor"],
  ["shrink photo","image-compressor"],["resize photo","image-resizer"],
  ["reduce pdf size","pdf-compressor"],["shrink pdf","pdf-compressor"],
  ["join pdf","merge-pdf"],["combine pdfs","merge-pdf"],
  ["read pdf text","pdf-text-extractor"],["extract text from pdf","pdf-text-extractor"],
  ["extract text from image","image-to-text"],["picture to text","image-to-text"],
  ["count words","word-counter"],["pretty print json","json-formatter"],
  ["fix json","json-formatter"],["validate json","json-formatter"],
  ["json to spreadsheet","json-to-csv"],["photos to pdf","image-to-pdf"]
]);
function highlight15(node,q){
  if(!q || !node)return;
  const original=node.textContent, lower=original.toLowerCase();
  const terms=q.split(/\s+/).filter(t=>t.length>1).slice(0,8);
  let offset=0;
  const parts=[];
  while(offset<original.length){
    let start=Infinity, match;
    for(const term of terms){
      const i=lower.indexOf(term,offset);
      if(i>=0 && i<start){start=i;match=term}
    }
    if(!match)break;
    const mark=document.createElement("mark");
    mark.textContent=original.slice(start,start+match.length);
    parts.push(original.slice(offset,start),mark);
    offset=start+match.length;
  }
  if(parts.length)node.replaceChildren(...parts,original.slice(offset));
}
function searchHistory15(){
  const row=document.createElement("div");
  row.className="history15";
  row.hidden=true;
  $("#finder").after(row);
  search.addEventListener("focus",()=>{
    row.replaceChildren();
    if(search.value || !read("historyEnabled",true))return;
    const history=read("search15",[]);
    if(!Array.isArray(history)||!history.length)return;
    row.hidden=false;
    row.append("Recent searches ");
    for(const query of history.slice(0,5)){
      const b=document.createElement("button");
      b.textContent=query;
      b.onclick=()=>{search.value=query;row.hidden=true;search.focus();render()};
      row.append(b);
    }
    const clear=document.createElement("button");
    clear.textContent="Clear searches";
    clear.onclick=()=>{save("search15",[]);row.hidden=true;search.focus()};
    row.append(clear);
  });
  search.addEventListener("input",()=>row.hidden=true);
  document.addEventListener("focusin",e=>{
    if(e.target!==search && !row.contains(e.target))row.hidden=true;
  });
  document.addEventListener("keydown",e=>{if(e.key==="Escape")row.hidden=true});
  main.addEventListener("click",e=>{
    if(e.target.closest(".card strong a,.jump a"))rememberSearch15(search.value);
  },true);
}
function rememberSearch15(value){
  const q=value.trim();
  if(!q || q.length>64 || !read("historyEnabled",true))return;
  save("search15",[q,...read("search15",[]).filter(x=>x!==q)].slice(0,5));
}

// Pass only a successful result to a transient workspace tab.
function send15(container,id,payload){
  if(window!==window.parent || !itemById.has(id))return;
  const button=document.createElement("button");
  button.className="send15";
  button.textContent="Continue in "+itemById.get(id)[0]+" →";
  button.onclick=()=>{
    transfer10={id,payload:payload()};
    location.hash="workspace";
  };
  container.append(button);
}
