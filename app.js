const $ = (selector) => document.querySelector(selector);
const main = $("main"),
  search = $("#search");
const paths = {
  database:
    "M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0M4 6v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
  branch:
    "M6 8v8m12-8v1q0 3-4 3H6M4 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 19a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  check: "M9 4H5v17h14V4h-4M9 3h6v4H9ZM8 14l3 3 5-6",
  layers: "M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  pulse: "M2 12h5l3-8 4 16 3-8h5",
  convert: "M3 7h17l-4-4M21 17H4l4 4",
  moon: "M21 13A9 9 0 1 1 11 3A8 8 0 0 0 21 13Z",
  sun: "M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
  search: "M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M16 16l6 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  bookmark: "M6 3h12v18l-6-4-6 4Z",
  fire: "M12 2Q14 8 8 11L6 8Q-2 21 12 22Q25 20 18 9L16 12Q17 6 12 2Z",
  json: "M9 3Q6 3 6 6V9Q6 12 3 12Q6 12 6 15V18Q6 21 9 21M15 3Q18 3 18 6V9Q18 12 21 12Q18 12 18 15V18Q18 21 15 21",
  pdf: "M5 2h9l5 5v15H5ZM14 2v6h5M8 16h8M8 12h5",
  qr: "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM15 14v3h3v4m3-7v2m-7 5h1",
  color: "M12 2C9 7 4 11 4 15a8 8 0 0 0 16 0c0-4-5-8-8-13ZM8 15q0 3 3 3",
  image: "M3 3h18v18H3ZM3 17l5-5 4 4 5-6 4 5M10 8a1 1 0 1 1-2 0a1 1 0 1 1 2 0",
  text: "M4 7V4h16v3M12 4v16M8 20h8",
  key: "M21 9a6 6 0 0 1-8 6l-6 6H3v-4l6-6A6.2 6.2 0 1 1 21 9ZM16 8h.2",
  calc: "M5 2h14v20H5ZM9 6h6M9 11h.3m5 0h.3M9 14h.3m5 0h.3M9 18h.3m5 0h.3",
  code: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
  clock: "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M12 7v5l4 2",
  type: "M2 19L8 5l6 14M5 14h6M16 11q6-3 6 2v6m0-5q-8-1-6 4q3 3 6-1",
  games: "M8 6h8q4 0 5 8t-5 2H8q-6 6-5-2t5-8M6 11h4m-2-2v4m7-1h.2m2-2h.2",
  list: "M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11",
  grid: "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
  bolt: "M14 2L4 14h7l-1 8 10-12h-8Z",
};
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
$("#finder").insertAdjacentHTML("afterbegin", icon("search"));
let favorites = read("favorites", []),
  recent = read("recent", []);
function theme(dark) {
  document.body.classList.toggle("dark", dark);
  $("#theme").setAttribute("aria-pressed", dark);
  $("#theme").innerHTML = icon(dark ? "sun" : "moon");
  save("dark", dark);
}
const system6 = matchMedia("(prefers-color-scheme: dark)");
function applyTheme6(mode) {
  document.body.classList.toggle("oled6", mode === "AMOLED");
  theme(
    mode === "System" ? system6.matches : ["Dark", "AMOLED"].includes(mode),
  );
}
applyTheme6(read("appearance", read("dark", false) ? "Dark" : "Light"));
system6.onchange = () => {
  if (read("appearance", "") === "System") applyTheme6("System");
};
$("#theme").onclick = () => {
  const mode = document.body.classList.contains("dark") ? "Light" : "Dark";
  save("appearance", mode);
  applyTheme6(mode);
  if ($("#look6")) $("#look6").value = mode;
};
const tools = catalog.filter((x) => x[5] !== "Games"),
  games = catalog.filter((x) => x[5] === "Games");
const items = [...tools, ...games];
const categoryFor = (item) => item[5];
const groups = Object.fromEntries(
  [...new Set(tools.map(categoryFor))].map((name) => [
    name,
    tools.filter((x) => categoryFor(x) === name),
  ]),
);
const slug = (item) => item[0].toLowerCase().replaceAll(" ", "-");
const hrefFor = (item) =>
  (categoryFor(item) === "Games" ? "games/" : "tools/") + slug(item) + "/";
