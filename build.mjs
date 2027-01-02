// Run node build.mjs from the repository root after editing the catalog or shell.
import fs from "node:fs";
import vm from "node:vm";
const read = (path) => fs.readFileSync(path, "utf8");
const write = (path, content) => {
  fs.mkdirSync(path, { recursive: true });
  fs.writeFileSync(path + "/index.html", content);
};
const base = "https://abinashngr.github.io/toolcut/";
const releases=JSON.parse(read("releases.json"));
const [version17,,,date17,build17]=releases[0];
if(!date17||!build17)throw Error("Release date and build required");
for(const [i,[,,,date,number]] of releases.entries()){
  if(date==null&&number==null)continue;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||new Date(date).toISOString().slice(0,10)!==date||
     !Number.isSafeInteger(number)||number<1||(i && (date>releases[i-1][3]||number>=releases[i-1][4])))throw Error("Check release date and build order");
}
console.log("ToolCut",version17,"build",build17,date17);
if(!releases.length)throw Error("Add a release");
for(const [i,[v,title,notes]] of releases.entries()){
  if(!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v)||!title.trim()||!notes.length||notes.some(n=>!n.trim())||
    (i && v.localeCompare(releases[i-1][0],"en",{numeric:true})>=0))throw Error("Invalid release or order: "+v);
}
fs.writeFileSync("CHANGELOG.md","# ToolCut releases\n\nSelected documented releases, newest first. Earlier version labels are normalized to three parts.\n\n"+releases.map(([v,t,notes,date,num])=>"## "+v+" · "+t+(date?" — "+date+" · Build "+num:"")+"\n\n"+notes.map(n=>"- "+n).join("\n")).join("\n\n")+"\n");
// Only the root page paints the landing layout before the app boots.
// Paint navigation and release details with the initial document, even on slow connections.
const links173=/<!-- home links -->[\s\S]*?<!-- \/home links -->/;
// Keep only above-the-fold additions in the initial stylesheet. The complete
// stylesheet still serves every route and is precached for offline use.
const fullCSS=read("four.css");
function sliceCSS(begin,end){
  const a=fullCSS.indexOf(begin),b=fullCSS.indexOf(end,a);
  if(a<0||b<=a)throw Error("Missing critical CSS boundary "+begin);
  return fullCSS.slice(a,b);
}
const critical=[
  sliceCSS("/* ToolCut 14","body .directory13"),
  sliceCSS("@media(max-width:820px){\n body>header","@keyframes rise14"),
  sliceCSS("/* Reserve the landing controls","/* 17.2 */"),
  sliceCSS("/* Release links share",".diff9 .current173")
].join("\n").replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ");
const regular='<link rel="stylesheet" href="four.css" />';
const home=read("index.html").replace(/<!-- first paint -->[\s\S]*?<!-- end paint -->/,regular);
const paint='<!-- first paint --><style>'+critical+'</style><link rel="stylesheet" href="four.css" media="print" fetchpriority="high" onload="this.media=\'all\'"><noscript>'+regular+'</noscript><!-- end paint -->';
if(!links173.test(home))throw Error("Missing landing shortcuts");
const template=home.replace('<body class="landing">','<body>')
  .replace(/        <!-- home links -->[\s\S]*?<!-- \/home links -->\n/,"")
  .replaceAll(' fetchpriority="low"',"");
const shortcuts='<div class="introFoot173"><div class="heroLinks14">'+
  '<a href="#workspace" data-icon="grid"><b>Workspace</b></a>'+
  '<a href="#favorites" data-icon="bookmark">Saved</a>'+
  '<a href="#dashboard" data-icon="clock">Recent</a></div>'+
  '<div class="release173"><a href="#guide" data-icon="layers">Guide &amp; Updates</a>'+
  '<a href="#guide" title="Build '+build17+' · '+date17+'" aria-label="Version '+version17+' · Build '+build17+' · '+date17+'">v'+version17+'</a></div></div>';
fs.writeFileSync("index.html",home.replace(regular,paint).replace(links173,"<!-- home links -->"+shortcuts+"<!-- /home links -->")
  .replaceAll("<script defer src=",'<script defer fetchpriority="low" src='));
