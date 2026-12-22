const $ = (selector) => document.querySelector(selector);
const main = $("main"),
  search = $("#search");
const paths = {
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
  grid: "M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
  bolt: "M14 2L4 14h7l-1 8 10-12h-8Z",
};
const icon = (name) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
$("#finder").insertAdjacentHTML("afterbegin", icon("search"));
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
let favorites = read("favorites", []),
  recent = read("recent", []);
function theme(dark) {
  document.body.classList.toggle("dark", dark);
  $("#theme").innerHTML = icon(dark ? "sun" : "moon");
  save("dark", dark);
}
theme(read("dark", false));
$("#theme").onclick = () => theme(!document.body.classList.contains("dark"));
const tools = [
  ["JSON Formatter", "Format and validate JSON", "json", "#8251ee", jsonTool],
  ["Image Compressor", "Reduce image file size", "image", "#219e77", compress],
  ["Word Counter", "Count words and characters", "text", "#3881f2", count],
  ["Password Generator", "Create strong passwords", "key", "#ee8734", password],
  [
    "Percentage Calculator",
    "Calculate a percentage of a value",
    "calc",
    "#ec5387",
    percentage,
  ],
  ["Base64 Converter", "Encode and decode text", "code", "#079eb7", base64],
  ["Stopwatch", "Track time and record laps", "clock", "#9052ee", stopwatch],
  [
    "Case Converter",
    "Change text to different cases",
    "type",
    "#e06643",
    cases,
  ],
  [
    "Random Picker",
    "Pick a random item from a list",
    "bolt",
    "#3879ed",
    picker,
  ],
  ["UUID Generator", "Generate a unique identifier", "code", "#199976", uuid],
];
const games = [
  ["Tic-Tac-Toe", "Two players on one device", "grid", "#ded3ff", tic],
  ["Reaction Test", "How fast can you react?", "bolt", "#ffdfae", reaction],
  ["Memory Match", "Find all eight pairs", "games", "#b9f3e2", memory],
  ["Number Puzzle", "Slide the tiles into order", "calc", "#cbe1ff", puzzle],
];
const groups = {
  Developer: [0, 5, 9],
  Images: [1],
  Text: [2, 7],
  Utilities: [3, 8],
  Calculators: [4],
  Productivity: [6],
  PDF: [],
  Salesforce: [],
  Study: [],
  Business: [],
  Design: [],
  Planning: [],
};
function add(category, name, desc, run) {
  const [id, tone] = {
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
  }[category];
  groups[category].push(tools.length);
  tools.push([
    name,
    desc,
    name === "QR Generator" ? "qr" : name === "Color Picker" ? "color" : id,
    tone,
    run,
  ]);
}
registerUtilities();
registerFiles();
registerGames();
registerCollection();
extraTools();
advancedPDF();
advancedImages();
registerArcade();
registerDocuments();
registerHub();
registerDaily();
registerPlay();
const items = [...tools, ...games];
const slug = (item) => item[0].toLowerCase().replaceAll(" ", "-");
const hrefFor = (item) =>
  (games.includes(item) ? "games/" : "tools/") + slug(item) + "/";
const categoryFor = (item) =>
  games.includes(item)
    ? "Games"
    : Object.keys(groups).find((k) => groups[k].includes(tools.indexOf(item)));
