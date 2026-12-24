export function register(add, games) {
  const playCatalog = [
    [
      "Chess",
      "Play a friend or computer · Select a piece and a destination.",
      "♞",
      chessBoard,
    ],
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
    playCatalog.forEach(([name, desc, symbol, fn], i) =>
      games.push([
        name,
        desc,
        "games",
        ["#ded6ff", "#bdeede", "#ffdda8", "#cfe3ff"][i % 4],
        fn,
        symbol,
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
      const history = game.history({ verbose: true }),
        latest = history.at(-1);
      const moves = $("#moves5");
      moves.textContent =
        history
          .map((m, i) => (i % 2 ? "" : 1 + i / 2 + ". ") + m.san)
          .join(" ") || "Select a piece to see legal moves.";
      moves.scrollTop = moves.scrollHeight;
      const targets = selected
        ? game.moves({ square: selected, verbose: true }).map((x) => x.to)
        : [];
      cells.forEach((b, i) => {
        const s = sq(i),
          p = game.get(s);
        b.textContent = p ? codes[p.color + p.type] : "";
        b.setAttribute("aria-label", s + " " + b.textContent);
        b.className = ((i % 2) + Math.floor(i / 8)) % 2 ? "black" : "white";
        if (latest && (s === latest.from || s === latest.to))
          b.classList.add("moved5");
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
        if (!game || game.game_over() || expired) return;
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
        ) {
          if (!started && minutes.value !== "Off") {
            started = true;
            minutes.disabled = true;
            left = [+minutes.value * 60, +minutes.value * 60];
            last = playClock.now();
            clockTick();
          }
          $("#opponent").disabled = true;
          if ($("#opponent").selectedIndex && !game.game_over()) {
            const moves = game.moves({ verbose: true });
            const values = { q: 9, r: 5, b: 3, n: 3, p: 1 };
            function risk(m) {
              if ($("#opponent").selectedIndex !== 2) return 0;
              game.move(m);
              const loss = Math.max(
                0,
                ...game
                  .moves({ verbose: true })
                  .map((r) =>
                    r.san.includes("#") ? 100 : values[r.captured] || 0,
                  ),
              );
              game.undo();
              return loss;
            }
            const score = (m) =>
              Math.random() -
              risk(m) +
              ($("#opponent").selectedIndex === 2
                ? m.san.includes("#")
                  ? 100
                  : (values[m.captured] || 0) +
                    (m.promotion ? 8 : 0) +
                    (m.san.includes("+") ? 0.5 : 0)
                : 0);
            game.move(
              moves.map((m) => [score(m), m]).sort((a, b) => b[0] - a[0])[0][1],
            );
          }
          selected = null;
        } else selected = game.get(s)?.color === game.turn() ? s : null;
        paint();
      },
      {
        Undo: () => {
          if (game) {
            game.undo();
            if ($("#opponent").selectedIndex && game.turn() === "b")
              game.undo();
            $("#opponent").disabled = game.history().length > 0;
            selected = null;
            paint();
          }
        },
      },
      choice("Opponent", "opponent", [
        "Two players",
        "Computer · Easy",
        "Computer · Tactical",
      ]) +
        choice("Promote to", "promotion", [
          "Queen",
          "Knight",
          "Rook",
          "Bishop",
        ]),
    );
    $(".tiles").classList.add("chess");
    $(".tiles").insertAdjacentHTML(
      "beforebegin",
      choice("Board", "board6", ["Classic", "Forest", "Ocean"]) +
        choice("Minutes per player", "minutes6", ["Off", "3", "5", "10"]) +
        '<strong id="clock6"></strong>',
    );
    const minutes = $("#minutes6");
    let started = false,
      expired = false,
      left,
      last;
    $("#board6").onchange = () => ($(".tiles").dataset.board = val("board6"));
    function clockTick() {
      if (!game || game.game_over() || expired) return;
      const now = playClock.now(),
        side = game.turn() === "w" ? 0 : 1;
      left[side] -= (now - last) / 1000;
      last = now;
      $("#clock6").textContent = left
        .map(
          (n, i) => (i ? "Black " : "White ") + Math.ceil(Math.max(0, n)) + "s",
        )
        .join(" · ");
      if (left[side] <= 0) {
        expired = true;
        show((side ? "White" : "Black") + " wins on time");
        return;
      }
      playClock.delay(clockTick, 100);
    }
    $(".tiles").insertAdjacentHTML(
      "afterend",
      '<p id="moves5"></p><button id="pgn5">Save game (PGN)</button>',
    );
    $("#pgn5").onclick = () => {
      if (game)
        downloadBlob(
          new Blob([game.pgn()], { type: "application/x-chess-pgn" }),
          "game.pgn",
        );
    };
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
        if (marks) span.classList.add("token6");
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
      '<p>Roll six to enter or roll again. Stars are safe. Land exactly on step 24.</p><span id="dice6">⚄</span><div id="track"></div>',
      {
        Roll: () => {
          if (die || done) return;
          die = 1 + Math.floor(Math.random() * 6);
          $("#dice6").textContent = String.fromCodePoint(0x267f + die);
          softReveal($("#dice6"), 0.35);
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
          lastShot = playClock.now() - 1000 / 60;
          tick(lastShot + 1000 / 60);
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
    let lastShot;
    function tick(now) {
      const dt = Math.min(3, Math.max(0, (now - lastShot) * 0.06));
      lastShot = now;
      const steps = Math.ceil(dt * 3);
      for (let step = 0; step < steps; step++) {
        let all = [striker, ...pieces];
        for (const b of all) {
          b.x += (b.vx * dt) / steps;
          b.y += (b.vy * dt) / steps;
          b.vx *= 0.993 ** ((3 * dt) / steps);
          b.vy *= 0.993 ** ((3 * dt) / steps);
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
        all = [striker, ...pieces];
        all.forEach((a, i) => {
          for (const b of all.slice(i + 1)) {
            const dx = b.x - a.x,
              dy = b.y - a.y,
              d = Math.hypot(dx, dy) || 0.01;
            if (d >= a.r + b.r) continue;
            const gap = (a.r + b.r - d) / (2 * d);
            a.x -= dx * gap;
            a.y -= dy * gap;
            b.x += dx * gap;
            b.y += dy * gap;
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
        frame = playClock.frame(tick);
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
    cleanup = () => playClock.cancel(frame);
    $("#aim").oninput = draw;
    g.canvas.onpointerdown = (e) => {
      if (moving) return;
      const r = g.canvas.getBoundingClientRect();
      const dx = ((e.clientX - r.left) * 640) / r.width - 320,
        dy = 334 - ((e.clientY - r.top) * 400) / r.height;
      $("#aim").value = (Math.atan2(dx, dy) * 180) / Math.PI;
      $("#force").value = Math.hypot(dx, dy) / 18;
      draw();
    };
    draw();
    show("Player 1 to strike");
  }
  function race() {
    let pos = 0,
      x = 0,
      side = 0,
      boost = 3,
      accelerate = false,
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
        strip(-2.4, 2.4, Math.floor((pos + z) / 4) % 2 ? "#383853" : "#40405e");
        strip(-2.25, -2.2, "white");
        strip(2.2, 2.25, "white");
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
          " km/h · Boost " +
          Math.max(0, boost).toFixed(1),
        15,
        30,
      );
    }
    const control = (k, on) => {
      if (k === "arrowup") accelerate = on;
      if (k === "arrowleft" || k === "arrowright")
        side = on ? (k === "arrowleft" ? -1 : 1) : 0;
    };
    pad("Boost", "arrowup", control);
    pad("←", "arrowleft", control);
    pad("→", "arrowright", control);
    const game = engine(
      draw,
      (dt) => {
        x = Math.min(6, Math.max(-6, x + side * 6 * dt));
        seconds -= dt;
        const turbo = accelerate && boost > 0;
        if (turbo) boost -= dt;
        speed = Math.min(
          turbo ? 32 : 24,
          Math.max(
            4,
            speed +
              (Math.abs(x - bend(pos + 4)) > 2 ? -28 : turbo ? 19 : 7) * dt,
          ),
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
          target = words.find(
            (w) => w === s || w === [...s].reverse().join(""),
          );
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
        show(
          misses === 6 ? "The word was " + word : 6 - misses + " misses left",
        );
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
        timer = playClock.delay(() => {
          b.classList.remove("lit");
          if (i === sequence.length) {
            ready = true;
            show("Your turn · " + i + " taps");
          } else timer = playClock.delay(flash, 200);
        }, 480);
      }
      timer = playClock.delay(flash, 500);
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
    cleanup = () => playClock.cancel(timer);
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

  registerPlay();
}