const units = [
  "breaks",
  "pro",
  "desk",
  "studio",
  "av",
  "basic",
  "classic",
  "utilities",
  "files",
  "games",
  "collection",
  "advanced",
  "arcade",
  "documents",
  "hub",
  "daily",
  "play",
  "editors",
  "pipeline",
  "sfstudio",
  "extras",
  "quests",
];
const palette = {
  Editors: ["image", "#bd4278"],
  Construction: ["grid", "#117068"],
  Studio: ["image", "#0c887d"],
  Media: ["bolt", "#b54c35"],
  Developer: ["code", "#8651ed"],
  Images: ["image", "#189870"],
  PDF: ["pdf", "#e84962"],
  Calculators: ["calc", "#db5987"],
  Utilities: ["grid", "#147cb4"],
  Productivity: ["clock", "#7b51ed"],
  Salesforce: ["code", "#138fde"],
  Text: ["text", "#3971d6"],
  Study: ["text", "#ba5014"],
  Business: ["calc", "#21877b"],
  Design: ["color", "#ad3977"],
  Planning: ["clock", "#4b6fd1"],
};
const entries = [];
for (const unit of units) {
  const add = (group, name, desc, run, icon, tone, symbol) => {
    if (typeof run !== "function") throw Error("Missing handler " + name);
    const [defaultIcon, defaultTone] =
      group === "Games" ? ["games", "#ded6ff"] : palette[group];
    entries.push([
      name,
      desc,
      icon ||
        { "QR Generator": "qr", "Color Picker": "color" }[name] ||
        defaultIcon,
      tone || defaultTone,
      null,
      group,
      unit,
      symbol,
    ]);
  };
  const games = {
    push: (...list) =>
      list.forEach(([name, desc, id, tone, fn, symbol]) =>
        add("Games", name, desc, fn, id, tone, symbol),
      ),
  };
  vm.runInNewContext(
    read("common.js") +
      "\n" +
      read(unit + ".js")
        .replace(/^import .*$/gm, "")
        .replaceAll("export ", "") +
      "\nregister(add,games)",
    { add, games },
  );
}
fs.writeFileSync(
  "catalog.js",
  "// Generated by build.mjs\nconst catalog = " +
    JSON.stringify(entries) + ";\nconst releases17 = "+JSON.stringify(releases) +
    ";\n",
);
const catalog = entries.map(([name, desc, , , , group, unit]) => {
  const id = name.toLowerCase().replaceAll(" ", "-");
  return {
    name,
    desc,
    id,
    group,
    unit,
    url: (group === "Games" ? "games/" : "tools/") + id + "/",
  };
});
if (new Set(catalog.map((x) => x.id)).size !== catalog.length)
  throw Error("Duplicate slugs");
const ids173=new Set(catalog.map(x=>x.id));
for(const [v,,,,,changed=[]] of releases)
  for(const id of changed)if(!ids173.has(id))throw Error("Unknown updated tool "+id+" in "+v);
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const link = (x) => '<a href="' + x.url + '">' + esc(x.name) + "</a>";
const groups = [...new Set(catalog.map((x) => x.group))];
const head = (title, desc, url, depth) =>
  template
    .replace('    <script defer src="folders.js"></script>\n', "")
    .replace("<head>", '<head>\n<base href="' + depth + '">')
    .replace(
      "<title>ToolCut — Free online tools and games</title>",
      "<title>" + esc(title) + " | ToolCut</title>",
    )
    .replace(
      /name="description"\s+content="[^"]*"/,
      'name="description" content="' + esc(desc) + '"',
    )
    .replace(base + '"', base + url + '"');
