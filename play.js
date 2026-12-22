const playCatalog = [
  ["Chess", "Two players · Select a piece and a destination.", "♞", chessBoard],
  [
    "Ludo Sprint",
    "Two players · Bring two tokens home on a short track.",
    "⚄",
    ludo,
  ],
  [
    "Carrom Pocket",
    "Two players · Aim the striker and pocket more coins.",
    "◎",
    carrom,
  ],
  ["Circuit 3D", "Race against the clock on a winding circuit.", "🏁", race],
  [
    "Bowling 3D",
    "Aim down the lane and clear ten pins in two rolls.",
    "🎳",
    () => sports(false),
  ],
  [
    "Basketball 3D",
    "Aim and launch five free throws.",
    "🏀",
    () => sports(true),
  ],
  ["Maze Escape", "Find a path through a new maze.", "↱", maze],
  [
    "Word Search",
    "Select the first and last letters of each word.",
    "ABC",
    wordGrid,
  ],
  ["Minesweeper", "Clear the safe cells and flag hidden mines.", "✹", mines],
  [
    "Daily Arithmetic",
    "Solve ten date-based arithmetic questions.",
    "±",
    arithmetic,
  ],
  [
    "Lights Out",
    "Turn off every light by toggling its neighbors.",
    "✦",
    lights,
  ],
  ["Word Rescue", "Guess a hidden word in six misses.", "A?", rescue],
  [
    "Color Recall",
    "Repeat an increasingly long sequence of colors.",
    "◈",
    recall,
  ],
  [
    "Digit Detective",
    "Find the four distinct digits in eight guesses.",
    "123",
    digits,
  ],
];
function registerPlay() {
  playCatalog.forEach(([name, desc, , fn], i) =>
    games.push([
      name,
      desc,
      "games",
      ["#ded6ff", "#bdeede", "#ffdda8", "#cfe3ff"][i % 4],
      fn,
    ]),
  );
}
function reward(points, msg = "Complete!") {
  const name =
      items.find((x) => slug(x) === document.body.dataset.page)?.[0] ||
      "Challenge",
    records = read("achievements", {});
  const best = Math.max(records[name] || 0, points);
  records[name] = best;
  save("achievements", records);
  show(msg + " · Score " + points + " · Best " + best);
  if (points > 0) toast("★ " + name + " badge earned");
}
function tiles(n, fn, actions = {}, intro = "") {
  setup(intro + '<div class="tiles"></div>', { ...actions, Restart: render });
  const grid = $(".tiles");
  grid.style.setProperty("--n", n);
  return Array.from({ length: n * n }, (_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Cell " + (i + 1));
    b.onclick = () => fn(i);
    grid.append(b);
    return b;
  });
}
function chessBoard() {
  let selected = null,
    game;
  const codes = {
    wp: "♙",
    wn: "♘",
    wb: "♗",
    wr: "♖",
    wq: "♕",
    wk: "♔",
    bp: "♟",
    bn: "♞",
    bb: "♝",
    br: "♜",
    bq: "♛",
    bk: "♚",
  };
  const sq = (i) => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8));
  function paint() {
    const targets = selected
      ? game.moves({ square: selected, verbose: true }).map((x) => x.to)
      : [];
    cells.forEach((b, i) => {
      const s = sq(i),
        p = game.get(s);
      b.textContent = p ? codes[p.color + p.type] : "";
      b.setAttribute("aria-label", s + " " + b.textContent);
      b.className = ((i % 2) + Math.floor(i / 8)) % 2 ? "black" : "white";
      if (selected === s || targets.includes(s)) b.classList.add("picked");
    });
    const side = game.turn() === "w" ? "White" : "Black";
    show(
      game.in_checkmate()
        ? (side === "White" ? "Black" : "White") + " wins by checkmate"
        : game.in_draw()
          ? "Draw"
          : side + " to play" + (game.in_check() ? " · Check" : ""),
    );
  }
  const cells = tiles(
    8,
    (i) => {
      if (!game || game.game_over()) return;
      const s = sq(i);
      if (
        selected &&
        game.move({
          from: selected,
          to: s,
          promotion:
            val("promotion")[0].toLowerCase() === "k"
              ? "n"
              : val("promotion")[0].toLowerCase(),
        })
      )
        selected = null;
      else selected = game.get(s)?.color === game.turn() ? s : null;
      paint();
    },
    {
      Undo: () => {
        if (game) {
          game.undo();
          selected = null;
          paint();
        }
      },
    },
    choice("Promote to", "promotion", ["Queen", "Knight", "Rook", "Bishop"]),
  );
  $(".tiles").classList.add("chess");
  library("Chess", "chess")
    .then((Chess) => {
      if (!cells[0].isConnected) return;
      game = new Chess();
      paint();
    })
    .catch((e) => show(e.message));
}
function ludo() {
  const lanes = [
    [-1, -1],
    [-1, -1],
  ];
  let p = 0,
    die = 0,
    done = false;
  const position = (n, player) => (n + player * 12) % 24;
  function draw(msg = "") {
    const track = $("#track");
    track.replaceChildren();
    for (let i = 0; i < 24; i++) {
      const span = document.createElement("span");
      let marks = "";
      lanes.forEach((pair, j) =>
        pair.forEach((n, k) => {
          if (n >= 0 && n < 24 && position(n, j) === i)
            marks += (j ? "🟠" : "🟣") + (k + 1);
        }),
      );
      span.textContent = marks || (i % 12 === 0 ? "★ " : "") + (i + 1);
      track.append(span);
    }
    show(
      msg +
        "\nPurple · " +
        lanes[0].map(label).join(" / ") +
        "\nOrange · " +
        lanes[1].map(label).join(" / ") +
        "\n" +
        (p ? "Orange" : "Purple") +
        (done
          ? " wins!"
          : die
            ? " rolled " + die + " · Choose a token"
            : " to roll"),
    );
  }
  const label = (n) => (n < 0 ? "base" : n === 24 ? "home" : n + " steps");
  const legal = (n) => (n < 0 ? die === 6 : n + die <= 24);
  function move(k) {
    if (!die || done || !legal(lanes[p][k])) return;
    const n = (lanes[p][k] = lanes[p][k] < 0 ? 0 : lanes[p][k] + die);
    if (n % 12 !== 0)
      lanes[1 - p] = lanes[1 - p].map((x) =>
        x >= 0 && x < 24 && position(x, 1 - p) === position(n, p) ? -1 : x,
      );
    done = lanes[p].every((x) => x === 24);
    if (!done && die !== 6) p = 1 - p;
    die = 0;
    draw();
  }
  setup(
    '<p>Roll six to enter or roll again. Stars are safe. Land exactly on step 24.</p><div id="track"></div>',
    {
      Roll: () => {
        if (die || done) return;
        die = 1 + Math.floor(Math.random() * 6);
        if (!lanes[p].some(legal)) {
          const prev = die;
          die = 0;
          p = 1 - p;
          draw("Rolled " + prev + " · No move");
        } else draw();
      },
      "Token 1": () => move(0),
      "Token 2": () => move(1),
      Restart: render,
    },
  );
  draw();
}
function gameCanvas(html, actions) {
  setup('<canvas class="arena" width="640" height="400"></canvas>' + html, {
    ...actions,
    Restart: render,
  });
  return $(".arena").getContext("2d");
}
function disk(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
function slider(title, id, min, max, v) {
  return (
    "<label>" +
    title +
    '<input type="range" id="' +
    id +
    '" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    v +
    '"></label>'
  );
}
function carrom() {
  const pieces = Array.from({ length: 7 }, (_, i) => ({
    x: i ? 320 + 23 * Math.cos((i * Math.PI) / 3) : 320,
    y: i ? 200 + 23 * Math.sin((i * Math.PI) / 3) : 200,
    vx: 0,
    vy: 0,
    r: 10,
  }));
  const striker = { x: 320, y: 334, r: 13, vx: 0, vy: 0 };
  let p = 0,
    frame,
    moving = false,
    score = [0, 0],
    previous = 0;
  const g = gameCanvas(
    slider("Aim", "aim", -65, 65, 0) + slider("Force", "force", 3, 16, 10),
    {
      Strike: () => {
        if (moving || !pieces.length) return;
        moving = true;
        previous = score[p];
        const a = (Number(val("aim")) * Math.PI) / 180;
        striker.vx = Math.sin(a) * val("force");
        striker.vy = -Math.cos(a) * val("force");
        tick();
      },
    },
  );
  const pockets = [
    [156, 36],
    [484, 36],
    [156, 364],
    [484, 364],
  ];
  function draw() {
    g.fillStyle = "#292040";
    g.fillRect(0, 0, 640, 400);
    g.fillStyle = "#f6d69c";
    g.fillRect(140, 20, 360, 360);
    disk(g, 320, 200, 52, "#c66c40");
    disk(g, 320, 200, 48, "#fad99e");
    for (const [x, y] of pockets) disk(g, x, y, 17, "#241831");
    for (const b of pieces) disk(g, b.x, b.y, b.r, "#64381e");
    if (!moving) {
      const a = (Number(val("aim")) * Math.PI) / 180;
      for (let r = 20; r < 145; r += 10)
        disk(g, 320 + r * Math.sin(a), 334 - r * Math.cos(a), 2, "#7045f7");
    }
    disk(g, striker.x, striker.y, 13, "#7045f7");
    g.fillStyle = "white";
    g.font = "bold 20px Arial";
    g.fillText("P1 · " + score[0], 25, 65);
    g.fillText("P2 · " + score[1], 535, 65);
  }
  function tick() {
    for (let step = 0; step < 3; step++) {
      const all = [striker, ...pieces];
      for (const b of all) {
        b.x += b.vx / 3;
        b.y += b.vy / 3;
        b.vx *= 0.993;
        b.vy *= 0.993;
        if (pockets.some(([x, y]) => Math.hypot(b.x - x, b.y - y) < 18)) {
          if (b === striker) {
            b.x = 320;
            b.y = 334;
            b.vx = b.vy = 0;
          } else {
            pieces.splice(pieces.indexOf(b), 1);
            score[p]++;
            continue;
          }
        }
        if (b.x < 140 + b.r || b.x > 500 - b.r) b.vx *= -0.85;
        if (b.y < 20 + b.r || b.y > 380 - b.r) b.vy *= -0.85;
        b.x = Math.max(140 + b.r, Math.min(500 - b.r, b.x));
        b.y = Math.max(20 + b.r, Math.min(380 - b.r, b.y));
      }
      all.forEach((a, i) => {
        for (const b of all.slice(i + 1)) {
          const dx = b.x - a.x,
            dy = b.y - a.y,
            d = Math.hypot(dx, dy) || 0.01;
          if (d >= a.r + b.r) continue;
          const impulse = ((a.vx - b.vx) * dx + (a.vy - b.vy) * dy) / (d * d);
          if (impulse > 0) {
            a.vx -= impulse * dx;
            a.vy -= impulse * dy;
            b.vx += impulse * dx;
            b.vy += impulse * dy;
          }
        }
      });
    }
    if ([striker, ...pieces].some((b) => Math.hypot(b.vx, b.vy) > 0.12))
      frame = requestAnimationFrame(tick);
    else {
      moving = false;
      Object.assign(striker, { x: 320, y: 334, vx: 0, vy: 0 });
      if (previous === score[p]) p = 1 - p;
      show(
        pieces.length
          ? "Player " + (p + 1) + " to strike"
          : "Player " + (score[0] > score[1] ? 1 : 2) + " wins!",
      );
    }
    draw();
  }
  cleanup = () => cancelAnimationFrame(frame);
  $("#aim").oninput = draw;
  draw();
  show("Player 1 to strike");
}
function race() {
  let pos = 0,
    x = 0,
    side = 0,
    speed = 0,
    seconds = 60;
  const g = playSurface(
    "Use ← and → to steer. Stay on the road to complete 900 metres in 60 seconds.",
    { "Start / Pause": () => game.toggle() },
  );
  const bend = (z) => 2.6 * Math.sin(z / 36) + 1.7 * Math.sin(z / 17);
  function draw() {
    g.fillStyle = "#86d7ff";
    g.fillRect(0, 0, 640, 360);
    disk(g, 460, 58, 32, "#ffef9b");
    g.fillStyle = "#5dbc88";
    g.fillRect(0, 100, 640, 260);
    const project = (a, y, z) => [
      320 + ((a - x) * 390) / z,
      90 + ((2 - y) * 390) / z,
    ];
    for (let i = 86; i > 3; i--) {
      const z = i + 1 - (pos % 1),
        a = bend(pos + z),
        b = bend(pos + z - 1);
      function strip(l, r, color) {
        polygon(
          g,
          [
            project(a + l, 0, z),
            project(a + r, 0, z),
            project(b + r, 0, z - 1),
            project(b + l, 0, z - 1),
          ],
          color,
        );
      }
      strip(-2.7, 2.7, Math.floor((pos + z) / 3) % 2 ? "white" : "#e95268");
      strip(-2.4, 2.4, "#3b3859");
      if ((pos + z) % 5 < 2) strip(-0.05, 0.05, "#fafbff");
      if (Math.round(pos + z) % 7 === 0) {
        for (const sign of [-1, 1]) {
          const [u, v] = project(a + sign * 4, 0, z);
          disk(g, u, v - 350 / z, 340 / z, "#198269");
        }
      }
    }
    const car = (a, y, z) => [320 + (a * 390) / z, 90 + ((2 - y) * 390) / z];
    box3(g, car, -0.65, 0, 3.2, 1.3, 0.45, 1.7, 350);
    box3(g, car, -0.46, 0.45, 3.5, 0.92, 0.36, 1, 204);
    g.fillStyle = "#171637";
    g.font = "bold 20px sans-serif";
    g.fillText(
      Math.floor(pos) +
        " / 900 m    " +
        Math.ceil(seconds) +
        " s    " +
        Math.round(speed * 3.6) +
        " km/h",
      15,
      30,
    );
  }
  const control = (k, on) => {
    if (k === "arrowleft" || k === "arrowright")
      side = on ? (k === "arrowleft" ? -1 : 1) : 0;
  };
  pad("←", "arrowleft", control);
  pad("→", "arrowright", control);
  const game = engine(
    draw,
    (dt) => {
      x = Math.min(6, Math.max(-6, x + side * 6 * dt));
      seconds -= dt;
      speed = Math.min(
        24,
        Math.max(4, speed + (Math.abs(x - bend(pos + 4)) > 2 ? -28 : 7) * dt),
      );
      pos += speed * dt;
      if (pos >= 900) {
        game.finish("Finished");
        reward(Math.ceil(seconds * 100), "Finish line!");
      } else if (seconds <= 0)
        game.finish("Time up · " + Math.floor(pos) + " metres");
    },
    control,
  );
}
function sports(hoops) {
  let attempts = 0,
    points = 0,
    frame,
    flying = false;
  const pins = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j <= i; j++)
      pins.push({ x: (j - i / 2) * 0.45, z: 12 + i * 0.42, up: true });
  const g = gameCanvas(
    slider("Aim", "aim", -100, 100, 0) + slider("Power", "power", 40, 100, 65),
    { Launch: shoot },
  );
  const proj = (x, y, z) => [320 + (x * 480) / z, 182 + ((2 - y) * 480) / z];
  function draw(x = 0, y = hoops ? 1 : 0.23, z = 4.5) {
    g.fillStyle = "#1a1740";
    g.fillRect(0, 0, 640, 400);
    for (let i = 0; i < 12; i++) {
      const l = (i - 6) * 0.34;
      polygon(
        g,
        [
          proj(l, 0, 4),
          proj(l + 0.34, 0, 4),
          proj(l + 0.34, 0, 18),
          proj(l, 0, 18),
        ],
        i % 2 ? "#f6ba69" : "#efaa5c",
      );
    }
    if (hoops) {
      const [u, v] = proj(0, 3.05, 11);
      g.fillStyle = "#edf7ff";
      g.fillRect(u - 58, v - 58, 116, 62);
      g.strokeStyle = "#cb5035";
      g.lineWidth = 4;
      g.strokeRect(u - 22, v - 23, 44, 22);
      g.strokeStyle = "white";
      g.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.moveTo(u + i * 10, v);
        g.lineTo(u + i * 6, v + 24);
        g.stroke();
      }
      g.beginPath();
      g.ellipse(u, v, 22, 5, 0, 0, 7);
      g.strokeStyle = "#ff632b";
      g.lineWidth = 4;
      g.stroke();
    } else
      for (const pin of [...pins].reverse().filter((p) => p.up)) {
        const [u, v] = proj(pin.x, 0, pin.z);
        g.fillStyle = "#fff";
        g.fillRect(u - 4, v - 31, 8, 29);
        disk(g, u, v - 8, 7, "white");
        disk(g, u, v - 30, 5, "white");
        g.fillStyle = "#f45069";
        g.fillRect(u - 4, v - 24, 8, 4);
      }
    const [a, b] = proj(x, y, z);
    disk(g, a, b, (hoops ? 110 : 125) / z, hoops ? "#ff8034" : "#6539db");
    disk(g, a - 34 / z, b - 34 / z, 25 / z, "#fff9");
    g.fillStyle = "white";
    g.font = "bold 21px Arial";
    g.fillText(
      "Score " + points + "    " + attempts + " / " + (hoops ? 5 : 2),
      18,
      32,
    );
  }
  function shoot() {
    if (flying || attempts >= (hoops ? 5 : 2)) return;
    flying = true;
    attempts++;
    const start = performance.now(),
      aim = Number(val("aim")) / 100,
      power = Number(val("power")) / 100;
    const vz = hoops ? 5.7 : 7 + power * 8,
      vy = hoops ? 5.3 + power * 4.1 : 0;
    let lastZ = 4.5,
      hit = false;
    function tick(now) {
      const t = (now - start) / 1000,
        z = 4.5 + t * vz,
        x = aim * (z - 4.5) * 0.22,
        y = hoops ? 1 + t * vy - 4.905 * t * t : 0.23;
      if (hoops) {
        const crossing =
          (vy + Math.sqrt(Math.max(0, vy * vy - 2 * 9.81 * 2.05))) / 9.81;
        if (
          !hit &&
          t >= crossing &&
          Math.hypot(aim * vz * crossing * 0.22, 4.5 + vz * crossing - 11) <
            0.36
        ) {
          points++;
          hit = true;
        }
      } else
        for (const pin of pins)
          if (
            pin.up &&
            pin.z >= lastZ &&
            pin.z < z &&
            Math.abs(pin.x - x) < 0.44 + power * 0.38
          ) {
            pin.up = false;
            points++;
          }
      lastZ = z;
      draw(x, y, z);
      if (z < 16 && y > 0) frame = requestAnimationFrame(tick);
      else {
        flying = false;
        draw();
        if (attempts === (hoops ? 5 : 2) || points === 10) {
          attempts = hoops ? 5 : 2;
          reward(points, "Round complete");
        } else show("Adjust aim and power, then launch again.");
      }
    }
    frame = requestAnimationFrame(tick);
  }
  cleanup = () => cancelAnimationFrame(frame);
  draw();
  show("Aim 0 · Power 65");
  $("#work").oninput = () =>
    show("Aim " + val("aim") + " · Power " + val("power"));
}
function maze() {
  const n = 13,
    open = new Set([0]),
    stack = [0];
  let at = 0,
    moves = 0;
  while (stack.length) {
    const i = stack.at(-1),
      opts = [i - 2, i + 2, i - 2 * n, i + 2 * n].filter(
        (j) =>
          j >= 0 &&
          j < n * n &&
          Math.abs((i % n) - (j % n)) <= 2 &&
          !open.has(j),
      );
    if (!opts.length) {
      stack.pop();
      continue;
    }
    const j = opts[Math.floor(Math.random() * opts.length)];
    open.add((i + j) / 2);
    open.add(j);
    stack.push(j);
  }
  const cells = tiles(n, (i) => {
    if (
      at === n * n - 1 ||
      !open.has(i) ||
      Math.abs((i % n) - (at % n)) +
        Math.abs(Math.floor(i / n) - Math.floor(at / n)) !==
        1
    )
      return;
    cells[at].textContent = "";
    at = i;
    moves++;
    cells[at].textContent = "●";
    if (i === n * n - 1)
      reward(Math.max(1, 200 - moves), "Escaped in " + moves + " moves");
    else show(moves + " moves");
  });
  cells.forEach((b, i) => {
    if (!open.has(i)) b.className = "wall";
  });
  cells[0].textContent = "●";
  cells.at(-1).textContent = "★";
  function key(e) {
    const d = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[
      e.key
    ];
    if (d) {
      e.preventDefault();
      cells[at + d]?.click();
    }
  }
  window.addEventListener("keydown", key);
  cleanup = () => window.removeEventListener("keydown", key);
  show("Use arrow keys or tap an adjacent tile to reach the star.");
}
function wordGrid() {
  const words = [
    "PIXEL",
    "MANGO",
    "TRAIN",
    "RIVER",
    "CHAIR",
    "DREAM",
    "CLOUD",
    "TIGER",
  ]
    .sort(() => Math.random() - 0.5)
    .slice(0, 5);
  let start = null;
  const found = new Set(),
    cells = tiles(9, (i) => {
      if (start === null) {
        start = i;
        cells[i].classList.add("picked");
        return;
      }
      const j = start;
      start = null;
      cells[j].classList.remove("picked");
      const dx = (i % 9) - (j % 9),
        dy = Math.floor(i / 9) - Math.floor(j / 9);
      if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return;
      const selected = Array.from(
        { length: 1 + Math.max(Math.abs(dx), Math.abs(dy)) },
        (_, k) => cells[j + k * (Math.sign(dx) + 9 * Math.sign(dy))],
      );
      const s = selected.map((b) => b.textContent).join(""),
        target = words.find((w) => w === s || w === [...s].reverse().join(""));
      if (target) {
        found.add(target);
        selected.forEach((b) => b.classList.add("won"));
        if (found.size === 5) reward(5);
        else show(words.filter((w) => !found.has(w)).join(" · "));
      }
    });
  cells.forEach(
    (b) =>
      (b.textContent = String.fromCharCode(
        65 + Math.floor(Math.random() * 26),
      )),
  );
  words.forEach((word, i) => {
    const start = i * 18 + Math.floor(Math.random() * 5);
    [...word].forEach((c, k) => (cells[start + k].textContent = c));
  });
  show(words.join(" · "));
}
function mines() {
  const bombs = new Set(),
    open = new Set(),
    flags = new Set();
  let flag = false,
    done = false;
  const around = (i) =>
    Array.from({ length: 81 }, (_, j) => j).filter(
      (j) =>
        i !== j &&
        Math.abs((i % 9) - (j % 9)) <= 1 &&
        Math.abs(Math.floor(i / 9) - Math.floor(j / 9)) <= 1,
    );
  function reveal(i) {
    if (done || open.has(i) || flags.has(i)) return;
    if (bombs.has(i)) {
      done = true;
      bombs.forEach((j) => (cells[j].textContent = "✹"));
      show("Mine triggered. Restart to try again.");
      return;
    }
    open.add(i);
    const near = around(i),
      n = near.filter((j) => bombs.has(j)).length;
    cells[i].className = "opened";
    cells[i].textContent = n || "";
    if (open.size === 71) {
      done = true;
      reward(71, "Field cleared!");
      return;
    }
    if (!n) near.forEach(reveal);
  }
  const cells = tiles(
    9,
    (i) => {
      if (done || open.has(i)) return;
      if (flag) {
        flags.has(i) ? flags.delete(i) : flags.add(i);
        cells[i].textContent = flags.has(i) ? "⚑" : "";
        return;
      }
      while (bombs.size < 10) {
        const j = Math.floor(Math.random() * 81);
        if (i !== j && !around(i).includes(j)) bombs.add(j);
      }
      reveal(i);
    },
    {
      "Toggle flag": () => {
        flag = !flag;
        show(flag ? "Flag mode" : "Reveal mode");
      },
    },
  );
  show("Reveal mode · 10 hidden mines");
}
function arithmetic() {
  const today = new Date(),
    seed =
      today.getFullYear() * 10000 +
      (today.getMonth() + 1) * 100 +
      today.getDate();
  let n = 0,
    score = 0,
    answer;
  function ask() {
    const a = ((seed * 17 + n * 23) % 49) + 1,
      b = ((seed * 13 + n * 7) % 13) + 1;
    answer = n % 2 ? a * b : a + b;
    $("#question").textContent =
      n + 1 + "/10 · " + a + (n % 2 ? " × " : " + ") + b + " = ?";
  }
  function submit() {
    if (n === 10 || !val("answer")) return;
    if (Number(val("answer")) === answer) score++;
    $("#answer").value = "";
    if (++n === 10) {
      $("#question").textContent = "Daily challenge complete";
      reward(score);
    } else ask();
  }
  setup('<h2 id="question"></h2>' + numeric("Answer", "answer", ""), {
    Submit: submit,
    Restart: render,
  });
  $("#answer").onkeydown = (e) => {
    if (e.key === "Enter") submit();
  };
  ask();
}
function lights() {
  let moves = 0,
    done = false;
  const cells = tiles(5, (i) => {
    if (done) return;
    toggle(i);
    moves++;
    if (cells.every((b) => !b.textContent)) {
      done = true;
      reward(Math.max(1, 100 - moves), "Lights out!");
    } else show(moves + " moves");
  });
  function toggle(i) {
    cells.forEach((b, j) => {
      if (
        Math.abs((j % 5) - (i % 5)) +
          Math.abs(Math.floor(i / 5) - Math.floor(j / 5)) <=
        1
      ) {
        b.textContent = b.textContent ? "" : "✦";
        b.classList.toggle("picked");
      }
    });
  }
  for (const i of [1, 7, 13, 20, 23]) toggle(i);
}
function rescue() {
  const words = [
      "BALLOON",
      "LANTERN",
      "JOURNEY",
      "PENGUIN",
      "AVOCADO",
      "VOLCANO",
      "DOLPHIN",
    ],
    word = words[Math.floor(Math.random() * words.length)],
    used = new Set();
  let misses = 0;
  setup('<h2 id="hiddenWord"></h2><div id="letters"></div>', {
    Restart: render,
  });
  function paint() {
    const s = [...word].map((c) => (used.has(c) ? c : "_")).join(" ");
    $("#hiddenWord").textContent = s;
    if (!s.includes("_")) reward(6 - misses, "Correct!");
    else
      show(misses === 6 ? "The word was " + word : 6 - misses + " misses left");
    if (misses === 6 || !s.includes("_"))
      document
        .querySelectorAll("#letters button")
        .forEach((b) => (b.disabled = true));
  }
  for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    const b = document.createElement("button");
    b.textContent = c;
    b.onclick = () => {
      used.add(c);
      b.disabled = true;
      if (!word.includes(c)) misses++;
      paint();
    };
    $("#letters").append(b);
  }
  paint();
}
function recall() {
  let timer,
    n = 0,
    ready = false;
  const sequence = [];
  function round() {
    ready = false;
    n = 0;
    sequence.push(Math.floor(Math.random() * 4));
    show("Watch the sequence");
    let i = 0;
    function flash() {
      const b = cells[sequence[i++]];
      b.classList.add("lit");
      timer = setTimeout(() => {
        b.classList.remove("lit");
        if (i === sequence.length) {
          ready = true;
          show("Your turn · " + i + " taps");
        } else timer = setTimeout(flash, 200);
      }, 480);
    }
    timer = setTimeout(flash, 500);
  }
  const cells = tiles(
    2,
    (i) => {
      if (!ready) return;
      if (sequence[n++] !== i) {
        ready = false;
        reward(sequence.length - 1, "Sequence ended");
        return;
      }
      if (n === sequence.length) round();
    },
    {
      Start: () => {
        if (!sequence.length) round();
      },
    },
  );
  cells.forEach((b, i) => {
    b.style.background = ["#e45680", "#3785cd", "#12996a", "#db8935"][i];
    b.textContent = i + 1;
    b.style.color = "white";
  });
  cleanup = () => clearTimeout(timer);
}
function digits() {
  const code = [..."0123456789"]
    .sort(() => Math.random() - 0.5)
    .slice(0, 4)
    .join("");
  let n = 0,
    done = false;
  setup(field("Four digits", "guess") + "<ol></ol>", {
    Guess: () => {
      const guess = val("guess");
      if (done) return;
      if (!/^\d{4}$/.test(guess) || new Set(guess).size !== 4)
        return show("Use four distinct digits.");
      const exact = [...guess].filter((c, i) => code[i] === c).length,
        total = [...guess].filter((c) => code.includes(c)).length;
      const li = document.createElement("li");
      li.textContent =
        guess + " · " + exact + " exact, " + (total - exact) + " misplaced";
      $("#work ol").append(li);
      $("#guess").value = "";
      n++;
      done = exact === 4 || n === 8;
      if (exact === 4) reward(9 - n, "Solved!");
      else show(done ? "Answer · " + code : 8 - n + " guesses remaining");
    },
    Restart: render,
  });
}
