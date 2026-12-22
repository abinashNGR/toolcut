let toastTimer;
function toast(text) {
  const el = $("#toast");
  el.textContent = text;
  el.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("on"), 2100);
}
function startWorkspace() {
  const drawer = $("#sidebar"),
    menu = $("#menu");
  const layout = (list) => {
    document.body.classList.toggle("list", list);
    $("#view").innerHTML = list
      ? icon("grid")
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h2m3 0h13M3 12h2m3 0h13M3 18h2m3 0h13"/></svg>';
    $("#view").setAttribute("aria-pressed", list);
    save("list", list);
  };
  layout(read("list", false));
  $("#view").onclick = () => layout(!document.body.classList.contains("list"));
  drawer.innerHTML =
    '<div class="brand"><h2>ToolCut</h2><button aria-label="Close menu">×</button></div><a href="#dashboard">My dashboard</a><a href="#games">Games <b>' +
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
    ["Violet", "Ocean", "Rose"]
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
  const accent = (name) => {
    document.body.dataset.accent = name;
    save("accent", name);
  };
  accent(read("accent", "Violet"));
  menu.onclick = () => {
    drawer.showModal();
    menu.setAttribute("aria-expanded", "true");
  };
  drawer.onclose = () => menu.setAttribute("aria-expanded", "false");
  drawer.onclick = (e) => {
    if (e.target.dataset.name) accent(e.target.dataset.name);
    else if (e.target.closest("a,button") || e.clientX > drawer.offsetWidth)
      drawer.close();
  };
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker
      .register("sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(
        () =>
          ($("#offline").textContent =
            "Offline cache enabled · Revisit saved pages without a connection."),
      )
      .catch(() => ($("#offline").textContent = "Offline cache unavailable."));
  }
}
function enhanceWorkspace(item) {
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
  if (
    work.querySelector("textarea") &&
    !games.includes(item) &&
    !work.querySelector("canvas")
  ) {
    const split = document.createElement("div");
    split.className = "split";
    work.before(split);
    split.append(work, $("output"));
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
    const out = $("output");
    out.textContent = "Working…";
    try {
      const result = await fn();
      if (out.isConnected) out.textContent = result ?? "";
    } catch (err) {
      out.textContent = err.message || String(err);
    } finally {
      btn.disabled = false;
    }
  };
}
const cdn = "https://cdn.jsdelivr.net/npm/";