function cards(title, list, symbol, link = "") {
  main.insertAdjacentHTML(
    "beforeend",
    `<div class="heading"><h2>${icon(symbol)}${title}</h2>${link ? `<a class="all" href="#${link}">View all ${link} ${icon("arrow")}</a>` : ""}</div>
 <div class="grid">${list
   .map((item) => {
     const [name, desc, id, tone] = item,
       game = games.includes(item);
     return `<article class="card ${game ? "play" : ""}" style="--tone:${tone}">
 ${game ? gameArt(item) : '<div class="icon" style="color:' + tone + '">' + icon(id) + "</div>"}
 <strong><a href="${hrefFor(item)}">${name}</a></strong><small>${desc}</small>
 <button class="save" data-id="${slug(item)}" aria-label="Favorite ${name}" aria-pressed="${favorites.includes(slug(item))}">${icon("bookmark")}</button></article>`;
   })
   .join("")}</div>`,
  );
  if (!list.length)
    main.insertAdjacentHTML(
      "beforeend",
      `<p>${title === "Favorites" ? "Use the bookmark on any card to save it here." : "No matches. Try another search."}</p>`,
    );
}
main.addEventListener("click", (e) => {
  const btn = e.target.closest(".save");
  if (!btn) return;
  const id = btn.dataset.id;
  favorites = favorites.includes(id)
    ? favorites.filter((x) => x !== id)
    : [...favorites, id];
  save("favorites", favorites);
  toast(
    favorites.includes(id) ? "Saved to favorites" : "Removed from favorites",
  );
  if (location.hash === "#favorites" && !search.value) render();
  else
    document
      .querySelectorAll(".save")
      .forEach((b) =>
        b.setAttribute("aria-pressed", favorites.includes(b.dataset.id)),
      );
});
let cleanup = () => {};
function render() {
  cleanup();
  cleanup = () => {};
  main.replaceChildren();
  const page = location.hash.slice(1) || document.body.dataset.page || "home",
    q = search.value.trim().toLowerCase();
  document.body.classList.toggle("landing", page === "home" && !q);
  const item = items.find((x) => slug(x) === page);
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
  $("#hero").hidden = !!item;
  if (q)
    return cards(
      "Search results",
      items.filter((x) =>
        (
          x.slice(0, 2).join(" ") +
          (games.includes(x) && /two players/i.test(x[1])
            ? " multiplayer"
            : "") +
          " " +
          (games.includes(x)
            ? "games"
            : Object.keys(groups).find((k) =>
                groups[k].includes(tools.indexOf(x)),
              ))
        )
          .toLowerCase()
          .includes(q),
      ),
      "search",
    );
  if (item) {
    if (!document.body.dataset.page && location.protocol !== "file:") {
      location.replace(hrefFor(item));
      return;
    }

    recent = [page, ...recent.filter((x) => x !== page)].slice(0, 4);
    save("recent", recent);
    main.innerHTML = `<section class="panel"><a class="all" href="#${games.includes(item) ? "games" : "tools"}">← Back to ${games.includes(item) ? "games" : "tools"}</a><div class="heading"><h1>${icon(item[2])}${item[0]}</h1></div><p>${item[1]}</p><div id="work"></div><output aria-live="polite"></output></section>`;
    item[4]();
    enhanceWorkspace(item);
    if ($("#work input[type=file]")) {
      const el = $("#work input[type=file]");
      el.classList.add("upload");
      const hint = document.createElement("small");
      hint.textContent =
        "Processed in this browser · Your original file stays unchanged";
      el.after(hint);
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
    if (!games.includes(item) && !["notes", "to-do-list"].includes(page)) {
      const reset = document.createElement("button");
      reset.textContent = "Reset";
      reset.onclick = render;
      const copy = document.createElement("button");
      copy.textContent = "Copy result";
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText($("output").textContent);
          copy.textContent = "Copied";
        } catch {
          copy.textContent = "Select result to copy";
        }
      };
      const row = document.createElement("div");
      row.className = "row extras";
      row.append(reset);
      if (!$("#work input[type=file]")) {
        const download = document.createElement("button");
        download.textContent = "Save text";
        download.onclick = () => {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob([$("output").textContent], { type: "text/plain" }),
          );
          a.download = page + ".txt";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        };
        row.append(copy, download);
        download.hidden = !$("output").textContent;
        new MutationObserver(
          () => (download.hidden = !$("output")?.textContent),
        ).observe($("output"), { childList: true });
      }
      $(".panel").append(row);
      copy.hidden = !$("output").textContent;
      new MutationObserver(() => {
        copy.hidden = !$("output")?.textContent;
        copy.textContent = "Copy result";
      }).observe($("output"), { childList: true });
    }
    return;
  }
  const category = page.split("/")[1];
  if (page.split("/")[0] === "tools") {
    browse();
    const list = Object.hasOwn(groups, category)
      ? groups[category].map((i) => tools[i])
      : tools;
    return cards(list === tools ? "All Tools" : category, list, "grid");
  }
  if (page.split("/")[0] === "games") {
    const modes = {
      "All games": games,
      "3D": games.filter((x) => x[0].includes("3D")),
      "Two players": games.filter((x) => /two players/i.test(x[1])),
      Solo: games.filter((x) => !/two players/i.test(x[1])),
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
    return cards(selected, [...modes[selected]].reverse(), "games");
  }
  if (page === "dashboard") {
    cards(
      "Favorites",
      items.filter((x) => favorites.includes(slug(x))),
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
    return;
  }
  if (page === "favorites")
    return cards(
      "Favorites",
      items.filter((x) => favorites.includes(slug(x))),
      "bookmark",
    );
  browse();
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
    ].map((id) => tools.find((x) => slug(x) === id)),
    "fire",
    "tools",
  );
  cards("Play Games", games.slice(16, 20), "games", "games");
  cards(
    "File studio",
    [
      "pdf-to-word",
      "pdf-compressor",
      "image-to-text",
      "screenshot-beautifier",
    ].map((id) => tools.find((x) => slug(x) === id)),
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
    "tools",
  );
  if (recent.length)
    cards(
      "Recently Used",
      recent.map((id) => items.find((x) => slug(x) === id)).filter(Boolean),
      "clock",
    );
}
search.oninput = render;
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
};
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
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
  if (e.key === "Enter" && e.target === search) $(".card a")?.click();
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
function jsonTool() {
  function format(n) {
    try {
      show(JSON.stringify(JSON.parse(input()), null, n));
    } catch (e) {
      show(e.message);
    }
  }
  setup(area, { Format: () => format(2), Minify: () => format(0) });
}
function count() {
  setup(area);
  $("textarea").oninput = () =>
    show(
      (input().match(/\S+/gu) || []).length +
        " words · " +
        Array.from(input()).length +
        " characters",
    );
  $("textarea").oninput();
}
function cases() {
  setup(area, {
    UPPERCASE: () => show(input().toUpperCase()),
    lowercase: () => show(input().toLowerCase()),
    "Title Case": () =>
      show(
        input()
          .toLowerCase()
          .replace(/(^|\s)\p{L}/gu, (s) => s.toUpperCase()),
      ),
  });
}
function picker() {
  setup("<p>Enter one choice per line.</p>" + area, {
    Pick: () => {
      const list = input()
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean);
      show(list[Math.floor(Math.random() * list.length)] || "Enter a choice");
    },
  });
}
function uuid() {
  setup("", { Generate: () => show(crypto.randomUUID()) });
}
function password() {
  function generate() {
    const chars =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?";
    const bytes = crypto.getRandomValues(
      new Uint8Array(Number($("#length").value)),
    );
    show(Array.from(bytes, (x) => chars[x % 64]).join(""));
  }
  setup(
    '<label>Length &nbsp;<select id="length"><option>16</option><option>24</option><option>32</option></select></label>',
    { Generate: generate },
  );
  generate();
}
function percentage() {
  setup(
    '<label><input type="number" id="pct" aria-label="Percentage" value="15"> % of </label><input type="number" aria-label="Amount" id="amount" value="200">',
    {
      Calculate: () => {
        const n = ($("#pct").valueAsNumber * $("#amount").valueAsNumber) / 100;
        show(Number.isFinite(n) ? n : "Enter two valid numbers");
      },
    },
  );
}
function base64() {
  setup(area, {
    Encode: () => {
      let binary = "";
      for (const b of new TextEncoder().encode(input()))
        binary += String.fromCharCode(b);
      show(btoa(binary));
    },
    Decode: () => {
      try {
        show(
          new TextDecoder("utf-8", { fatal: true }).decode(
            Uint8Array.from(atob(input()), (c) => c.charCodeAt(0)),
          ),
        );
      } catch {
        show("Invalid Base64 or UTF-8 text");
      }
    },
  });
}
function stopwatch() {
  let elapsed = 0,
    start,
    timer;
  const time = () =>
    ((elapsed + (timer ? performance.now() - start : 0)) / 1000).toFixed(2) +
    " s";
  const paint = () => show(time());
  cleanup = () => clearInterval(timer);
  setup("<ol></ol>", {
    "Start / Pause": () => {
      if (timer) {
        elapsed += performance.now() - start;
        cleanup();
        timer = null;
        paint();
      } else {
        start = performance.now();
        timer = setInterval(paint, 30);
      }
    },
    Lap: () =>
      $("ol").insertAdjacentHTML("beforeend", "<li>" + time() + "</li>"),
    Reset: () => {
      cleanup();
      timer = null;
      elapsed = 0;
      $("ol").replaceChildren();
      paint();
    },
  });
  paint();
}
function compress() {
  let url,
    active = true;
  cleanup = () => {
    active = false;
    if (url) URL.revokeObjectURL(url);
  };
  setup(
    '<input aria-label="Image" type="file" accept="image/png,image/jpeg,image/webp"><label>JPEG quality<input type="range" min="10" max="95" value="75"></label><a id="download" download="toolcut.jpg"></a>',
    {
      "Compress to JPEG": async (e) => {
        const file = $("[type=file]").files[0];
        if (!file) return show("Choose an image first.");
        const btn = e.currentTarget,
          link = $("#download"),
          quality = $("[type=range]").value / 100;
        btn.disabled = true;
        link.textContent = "";
        try {
          const img = await createImageBitmap(file);
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext("2d");
          ctx.fillStyle = "white";
          ctx.fillRect(0, 0, c.width, c.height);
          ctx.drawImage(img, 0, 0);
          img.close();
          const blob = await new Promise((resolve) =>
            c.toBlob(resolve, "image/jpeg", quality),
          );
          if (!active) return;
          if (url) URL.revokeObjectURL(url);
          link.href = url = URL.createObjectURL(blob);
          link.textContent = "Download JPEG";
          show(
            Math.ceil(file.size / 1024) +
              " KB → " +
              Math.ceil(blob.size / 1024) +
              " KB",
          );
        } catch {
          if (active)
            show("Unable to process this image. Try a smaller JPG or PNG.");
        } finally {
          btn.disabled = false;
        }
      },
    },
  );
}
function board(size, click, reset) {
  setup('<div class="board"></div>', { Restart: reset });
  $(".board").style.gridTemplateColumns = "repeat(" + size + ",1fr)";
  return Array.from({ length: size * size }, (_, i) => {
    const el = document.createElement("button");
    el.className = "cell";
    el.setAttribute("aria-label", "Tile " + (i + 1));
    el.onclick = () => click(i);
    $(".board").append(el);
    return el;
  });
}
function tic() {
  let turn = "X",
    done = false;
  const cells = board(
    3,
    (i) => {
      if (done || cells[i].textContent) return;
      cells[i].textContent = turn;
      done = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6],
      ].some((line) => line.every((j) => cells[j].textContent === turn));
      if (done) return show(turn + " wins!");
      turn = turn === "X" ? "O" : "X";
      show(cells.every((x) => x.textContent) ? "Draw" : turn + " to play");
    },
    render,
  );
  show("X to play");
}
function reaction() {
  let timer, start;
  cleanup = () => clearTimeout(timer);
  setup("", {
    Start: (e) => {
      const b = e.currentTarget;
      if (timer) {
        cleanup();
        timer = null;
        show("Too soon!");
        b.textContent = "Retry";
      } else if (start) {
        show(Math.round(performance.now() - start) + " ms");
        start = null;
        b.style.background = "";
        b.textContent = "Retry";
      } else {
        show("Click when green");
        b.textContent = "Wait…";
        timer = setTimeout(
          () => {
            timer = null;
            b.style.background = "#108349";
            b.textContent = "Click!";
            start = performance.now();
          },
          1200 + Math.random() * 3000,
        );
      }
    },
  });
}
function memory() {
  const deck = Array.from("🍉🍊🥝🍇🍒🍓🍋🍍".repeat(2));
  for (let i = 15; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  let first = null,
    timer,
    pairs = 0,
    moves = 0;
  cleanup = () => clearTimeout(timer);
  const cells = board(
    4,
    (i) => {
      if (timer || cells[i].textContent !== "?") return;
      cells[i].textContent = deck[i];
      if (first === null) {
        first = i;
        return;
      }
      const j = first;
      first = null;
      moves++;
      if (deck[i] === deck[j]) pairs++;
      else
        timer = setTimeout(() => {
          cells[i].textContent = cells[j].textContent = "?";
          timer = null;
        }, 700);
      show(
        (pairs === 8 ? "You won!" : pairs + " pairs") +
          " · " +
          moves +
          " moves",
      );
    },
    render,
  );
  cells.forEach((c) => (c.textContent = "?"));
}
function puzzle() {
  const tiles = [1, 2, 3, 4, 5, 6, 7, 8, ""];
  let blank = 8,
    moves = 0;
  const near = (i) =>
    Math.abs((i % 3) - (blank % 3)) +
      Math.abs(Math.floor(i / 3) - Math.floor(blank / 3)) ===
    1;
  function swap(i) {
    tiles[blank] = tiles[i];
    tiles[i] = "";
    blank = i;
  }
  const solved = () => tiles.join("") === "12345678" && blank === 8;
  do {
    for (let n = 0; n < 100; n++) {
      const options = tiles.map((_, i) => i).filter(near);
      swap(options[Math.floor(Math.random() * options.length)]);
    }
  } while (solved());
  const cells = board(
    3,
    (i) => {
      if (!near(i) || solved()) return;
      swap(i);
      paint();
      show((solved() ? "Solved! " : "") + ++moves + " moves");
    },
    render,
  );
  function paint() {
    cells.forEach((c, i) => (c.textContent = tiles[i]));
  }
  paint();
}
if (typeof window !== "undefined" && !window.buildOnly) {
  startWorkspace();
  render();
}
if (location.search === "?focus=search") search.focus();

function browse() {
  main.insertAdjacentHTML(
    "beforeend",
    '<div class="filters">' +
      ["All", ...Object.keys(groups)]
        .map((g) => {
          const url = "#tools" + (g === "All" ? "" : "/" + g);
          return (
            '<a class="' +
            (location.hash === url ? "chosen" : "") +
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
