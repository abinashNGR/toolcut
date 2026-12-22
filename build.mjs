// Run node build.mjs from the repository root after editing the catalog or shell.
import fs from "node:fs";
import vm from "node:vm";
const read = (path) => fs.readFileSync(path, "utf8");
const write = (path, content) => {
  fs.mkdirSync(path, { recursive: true });
  fs.writeFileSync(path + "/index.html", content);
};
const base = "https://abinashngr.github.io/toolcut/";
const template = read("index.html");
const scripts = [
  "utilities.js",
  "files.js",
  "games.js",
  "collection.js",
  "advanced.js",
  "arcade.js",
  "workspace.js",
  "documents.js",
  "hub.js",
  "daily.js",
  "play.js",
  "app.js",
]
  .map(read)
  .join("\n");
// Register the shared catalog without starting the browser UI.
const el = {
  addEventListener() {},
  insertAdjacentHTML() {},
  classList: { toggle() {} },
};
const catalog = vm.runInNewContext(
  scripts +
    "\nitems.map(i=>({name:i[0],desc:i[1],id:slug(i),url:hrefFor(i),group:categoryFor(i)}))",
  {
    window: { buildOnly: true },
    location: { search: "" },
    document: { addEventListener() {}, querySelector: () => el, body: el },
  },
);
if (new Set(catalog.map((x) => x.id)).size !== catalog.length)
  throw Error("Duplicate slugs");
const esc = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const link = (x) => '<a href="' + x.url + '">' + esc(x.name) + "</a>";
const groups = [...new Set(catalog.map((x) => x.group))];
const head = (title, desc, url, depth) =>
  template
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
      .replace("<body>", '<body data-page="' + x.id + '">')
      .replace('<section id="hero">', '<section id="hero" hidden>')
      .replace(
        "<h1>Everyday tools.<br><span>Playtime, too.</span></h1>",
        '<div class="placeholder" hidden></div>',
      )
      .replace(
        '<main class="wrap"></main>',
        '<main class="wrap">' + content + "</main>",
      ),
  );
}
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
    .replace(/<script[^>]+><\/script>/g, "") +
    '<body><main class="wrap directory"><a class="all" href="./">← ToolCut home</a><h1>All tools and games</h1>' +
    directory +
    "</main></body></html>",
);
fs.writeFileSync(
  "sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ["", "directory/", ...catalog.map((x) => x.url)]
      .map((url) => "<url><loc>" + base + url + "</loc></url>")
      .join("\n") +
    "\n</urlset>",
);
console.log(catalog.length + " pages");

import { createHash } from "node:crypto";
const assets = [...template.matchAll(/<script defer src="([^"]+)"/g)].map(
  (match) => match[1],
);
const hash = createHash("sha256");
for (const path of [
  "index.html",
  "style.css",
  "workspace.css",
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
    .replace("__VERSION__", hash.digest("hex").slice(0, 16))
    .replace("__SCRIPTS__", JSON.stringify(assets).slice(1, -1)),
);