for (const x of catalog) {
  if (!/^[a-z0-9-]+$/.test(x.id)) throw Error(x.id);
  const related = catalog
    .filter((y) => y !== x && x.group === y.group)
    .slice(0, 4);
  const content =
    '<section class="panel"><h1>' +
    esc(x.name) +
    "</h1><p>" +
    esc(x.desc) +
    '</p><noscript>Enable JavaScript to use this page.</noscript><div class="filters">' +
    related.map(link).join("") +
    "</div></section>";
  write(
    x.url,
    head(
      x.name,
      x.desc.replace(/[.!?]?$/, "") +
        ". Use " +
        x.name +
        " for free in your browser without signing up.",
      x.url,
      "../../",
    )
      .replace(
        '<script type="module">boot()</script>',
        (x.group === "Games" ? '<script defer src="arena.js"></script>' : "") +
          '<script type="module">import {register} from "./' +
          x.unit +
          '.js";boot(register)</script>',
      )
      .replace("<body>", '<body data-page="' + x.id + '">')
      .replace('<section id="hero">', '<section id="hero" hidden>')
      .replace(
        /<h1>[^<]*<span>[^<]*<\/span><\/h1>/,
        '<div class="placeholder" hidden></div>',
      )
      .replace(
        '<main class="wrap"></main>',
        '<main class="wrap">' + content + "</main>",
      ),
  );
}
write(
  "salesforce",
  head(
    "Salesforce tools",
    "Build SOQL, review debug logs and generate Apex and metadata.",
    "salesforce/",
    "../",
  ).replace("<body>", '<body data-page="tools/Salesforce">'),
);
const directory = groups
  .map(
    (g) =>
      "<h2>" +
      g +
      '</h2><div class="filters">' +
      catalog
        .filter((x) => x.group === g)
        .map(link)
        .join("") +
      "</div>",
  )
  .join("");
write(
  "directory",
  head(
    "Tools and games directory",
    "Browse all free tools and games by category.",
    "directory/",
    "../",
  )
    .split("<body>")[0]
    .replace(/<script[^>]+>.*?<\/script>/g, "") +
    '<body><main class="wrap directory"><a class="all" href="./">← ToolCut home</a><h1>All tools and games</h1>' +
    directory +
    "</main></body></html>",
);
fs.writeFileSync(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ["", "directory/", "salesforce/", ...catalog.map((x) => x.url)]
      .map((url) => "<url><loc>" + base + url + "</loc></url>")
      .join("\n") +
    "\n</urlset>",
);
// Folder links reference canonical routes and never create additional pages.
const folderMap=vm.runInNewContext(read("folders.js")+"\nfolderCatalog");
const registry=new Map(catalog.map(entry=>[entry.id,entry]));
const mapped=new Set();
for(const [key,[title,,groups]] of Object.entries(folderMap)){
  const paths=new Set();
  for(const [label,ids] of Object.entries(groups)){
    const path=label.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/-$/,"");
    if(!path || paths.has(path) || !ids.length || new Set(ids).size!==ids.length)
      throw Error("Invalid folder "+title+" / "+label);
    paths.add(path);
    for(const id of ids){
      if(!registry.has(id) || (key==="games")!==(registry.get(id).group==="Games"))
        throw Error("Invalid folder item "+id);
      mapped.add(id);
    }
  }
}
for(const id of registry.keys())if(!mapped.has(id))throw Error("Missing folder mapping "+id);
console.log(mapped.size+" mapped entries in "+Object.keys(folderMap).length+" folders");
console.log(catalog.length + " pages");

import { createHash } from "node:crypto";
const assets = [...template.matchAll(/<script defer src="([^"]+)"/g)].map(
  (match) => match[1],
);
assets.push(
  "windows18.js","center18.js","tool18.js","batch18.js","results.js","workbench.js","workbench.css","desktop.js","files17.js","guide.js",
  "lab.js",
  "lab-worker.js",
  "media6.js",
  "extensions.js",
  "scan-worker.js",
  "compress-worker.js",
  "arena.js",
  ...units.map((x) => x + ".js"),
);
const hash = createHash("sha256");
for (const path of [
  "index.html",
  "style.css",
  "workspace.css",
  "four.css",
  "site.webmanifest",
  "studio.svg",
  "sitemap.xml",
  "worker.template",
  "vendor/zip.js",
  "vendor/chess.js",
  "vendor/pdf-lib.min.js",
  "vendor/qrcode.js",
  ...assets,
])
  hash.update(fs.readFileSync(path));
fs.writeFileSync(
  "sw.js",
  read("worker.template")
    .replace("__ROUTES__", JSON.stringify(catalog.map((x) => x.url)))
    .replace("__VERSION__", hash.digest("hex").slice(0, 16))
    .replace("__SCRIPTS__", JSON.stringify(assets).slice(1, -1)),
);