const updates173=new Map();
for(const [,,,date,,ids=[]] of releases17)for(const id of ids)if(!updates173.has(id))updates173.set(id,date);
const itemById = new Map(items.map((item) => [slug(item), item]));
async function boot(register) {
  const entry = itemById.get(document.body.dataset.page);
  if (entry) {
    if (!register) register = (await import("./" + entry[6] + ".js")).register;
    const implementations = new Map();
    register((group, name, desc, fn) => implementations.set(name, fn), {
      push: (...list) => list.forEach((x) => implementations.set(x[0], x[4])),
    });
    entry[4] = implementations.get(entry[0]);
    if (!entry[4]) throw Error("Missing handler for " + entry[0]);
  }
  favorites = cleanHistory("favorites", favorites);
  recent = cleanHistory("recent", recent);
  cleanHistory("pins", read("pins", []));
  const podium = read("podium", []),
    remaining = podium.filter(([name]) => games.some((g) => g[0] === name));
  if (remaining.length !== podium.length) save("podium", remaining);
  const visits = read("visits", {}),
    valid = Object.entries(visits).filter(([id]) => itemById.has(id));
  if (valid.length !== Object.keys(visits).length)
    save("visits", Object.fromEntries(valid));
  const scores = read("achievements", {});
  const active = Object.fromEntries(
    Object.entries(scores).filter(([name]) => games.some((x) => x[0] === name)),
  );
  if (Object.keys(scores).length !== Object.keys(active).length)
    save("achievements", active);

  if(window===window.parent&&!entry){
    const drop=e=>{
      if(e.defaultPrevented||!e.dataTransfer?.types.includes("Files")||e.target.closest(".panel,.bench,.lab6,.files17,.center18,dialog,input,textarea"))return;
      e.preventDefault();
      if(e.type==="drop"){
        drops18=Array.from(e.dataTransfer.files);
        if(location.hash==="#files")render();else location.hash="files";
      }
    };
    document.addEventListener("dragover",drop);
    document.addEventListener("drop",drop);
  }
  const version="v"+releases17[0][0];
  if(window===window.parent){
    const section=document.createElement("section");
    section.className="wrap updates171";
    section.setAttribute("aria-label","Guide and version details");
    section.innerHTML='<details><summary>Guide & updates <b></b></summary><p></p><a href="#guide">Explore all releases and tool guides →</a></details>';
    section.querySelector("b").textContent=version;
    section.querySelector("p").textContent=releases17[0][1]+" · "+releases17[0][3]+" · Build "+releases17[0][4];
    if(read("seen172","")!==version){
      const badge=document.createElement("small");
      badge.textContent="What’s new";
      section.querySelector("summary").append(badge);
      section.firstChild.ontoggle=()=>{
        if(section.firstChild.open){save("seen172",version);badge.remove()}
      };
    }
    $("footer")?.before(section);
    if(!private16&&!entry&&!location.hash&&!location.search){
      const last=read("version171",null);
      if(last!==version){
        if(last || Object.keys(read("visits",{})).length)toast("Updated to "+version+" · Open Guide & updates for details");
        save("version171",version);
      }
    }
    if(!entry && !location.hash && !location.search && !document.body.dataset.page){
      const start=read("landing17","home");
      if(["dashboard","workspace","favorites","folders","games","files"].includes(start))
        history.replaceState(null,"","#"+start);
    }
  }
  startWorkspace();
  const quick=document.createElement("button");
  quick.className="quick172";
  quick.textContent="Search  Ctrl "+read("shortcut","k").toUpperCase();
  quick.onclick=launch8;
  $(".bar .brand").append(quick);
  $("#sidebar").insertAdjacentHTML("afterbegin",'<a href="#desktop">Desktop</a><a href="#studios">Studio library</a><a href="#personalize">Personalize &amp; data</a><a href="#challenges">Game challenges</a><a href="#tour">Take a tour</a><a href="#guide">Guide & updates · '+version+'</a><a href="#files">Files</a>');
  if(typeof folderUI!=="undefined")folderUI.init();
  if (window === window.parent) shell7();
  localize6();
  init14();
  if(private16 && window===window.parent){
    const badge=document.createElement("a");badge.href="#dashboard";badge.className="private16";badge.textContent="Private · Manage";document.body.prepend(badge);
  }
  document.body.classList.toggle("compact5", read("compact5", false));
  document.body.classList.toggle("roomy8", read("roomy8", false) && !read("compact5", false));
  $("#finder kbd").textContent = "Ctrl " + read("shortcut", "k").toUpperCase();
  render();
  if (location.search === "?focus=search") search.focus();
}
function cleanHistory(key, list) {
  const next = Array.isArray(list) ? list.filter((id) => itemById.has(id)) : [];
  if (!Array.isArray(list) || list.length !== next.length) save(key, next);
  return next;
}
const cardIcons = [
  [/soql|sql|database|record|schema/i, "database", "#087fa2"],
  [/log |debug|performance|timeline/i, "pulse", "#cc4b69"],
  [/lookup|finder|inspect|search/i, "search", "#7257cd"],
  [/test |check|review|validat|quiz/i, "check", "#00826b"],
  [/flow|dependency|trigger|relationship/i, "branch", "#bb650e"],
  [/deploy|merge|package|layer|batch/i, "layers", "#7657c7"],
  [/convert| to |compar|swap|reverse/i, "convert", "#1768cb"],
];
function sortedGrid(title, list, symbol) {
  const byTitle = new Intl.Collator("en", { numeric: true });
  const sort = document.createElement("select");
  sort.className = "sort7";
  sort.setAttribute("aria-label", "Sort catalog");
  for (const name of ["Default order", "A to Z", "Z to A", "Favorites first"])
    sort.add(new Option(name, name));
  function sorted() {
    const ordered = list.slice();
    const direction = sort.selectedIndex === 1 ? 1 : -1;
    if (sort.selectedIndex === 3) {
      const saved = new Set(favorites);
      ordered.sort((a,b) => Number(saved.has(slug(b))) - Number(saved.has(slug(a))));
    } else if (sort.selectedIndex)
      ordered.sort((a, b) => direction * byTitle.compare(a[0], b[0]));
    return ordered;
  }
  sort.value = read("sort7", "Default order");
  if (sort.selectedIndex < 0) sort.selectedIndex = 0;
  const initial = sorted();
  cards(title, initial, symbol);
  const grid = main.querySelector(".grid"),
    heading = grid.previousElementSibling;
  if (initial.length >= 50) grid.classList.add("longCatalog");
  const nodes = new Map(initial.map((item, i) => [item, grid.children[i]]));
  sort.onchange = () => {
    save("sort7", sort.value);
    grid.replaceChildren(...sorted().map((item) => nodes.get(item)));
  };
  heading.append(sort);
}
const preview10 = new Map();
function spark10(item){
  const group=item[5];
  if(!preview10.has(group)){
    const artwork={
      PDF:"M11 2H26L34 10V30H11ZM26 2V10H34M16 16H29M16 22H26",
      Construction:"M3 27H41M7 27V14L22 3L37 14V27M18 27V17H26V27",
      Media:"M4 13V19M10 7V25M16 11V21M22 3V29M28 9V23M34 6V26M40 13V19",
      Study:"M3 5Q12 2 22 8Q32 2 41 5V26Q31 23 22 29Q13 23 3 26ZM22 8V29",
      Productivity:"M4 7L7 10L13 4M18 8H39M4 21L7 24L13 18M18 22H34",
      Editors:"M6 27L8 19L25 2L32 9L15 26ZM21 6L28 13M21 28H40"
    };
    const path=artwork[group] || (/Calculator|Planning|Business/.test(group)
      ? "M2 26V18H8V26ZM13 26V10H19V26ZM24 26V4H30V26ZM35 26V14H41V26Z"
      : /Image|Design|Media|Studio/.test(group)
      ? "M2 26L13 11L21 20L29 9L42 26ZM31 4a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"
      : /Salesforce|Developer/.test(group)
      ? "M12 7L3 15L12 23M30 7L39 15L30 23M25 3L17 27"
      : "M3 6H29M3 13H40M3 20H35M3 27H19");
    preview10.set(group,'<svg aria-hidden="true" class="spark10" viewBox="0 0 44 32"><path d="'+path+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" fill="none"/></svg>');
  }
  return preview10.get(group);
}
const customIcons18=read("icons18",{});
function cardMarkup(item) {
  const [name, desc, defaultIcon, defaultTone] = item,
    [, id, tone] = (item[5] !== "Games" &&
      cardIcons.find(([pattern]) => pattern.test(name))) || [
      null,
      defaultIcon,
      defaultTone,
    ],
    game = games.includes(item),
    label = game
      ? localOnly.has(slug(item))
        ? "2 players"
        : multiplayer(item)
          ? "Solo or duo"
          : item[6] === "quests"
            ? "Quest"
            : "Solo"
      : categoryFor(item);
  const updated=updates173.get(slug(item));
  const badge=updated && Date.now()>=Date.parse(updated)&&Date.now()-Date.parse(updated)<14*86400000;
  const organize=typeof folderUI!=="undefined";
  return `<article ${organize?'draggable="true"':""} class="card ${game ? "play" : ""}" style="--tone:${tone}">
 ${game ? gameArt(item) : '<div class="icon" style="color:' + tone + '">' + icon(Object.hasOwn(paths,customIcons18[slug(item)])?customIcons18[slug(item)]:id) + spark10(item) + "</div>"}
 <span class="kind7">${label}${badge?" · Updated":""}</span>
 <strong><a href="${hrefFor(item)}">${name}</a></strong><small>${desc}</small>
 <button class="save" data-id="${slug(item)}" aria-label="Favorite ${name}" aria-pressed="${favorites.includes(slug(item))}">${icon("bookmark")}</button>${organize?`<button class="organize13" aria-label="Organize ${name}">•••</button>`:""}</article>`;
}
function cards(title, list, symbol, link = "") {
  main.insertAdjacentHTML(
    "beforeend",
    `<div class="heading"><h2>${icon(symbol)}${title}</h2>${link ? `<a class="all" href="#${link}">View all ${link === "tools/Salesforce" ? "Salesforce tools" : link} ${icon("arrow")}</a>` : ""}</div>
 <div class="grid">${list.map(cardMarkup).join("")}</div>`,
  );
  if (!list.length)
    main.insertAdjacentHTML(
      "beforeend",
      `<p class="empty16">${title === "Favorites" ? "Use the bookmark on any card to save it here." : "No matches. Try a shorter name or browse folders."}</p>`,
    );
}
main.addEventListener("click", (e) => {
  const btn = e.target.closest(".save");
  if (!btn) return;
  const id = btn.dataset.id;
  const prior=favorites;
  favorites = favorites.includes(id)
    ? favorites.filter((x) => x !== id)
    : [...favorites, id];
  const sort = main.querySelector(".sort7");
  if (sort?.selectedIndex === 3) {
    const keyboard = btn.matches(":focus-visible");
    sort.onchange();
    if (keyboard) btn.focus();
  }
  softReveal(btn.querySelector("svg"), 0.7);
  if (save("favorites", favorites))
    toast(
      favorites.includes(id) ? "Saved to favorites" : "Removed from favorites",
      ()=>{favorites=prior;save("favorites",favorites);
        if(["#favorites","#dashboard"].includes(location.hash)||sort?.selectedIndex===3)render();
        else for(const b of main.querySelectorAll(".save"))b.setAttribute("aria-pressed",String(favorites.includes(b.dataset.id)));
      },
    );
  if (["#favorites", "#dashboard"].includes(location.hash) && !search.value)
    render();
  else
    document
      .querySelectorAll(".save")
      .forEach((b) =>
        b.setAttribute("aria-pressed", favorites.includes(b.dataset.id)),
      );
});
let cleanup = () => {};
const shared = new Set(["tic-tac-toe", "chess", "connect-four", "paddle-duel","ludo-sprint"]);
const localOnly = new Set([
  "flash-faceoff",
  "last-lantern",
]);
const multiplayer = (x) => shared.has(slug(x)) || localOnly.has(slug(x));
let searchTimer,drops18=[];
function render() {
  clearTimeout(searchTimer);
  cleanup();
  cleanup = () => {};
  main.replaceChildren();
  const page = location.hash.slice(1) || document.body.dataset.page || "home",
    q = search.value.trim().toLowerCase();
  document.body.classList.toggle("landing", page === "home" && !q);
  document.body.classList.toggle("search14",!!q);
  if(page==="home" && !q)home14();
  const item = itemById.get(page);
  document.querySelectorAll(".mobile8 a").forEach(a=>{
    if(a.hash==="#"+page.split("/")[0]) a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  });
  document.title = (item?.[0] || "Free online tools and games") + " | ToolCut";
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle(
        "active",
        a.hash ===
          "#" +
            (item
              ? games.includes(item)
                ? "games"
                : "tools"
              : page.split("/")[0]),
      ),
    );
  $(".intro h1, .placeholder").hidden =
    $(".intro p").hidden =
    $(".intro img").hidden =
      page !== "home" || !!q;
  const embedded =
    window !== window.parent && location.search === "?embedded=1";
  document.body.classList.toggle("embedded", embedded);
  document.body.classList.toggle("inBench", page === "workspace");
  $("#hero").hidden = !!item || page === "workspace";
  const updates=document.querySelector(".updates171");
  if(updates)updates.hidden=page==="guide"&&!q;
  const screen=page.split("?")[0];
  if(!q&&!embedded&&["desktop","studios","personalize","challenges","tour"].includes(screen)){
    $("#hero").hidden=true;
    const host=document.createElement("section");
    host.className="center18 "+screen+"18";
    host.textContent="Opening "+screen+"…";
    main.append(host);
    import(screen==="desktop"?"./windows18.js":"./center18.js").then(module=>{
      if(!host.isConnected)return;
      cleanup=(screen==="desktop"?module.desktop(host):module.mount(host,screen))||(()=>{});
      document.title=host.querySelector("h1").textContent+" | ToolCut";
    }).catch(()=>{host.textContent="This view could not load. Reconnect and try again."});
    return;
  }
  if(!q && !embedded && page==="guide"){
    document.title="Guide & updates | ToolCut";
    $("#hero").hidden=true;
    const guide=document.createElement("section");
    guide.className="wrap guide17";
    guide.setAttribute("aria-labelledby","guideTitle");
    guide.textContent="Opening guide…";
    main.append(guide);
    import("./guide.js").then(m=>{if(guide.isConnected)m.mount(guide)}).catch(()=>guide.textContent="Guide unavailable. Reconnect and reload.");
    return;
  }
  if(!q && !embedded && page==="files"){
    const area=document.createElement("section");
    area.className="files17";area.textContent="Opening files…";main.append(area);
    import("./files17.js").then(m=>{if(area.isConnected)cleanup=m.manager(area)}).catch(()=>area.textContent="Files could not load. Reconnect and reload.");
    return;
  }
  if (page === "workspace" && !embedded) return workbench();
  if (!q && page.startsWith("studio/")) {
    const pending = document.createElement("p");
    pending.className="loading15";
    pending.textContent = "Opening studio…";
    main.append(pending);
    import("./lab.js")
      .then((m) => {
        if (pending.isConnected) {
          m.lab(page.split("/")[1]);
          if(page==="studio/SQL" && transfer10?.id==="SQL") {
            $("#source6").value=transfer10.payload;
            transfer10=null;
          }
        }
      })
      .catch((e) => {
        pending.className="";
        pending.textContent = e.message;
      });
    return;
  }
  if (q) {
    const matches = rankItems(q);
    const batch = 24;
    let visible = Math.min(batch, matches.length);
    cards("Search results", matches.slice(0, visible), "search");
    const grid = main.querySelector(".grid");
    const goal=imageGoal173(q);
    if(goal)grid.querySelector("strong a").href+="?kb="+goal;
    const categories=[...new Set(matches.map(categoryFor))];
    if(categories.length>1){
      const filter=document.createElement("select");
      filter.setAttribute("aria-label","Search result category");
      filter.add(new Option("All categories",""));
      for(const name of categories)filter.add(new Option(name+" ("+matches.filter(x=>x[5]===name).length+")",name));
      filter.onchange=()=>{
        const rows=filter.value?matches.filter(x=>x[5]===filter.value):matches;
        grid.innerHTML=rows.map(cardMarkup).join("");
        grid.querySelectorAll("strong a,small").forEach(el=>highlight15(el,q));
        main.querySelector(".more-results")?.remove();
        count.textContent=rows.length+" matches";
      };
      main.querySelector(".heading").append(filter);
    }
    grid?.querySelectorAll("strong a,small").forEach(el=>highlight15(el,q));
    const count = document.createElement("span");
    count.className = "match-count";
    count.setAttribute("role", "status");
    count.textContent =
      matches.length + " " + (matches.length === 1 ? "match" : "matches");
    main.querySelector(".heading").append(count);
    if (visible < matches.length) {
      const more = document.createElement("button");
      more.className = "more-results";
      const label = () =>
        (more.textContent =
          "Show " + Math.min(batch, matches.length - visible) + " more");
      label();
      more.onclick = () => {
        const next = matches.slice(visible, visible + batch);
        const first = visible;
        grid.insertAdjacentHTML("beforeend", next.map(cardMarkup).join(""));
        for(const card of Array.from(grid.children).slice(first))
          card.querySelectorAll("strong a,small").forEach(el=>highlight15(el,q));
        visible += next.length;
        count.textContent = visible + " of " + matches.length + " matches";
        if (more.matches(":focus-visible") || visible === matches.length)
          grid.children[first].querySelector("a").focus();
        if (visible === matches.length) more.remove();
        else label();
      };
      main.append(more);
    }
    if (matches.length) {
      const strip = document.createElement("div");
      strip.className = "jump";
      strip.setAttribute("aria-label", "Suggested matches");
      for (const x of matches.slice(0, 4)) {
        const a = document.createElement("a");
        a.href = hrefFor(x)+(goal?"?kb="+goal:"");
        a.innerHTML=icon(paths[x[2]]?x[2]:"grid");
        a.append(x[0]);
        strip.append(a);
      }
      main.prepend(strip);
    }
    if(typeof folderUI!=="undefined")folderUI.searchFolders(q);
    return;
  }
  if (item) {
    if (document.body.dataset.page !== page && location.protocol !== "file:") {
      location.replace(hrefFor(item));
      return;
    }

    if (!embedded)
      recent = read("historyEnabled", true)
        ? [page, ...recent.filter((x) => x !== page)].slice(0, 12)
        : [];
    if (!embedded) {
      save("recent", recent);
      if (read("historyEnabled", true)) {
        const visits = read("visits", {});
        visits[page] = (visits[page] || 0) + 1;
        save("visits", visits);
        save("activity18",[[Date.now(),page],...read("activity18",[])].slice(0,100));
      }
    }
    main.innerHTML = `<section class="panel"><a class="all" href="#${games.includes(item) ? "games" : "tools"}">← Back to ${games.includes(item) ? "games" : "tools"}</a><div class="heading"><h1>${icon(item[2])}${item[0]}</h1></div><p>${item[1]}</p><div id="work"></div><output aria-live="polite"></output></section>`;
    if (games.includes(item)) playClock = new PlayClock();
    if (page === "connect-four")
      $(".panel p").textContent = "Play locally or face the computer. Your unfinished round resumes on this device.";
    item[4]();
    if(["json-formatter","code-editor","apex-studio","text-compare","image-compressor","percentage-calculator","emi-calculator","sip-calculator","discount-calculator","gst-calculator"].includes(page)){
      const work=$("#work");
      import("./tool18.js").then(m=>{if(work.isConnected)m.attach(work,page)}).catch(()=>toast("Extra controls unavailable"));
    }
    if(updates173.has(page)&&!embedded){
      const stamp=document.createElement("small");
      stamp.className="stamp173";
      stamp.textContent="Updated "+updates173.get(page);
      $(".panel .heading")?.append(stamp);
    }
    if(page==="pdf-text-extractor")$("#work").addEventListener("change",()=>$("#work .send15")?.remove());
    enhanceWorkspace(item);
    if (games.includes(item)) mountConsole(item);
    else upgradeTool(item);
    if (!embedded && !games.includes(item)) {
      const panel=$(".panel");
      panel.classList.add("tool14");
      const crumbs=document.createElement("div");
      crumbs.className="toolPath14";
      const home=document.createElement("a"), category=document.createElement("a");
      home.href="#home";
      home.textContent="Home";
      category.href="#tools/"+categoryFor(item);
      category.textContent=categoryFor(item);
      const back=panel.querySelector(".all");
      back.textContent="All tools";
      back.before(crumbs);
      crumbs.append(home," / ",back," / ",category);
      const open = document.createElement("a");
      open.href = "./?tool=" + page + "#workspace";
      open.className = "toDesk";
      open.textContent = "Open in workspace ↗";
      $(".workbar").prepend(open);
    }
    if ($("#work input[type=file]")) {
      const el = $("#work input[type=file]");
      el.classList.add("upload");
      const hint = document.createElement("small");
      hint.textContent =
        "Processed in this browser · Your original file stays unchanged";
      el.after(hint);
    }
    const follow={"json-formatter":"json-to-apex","image-compressor":"image-to-pdf","apex-review":"apex-studio","soql-builder":"soql-to-apex","flow-map":"text-compare","compare-excel":"csv-to-json","pdf-compressor":"merge-pdf"};
    if(!embedded && itemById.has(follow[page])){
      const next=itemById.get(follow[page]),link=document.createElement("a");
      link.className="next173";
      link.href=hrefFor(next);
      link.textContent="Suggested next · "+next[0]+" →";
      $(".panel").append(link);
    }
    const related = items.filter(
      (x) => x !== item && categoryFor(x) === categoryFor(item),
    );
    cards(
      "More in " + categoryFor(item),
      related.slice(0, 4),
      games.includes(item) ? "games" : "grid",
      games.includes(item) ? "games" : "tools",
    );
    if(!embedded && !games.includes(item)){
      const grid=main.querySelector(":scope > .grid");
      grid?.classList.add("related14");
    }
    if (!games.includes(item) && !["notes", "to-do-list"].includes(page)) {
      const reset = document.createElement("button");
      reset.textContent = "Reset";
      reset.onclick = render;
      const copy = document.createElement("button");
      copy.textContent = "Copy result";
      copy.onclick = async () => {
        try {
          const text=$("output").textContent;
          await navigator.clipboard.writeText(text);
          copy.dispatchEvent(new CustomEvent("copied172",{detail:text}));
          copy.textContent = "Copied";
        } catch {
          copy.textContent = "Select result to copy";
        }
      };
      const row = document.createElement("div");
      row.className = "row extras";
      row.append(reset);
      if (!$("#work input[type=file]") || page==="invoice-generator") {
        const download = document.createElement("button");
        download.textContent = "Save text";
        download.onclick = () => downloadBlob(new Blob([$("output").textContent],{type:"text/plain"}),page+".txt");
        row.append(copy, download);
        const result=$("output");
        const syncActions=()=>{
          download.hidden=copy.hidden=!result.textContent;
          copy.textContent="Copy result";
        };
        syncActions();
        new MutationObserver(syncActions).observe(result,{childList:true});
      }
      const panel=$(".panel");
      panel.append(row);
      import("./results.js").then(m=>m.mount(panel,item,copy)).catch(()=>toast("Result history unavailable"));
    }
    return;
  }
  if(page==="folders" || page.startsWith("folders/")){
    if(typeof folderUI==="undefined")return location.replace("./#"+page);
    main.append(folderUI.directory());
    return;
  }
  const category = page.split("/")[1];
  if (page.split("/")[0] === "tools") {
    browse();
    const list = Object.hasOwn(groups, category) ? groups[category] : tools;
    return sortedGrid(list === tools ? "All Tools" : category, list, "grid");
  }
  if (page.split("/")[0] === "games") {
    main.insertAdjacentHTML(
      "beforeend",
      '<div class="gameHero"><small>TOOLCUT ARCADE · ' +
        games.length +
        ' GAMES</small><h1>Ready to play?</h1><p>Try a quick puzzle or pick up a saved quest.</p><a href="games/fraction-trail/">Play Fraction Trail →</a> <a href="#dashboard">My scores</a> <a href="#challenges">Daily &amp; weekly challenges</a></div>',
    );
    const [day, count] = read("arcadeDays", [-1, 0]);
    $(".gameHero p").textContent =
      (day >= Math.floor(Date.now() / 86400000) - 1 ? count : 0) +
      " day streak · " +
      Object.keys(read("achievements", {})).length +
      " game records · Esc to pause";
    const launch=document.createElement("div");
    launch.className="deck5";
    for(const id of recent.filter(id=>games.includes(itemById.get(id))).slice(0,4)){
      const a=document.createElement("a"),name=itemById.get(id)[0],score=read("achievements",{})[name];
      a.textContent=name+(score?" · Best "+score:"");a.href=hrefFor(itemById.get(id));launch.append(a);
    }
    if(launch.childElementCount){launch.prepend("Play again ");$(".gameHero").after(launch)}
    const modes = {
      Quests: games.filter((x) => x[6] === "quests"),
      "All games": games,
      "3D": games.filter((x) => x[0].includes("3D")),
      "Two players": games.filter(multiplayer),
      Solo: games.filter((x) => !localOnly.has(slug(x))),
    };
    const selected =
      Object.keys(modes).find((k) => k.replaceAll(" ", "-") === category) ||
      "All games";
    main.insertAdjacentHTML(
      "beforeend",
      '<div class="filters">' +
        Object.entries(modes)
          .map(
            ([k, list]) =>
              '<a class="' +
              (k === selected ? "chosen" : "") +
              '" href="#games' +
              (k === "All games" ? "" : "/" + k.replaceAll(" ", "-")) +
              '">' +
              k +
              " <b>" +
              list.length +
              "</b></a>",
          )
          .join("") +
        "</div>",
    );
    return sortedGrid(selected, [...modes[selected]].reverse(), "games");
  }
  if (page === "dashboard") {
    cards(
      "Favorites",
      favorites.map(id => itemById.get(id)).filter(Boolean),
      "bookmark",
    );
    if (recent.length)
      cards(
        "Recently used",
        recent.map((id) => items.find((x) => slug(x) === id)).filter(Boolean),
        "clock",
      );
    const awards = read("achievements", {});
    const heading = document.createElement("h2");
    heading.textContent = "Game records";
    main.append(heading);
    const record = document.createElement("output");
    record.textContent =
      Object.entries(awards)
        .map(([name, n]) => name + " · " + n)
        .join("\n") ||
      "Complete a scored challenge to unlock your first badge.";
    main.append(record);
    arrange5();
    const frequent = Object.entries(read("visits", {}))
      .filter(([id, n]) => n > 1 && itemById.has(id))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([id]) => itemById.get(id));
    if (frequent.length) cards("Frequently used", frequent, "clock");
    orderDashboard();
    dashboardSettings();
    const insights=document.createElement("section");
    insights.className="center18";
    main.append(insights);
    import("./center18.js").then(m=>{if(insights.isConnected)m.insights(insights)}).catch(()=>insights.remove());
    backupPanel();
    return;
  }
  if(page==="recent"){
    cards("Recently Used",recent.map(id=>itemById.get(id)).filter(Boolean),"clock");
    if(!recent.length)main.lastElementChild.textContent="Recently opened tools and games appear here when history is enabled.";
    return;
  }
  if (page === "favorites") {
    cards(
      "Favorites",
      favorites.map(id => itemById.get(id)).filter(Boolean),
      "bookmark",
    );
    if(typeof folderUI!=="undefined")folderUI.shelf(main,"Favorite folders",folderUI.remembered("favFolders13"));
    return arrangeFavorites8();
  }
  main.insertAdjacentHTML(
    "beforeend",
    '<section class="studios6"><strong>Studios</strong><a href="#studios">All studios</a><a href="#desktop">Desktop</a><a href="#studio/JSON">Developer</a><a href="#studio/Salesforce">Salesforce</a><a href="#studio/PDF">PDF pages</a><a href="#studio/Image">Photo</a><a href="#studio/Signature">Signature</a></section>',
  );
  homeLinks();
  quickStart();
  main.insertAdjacentHTML(
    "beforeend",
    '<div class="quick"><a href="#files">Files</a><a href="#guide">Guide & updates</a><a href="#workspace">＋ Open workspace</a><a href="tools/workflow-builder/">Build a workflow</a><a href="#tools/Editors">Editors</a><a href="#tools/Construction">Construction</a></div>',
  );
  browse();
  const preferred=read("categories12",[]).filter(name=>Object.hasOwn(groups,name));
  if(preferred.length){
    const links=document.createElement("div");
    links.className="quick";
    links.append("Favorite categories");
    for(const name of preferred){
      const link=document.createElement("a");
      link.href="#tools/"+name;
      link.textContent=name;
      links.append(link);
    }
    main.append(links);
  }
  const pins = read("pins", [])
    .map((x) => itemById.get(x))
    .filter(Boolean);
  if (pins.length) cards("Pinned by you", pins, "bookmark");
  cards(
    "Popular tools",
    [
      "json-formatter",
      "image-compressor",
      "merge-pdf",
      "qr-generator",
      "word-counter",
      "emi-calculator",
      "password-generator",
      "color-picker",
    ].map(id=>itemById.get(id)),
    "fire",
    "tools",
  );
  cards(
    "Play Games",
    ["chess", "circuit-3d", "sudoku", "word-search"].map((id) =>
      itemById.get(id),
    ),
    "games",
    "games",
  );
  cards(
    "File studio",
    [
      "pdf-to-word",
      "pdf-compressor",
      "image-to-text",
      "screenshot-beautifier",
    ].map(id=>itemById.get(id)),
    "bolt",
    "tools",
  );
  cards(
    "Salesforce developer hub",
    tools.filter((t) =>
      [
        "Visual SOQL Builder",
        "JSON to Apex",
        "Package XML Generator",
        "Apex Formatter",
      ].includes(t[0]),
    ),
    "code",
    "tools/Salesforce",
  );
  const topics = new Set(
    [...recent, ...favorites].map((id) => itemById.get(id)?.[5]),
  );
  const suggestions = items
    .filter(
      (i) => topics.has(i[5]) && ![...recent, ...favorites].includes(slug(i)),
    )
    .slice(0, 4);
  if (suggestions.length) cards("Based on your activity", suggestions, "bolt");
  if (recent.length)
    cards(
      "Recently Used",
      recent
        .slice(0, 4)
        .map((id) => items.find((x) => slug(x) === id))
        .filter(Boolean),
      "clock",
    );
  const visits17=read("visits",{});
  const frequent17=Object.keys(visits17).filter(id=>itemById.has(id)&&visits17[id]>1).sort((a,b)=>visits17[b]-visits17[a]).slice(0,4);
  if(frequent17.length&&read("historyEnabled",true)){
    cards("Frequent tools",frequent17.map(id=>itemById.get(id)),"clock");
    [...main.lastChild.children].forEach((card,i)=>card.querySelector("small").prepend(visits17[frequent17[i]]+" visits · "));
  }
  customizeHome7();
  if(typeof folderUI!=="undefined")folderUI.home();
  const shortcuts=document.createElement("div");
  shortcuts.className="hub18";
  shortcuts.innerHTML='<a href="#desktop">'+icon("grid")+'Desktop</a><a href="#studios">'+icon("layers")+'Studios</a><a href="#files">'+icon("pdf")+'Files</a><a href="#personalize">'+icon("color")+'Personalize</a><a href="#tour">'+icon("arrow")+'Quick tour</a>';
  main.prepend(shortcuts);
  const name17=read("name17","").trim();
  if(name17&&read("lang6","English")==="English"){
    const hour=new Date().getHours();
    $(".intro h1").firstChild.textContent=(hour<12?"Good morning":hour<18?"Good afternoon":"Good evening")+", "+name17+". ";
  }
  if(name17){
    const welcome=document.createElement("h2");
    welcome.className="welcome17";welcome.textContent="Welcome back, "+name17;
    main.prepend(welcome);
  }
}

search.oninput = (event) => {
  clearTimeout(searchTimer);
  if (event.isComposing) return;
  if (!search.value.trim()) return render();
  searchTimer = setTimeout(render, 85);
};
search.oncompositionend = () => search.oninput({ isComposing: false });
document.querySelector("header").addEventListener("click", (e) => {
  if (e.target.closest("a") && search.value) {
    search.value = "";
    render();
  }
});
window.onhashchange = () => {
  search.value = "";
  render();
  window.scrollTo(0, 0);
  softReveal(main);
};
document.addEventListener("keydown", (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === read("shortcut", "k")
  ) {
    e.preventDefault();
    if (e.key.toLowerCase() === "k" && window === window.parent) {
      if (!$("dialog[open]")) launch8();
      return;
    }
    if ($("#hero").hidden) {
      if (document.body.dataset.page) {
        location.href = "./?focus=search";
        return;
      }
      location.hash = "home";
      $("#hero").hidden = false;
    }
    search.focus();
    search.select();
  }
  if (e.target === search && !e.isComposing) {
    if (e.key === "Enter" && search.value.trim()) {
      e.preventDefault();
      render();
      main.querySelector(".card a")?.click();
    } else if (e.key === "Escape" && search.value) {
      e.preventDefault();
      search.value = "";
      render();
    } else if (e.key === "ArrowDown" && search.value.trim()) {
      e.preventDefault();
      render();
      main.querySelector(".jump a")?.focus();
    }
  }
});
const show = (value) => ($("output").textContent = value);
function setup(html, actions = {}) {
  $("#work").innerHTML = html + '<div class="row"></div>';
  for (const [label, fn] of Object.entries(actions)) {
    const b = document.createElement("button");
    b.className = "action";
    b.textContent = label;
    b.onclick = fn;
    $("#work .row").append(b);
  }
}
const area =
  '<textarea aria-label="Input" placeholder="Paste or type here"></textarea>';
const input = () => $("textarea").value;
function browse() {
  main.insertAdjacentHTML(
    "beforeend",
    '<div class="filters">' +
      ["All", ...Object.keys(groups)]
        .map((g) => {
          const url = "#tools" + (g === "All" ? "" : "/" + g);
          return (
            '<a class="' +
            ((location.hash || "#" + document.body.dataset.page) === url
              ? "chosen"
              : "") +
            '" href="' +
            url +
            '">' +
            g +
            " <b>" +
            (g === "All" ? tools.length : groups[g].length) +
            "</b>" +
            "</a>"
          );
        })
        .join("") +
      "</div>",
  );
}
