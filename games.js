function registerGames() {
  games.push(
    [
      "Snake",
      "Eat fruit and avoid collisions",
      "games",
      "#bff4dc",
      () => arcade(true),
    ],
    ["Sudoku", "Complete a 9 × 9 puzzle", "grid", "#d8d1ff", sudoku],
    [
      "Typing Speed Test",
      "Measure speed and accuracy",
      "type",
      "#ffdfac",
      typing,
    ],
    ["Word Scramble", "Unscramble a hidden word", "text", "#cce8ff", scramble],
    [
      "Brick Breaker",
      "Bounce the ball to clear blocks",
      "bolt",
      "#f9c9dd",
      () => arcade(false),
    ],
    ["Connect Four", "Two players, four in a row", "grid", "#bddfff", connect],
  );
}
function typing() {
  const passage =
    "The first rays of sunlight crossed the quiet lake. A little boat drifted past the trees as birds began to sing.";
  let start;
  setup("<p>" + passage + "</p>" + area, { Retry: render });
  const box = $("textarea");
  box.onpaste = (e) => e.preventDefault();
  box.oninput = () => {
    if (!start) start = performance.now();
    let correct = 0;
    for (let i = 0; i < box.value.length; i++)
      if (box.value[i] === passage[i]) correct++;
    const finished = box.value.length >= passage.length;
    box.readOnly = finished;
    show(
      (finished ? "Finished · " : "") +
        Math.round(
          (correct * 12000) / Math.max(1000, performance.now() - start),
        ) +
        " WPM · " +
        Math.round((correct * 100) / Math.max(1, box.value.length)) +
        "% accuracy",
    );
  };
}
function scramble() {
  const words =
    "planet coffee puzzle garden orange signal laptop rocket forest bridge camera silver winter cloud window violin anchor thunder bicycle candle".split(
      " ",
    );
  const word = words[Math.floor(Math.random() * words.length)];
  let mixed = word;
  while (mixed === word)
    mixed = [...word].sort(() => Math.random() - 0.5).join("");
  function check() {
    show(val("guess").toLowerCase() === word ? "Correct!" : "Try again.");
  }
  setup(
    "<h2>" +
      mixed.toUpperCase().split("").join(" ") +
      "</h2>" +
      field("Your guess", "guess"),
    { Check: check, Reveal: () => show(word), Next: render },
  );
  $("#guess").onkeydown = (e) => {
    if (e.key === "Enter") check();
  };
}
function connect() {
  let moves = 0,
    done = false;
  const grid = Array(42).fill(0);
  setup('<div class="board connect"></div>', { Restart: render });
  show("Red to play");
  const cells = grid.map((_, i) => {
    const el = document.createElement("button");
    el.setAttribute("aria-label", "Drop into column " + ((i % 7) + 1));
    el.onclick = () => {
      let col = i % 7,
        row = 5;
      while (row >= 0 && grid[row * 7 + col]) row--;
      if (done || row < 0) return;
      const p = 1 + (moves++ % 2);
      grid[row * 7 + col] = p;
      cells[row * 7 + col].style.background = p === 1 ? "#ee3454" : "#ffc930";
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
      ]) {
        let n = 1;
        for (const dir of [-1, 1]) {
          let x = col + dx * dir,
            y = row + dy * dir;
          while (x >= 0 && x < 7 && grid[y * 7 + x] === p) {
            n++;
            x += dx * dir;
            y += dy * dir;
          }
        }
        if (n >= 4) {
          done = true;
          return show((p === 1 ? "Red" : "Yellow") + " wins!");
        }
      }
      show(moves === 42 ? "Draw" : p === 1 ? "Yellow to play" : "Red to play");
    };
    $(".board").append(el);
    return el;
  });
}
function sudoku() {
  const seed =
    "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
  const solution =
    "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
  const order = "123456789".split("").sort(() => Math.random() - 0.5);
  const map = (n) => order[Number(n) - 1] || "";
  setup('<div class="board large"></div>', {
    Check: () => {
      const mistakes = cells.filter(
        (c, i) => c.value && c.value !== map(solution[i]),
      ).length;
      show(
        mistakes
          ? mistakes + " incorrect entries"
          : cells.every((c) => c.value)
            ? "Solved!"
            : "All entries correct so far.",
      );
    },
    Hint: () => {
      const i = cells.findIndex((c, i) => c.value !== map(solution[i]));
      if (i >= 0) cells[i].value = map(solution[i]);
    },
    "New game": render,
  });
  const cells = [...seed].map((n, i) => {
    const c = document.createElement("input");
    c.inputMode = "numeric";
    c.maxLength = 1;
    c.value = map(n);
    c.disabled = !!c.value;
    c.setAttribute(
      "aria-label",
      "Row " + (1 + Math.floor(i / 9)) + " column " + (1 + (i % 9)),
    );
    c.oninput = () => {
      c.value = c.value.replace(/[^1-9]/g, "");
      show("");
    };
    $(".board").append(c);
    return c;
  });
}
function arcade(snake) {
  let running = false,
    done = false,
    frame,
    last = 0,
    score = 0;
  const keys = snake ? ["Left", "Up", "Down", "Right"] : ["Left", "Right"];
  setup(
    "<p>Use arrow keys or the buttons below. " +
      (snake ? "Tap to turn." : "Hold to move the paddle.") +
      '</p><canvas width="400" height="400"></canvas><div class="controls"></div>',
    { "Start / Pause": toggle, Restart: render },
  );
  const canvas = $("canvas"),
    ctx = canvas.getContext("2d");
  const dirs = { Left: [-1, 0], Right: [1, 0], Up: [0, -1], Down: [0, 1] };
  let body = [
      [10, 10],
      [9, 10],
      [8, 10],
    ],
    fruit = [15, 10],
    dir = dirs.Right,
    next = dir;
  let paddle = 155,
    x = 200,
    y = 340,
    vx = 2.4,
    vy = -3,
    move = 0;
  const bricks = Array.from({ length: 40 }, (_, i) => [
    12 + (i % 8) * 47.5,
    30 + Math.floor(i / 8) * 23,
    true,
  ]);
  function steer(key) {
    if (!keys.includes(key)) return;
    const v = dirs[key];
    if (!snake) move = v[0];
    else if (v[0] !== -dir[0] || v[1] !== -dir[1]) next = v;
  }
  function keydown(e) {
    const key = e.key.slice(5);
    if (keys.includes(key)) {
      e.preventDefault();
      steer(key);
    }
  }
  function release() {
    move = 0;
  }
  for (const key of keys) {
    const b = document.createElement("button");
    b.textContent = { Left: "←", Right: "→", Up: "↑", Down: "↓" }[key];
    b.setAttribute("aria-label", key);
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      steer(key);
    };
    b.onlostpointercapture = release;
    $(".controls").append(b);
  }
  window.addEventListener("keydown", keydown);
  window.addEventListener("keyup", release);
  function blur() {
    if (running) toggle();
    release();
  }
  window.addEventListener("blur", blur);
  cleanup = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("keydown", keydown);
    window.removeEventListener("keyup", release);
    window.removeEventListener("blur", blur);
  };
  function toggle() {
    if (done) return;
    running = !running;
    last = performance.now();
    cancelAnimationFrame(frame);
    if (running) frame = requestAnimationFrame(loop);
    else show("Paused · " + score);
  }
  function end(message) {
    done = true;
    running = false;
    show(message + " · Score " + score);
  }
  function tick() {
    if (snake) {
      dir = next;
      const a = body[0][0] + dir[0],
        b = body[0][1] + dir[1],
        eat = a === fruit[0] && b === fruit[1];
      if (
        a < 0 ||
        a >= 20 ||
        b < 0 ||
        b >= 20 ||
        body
          .slice(0, eat ? body.length : -1)
          .some(([u, v]) => a === u && b === v)
      )
        return end("Game over");
      body.unshift([a, b]);
      if (!eat) body.pop();
      else {
        score++;
        if (body.length === 400) return end("You won!");
        do {
          fruit = [
            Math.floor(Math.random() * 20),
            Math.floor(Math.random() * 20),
          ];
        } while (body.some(([u, v]) => u === fruit[0] && v === fruit[1]));
      }
    } else {
      paddle = Math.min(310, Math.max(0, paddle + move * 6));
      x += vx;
      y += vy;
      if (x <= 6 || x >= 394) {
        vx = -vx;
        x = Math.max(6, Math.min(394, x));
      }
      if (y <= 6) vy = Math.abs(vy);
      if (
        y >= 366 &&
        y <= 372 &&
        vy > 0 &&
        x >= paddle - 5 &&
        x <= paddle + 95
      ) {
        vy = -3;
        vx = (x - paddle - 45) / 15;
      }
      if (y > 406) return end("Game over");
      for (const brick of bricks) {
        const [a, b, alive] = brick;
        if (alive && x > a - 6 && x < a + 49 && y > b - 6 && y < b + 24) {
          if (x - vx <= a - 6 || x - vx >= a + 49) vx = -vx;
          else vy = -vy;
          brick[2] = false;
          if (++score === 40) return end("You won!");
          break;
        }
      }
    }
  }
  function rect(color, ...args) {
    ctx.fillStyle = color;
    ctx.fillRect(...args);
  }
  function draw() {
    rect("#1b1937", 0, 0, 400, 400);
    if (snake) {
      body.forEach(([a, b], i) =>
        rect(i ? "#42cead" : "#acf8be", a * 20 + 1, b * 20 + 1, 18, 18),
      );
      rect("#ff627e", fruit[0] * 20 + 2, fruit[1] * 20 + 2, 16, 16);
    } else {
      bricks.forEach(([a, b, alive], i) => {
        if (alive)
          rect(
            ["#f66c9c", "#ffae69", "#ffda65", "#56daca", "#9586ff"][
              Math.floor(i / 8)
            ],
            a,
            b,
            43,
            18,
          );
      });
      rect("#ae9aff", paddle, 372, 90, 10);
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!done && $("output").textContent !== "Score " + score)
      show("Score " + score);
  }
  function loop(now) {
    const ms = snake ? 135 : 1000 / 60;
    if (now - last > 300) last = now - ms;
    while (running && now - last >= ms) {
      tick();
      last += ms;
    }
    draw();
    if (running) frame = requestAnimationFrame(loop);
  }
  draw();
}

// Small, decorative previews use the same tile layouts as the games.
function gameArt(game) {
  const extra=playCatalog.find(x=>x[0]===game[0]); if(extra)return '<div class="preview medallion" aria-hidden="true">'+extra[2]+'</div>';
  const id = slug(game);
  let shapes = "";
  function tile(x, y, w, h, color, r = 5) {
    shapes +=
      '<rect x="' +
      x +
      '" y="' +
      y +
      '" width="' +
      w +
      '" height="' +
      h +
      '" rx="' +
      r +
      '" fill="' +
      color +
      '"/>';
  }
  function letter(x, y, text, size = 16, color = "white") {
    shapes +=
      '<text x="' +
      x +
      '" y="' +
      y +
      '" fill="' +
      color +
      '" font-size="' +
      size +
      '" text-anchor="middle" font-weight="bold">' +
      text +
      "</text>";
  }
  const purple = "#6947df",
    mint = "#19a684",
    orange = "#ff8843",
    dark = "#34285b";
  if (id === "skyway-3d") {
    tile(3, 1, 114, 58, dark, 10);
    shapes +=
      '<circle cx="60" cy="21" r="14" fill="#ffbf75"/><path d="M46 24H74L108 59H12Z" fill="#835cef"/><path d="M55 24L40 59M65 24L80 59" stroke="white"/>';
    tile(70, 27, 12, 10, "#ff6681", 2);
    tile(47, 41, 24, 13, mint, 3);
    tile(52, 38, 14, 7, "#95f8ff", 2);
  } else if (id === "tower-flip-3d") {
    for (let i = 0; i < 4; i++)
      shapes +=
        '<g transform="translate(' +
        (i === 3 ? 68 : 56) +
        " " +
        (44 - i * 10) +
        ')"><path d="M-30 0L0 -12L30 0L0 12Z" fill="' +
        ["#958aff", "#47cedf", "#45e1b4", "#ffbd76"][i] +
        '"/><path d="M-30 0L0 12L30 0V6L0 18L-30 6Z" fill="' +
        ["#7052d8", "#2294b8", "#11a677", "#e0824b"][i] +
        '"/></g>';
  } else if (id === "paddle-duel") {
    tile(4, 1, 112, 58, dark, 10);
    tile(15, 8, 6, 26, mint);
    tile(99, 23, 6, 26, orange);
    tile(72, 18, 9, 9, "white");
    for (let i = 0; i < 6; i++) tile(59, 4 + i * 9, 2, 5, "#9d94cd");
  } else if (id === "flash-faceoff") {
    tile(12, 6, 96, 48, dark, 12);
    tile(20, 13, 80, 34, mint, 10);
    letter(60, 37, "GO!", 20);
  } else if (id === "last-lantern") {
    for (let i = 0; i < 3; i++) {
      tile(24 + i * 26, 4, 3, 16, dark);
      tile(14 + i * 26, 15, 24, 32, i === 1 ? orange : purple, 12);
      tile(21 + i * 26, 47, 10, 5, dark);
    }
  } else if (id === "risky-roll") {
    for (let i = 0; i < 2; i++) {
      tile(14 + i * 47, 9, 41, 41, i ? purple : dark, 9);
      for (const n of [0, 2, 6, 8, ...(i ? [4] : [])])
        tile(
          21 + i * 47 + (n % 3) * 10,
          16 + Math.floor(n / 3) * 10,
          7,
          7,
          "white",
        );
    }
  } else if (id === "snake") {
    [
      [0, 2],
      [1, 2],
      [1, 1],
      [1, 0],
      [2, 0],
      [3, 0],
      [3, 1],
      [4, 1],
      [5, 1],
    ].forEach(([x, y]) => tile(8 + x * 13, 9 + y * 13, 14, 14, mint, 4));
    tile(78, 24, 4, 4, dark);
    tile(96, 21, 15, 15, "#fa5474", 9);
    tile(104, 16, 7, 6, mint);
  } else if (id === "brick-breaker") {
    for (let i = 0; i < 18; i++)
      if (i !== 14)
        tile(
          4 + (i % 6) * 19,
          2 + Math.floor(i / 6) * 11,
          17,
          9,
          [purple, "#ee5787", orange][Math.floor(i / 6)],
          2,
        );
    tile(42, 51, 35, 6, dark);
    tile(60, 37, 9, 9, purple);
  } else if (id === "connect-four") {
    tile(18, 0, 84, 60, purple);
    for (let i = 0; i < 28; i++)
      tile(
        21 + (i % 7) * 11.5,
        4 + Math.floor(i / 7) * 13.5,
        10,
        10,
        i < 12 ? "white" : i % 3 ? "#ffbf37" : "#ff5968",
      );
  } else if (
    ["typing-speed-test", "word-scramble", "memory-match"].includes(id)
  ) {
    const letters =
      id === "memory-match" ? "★?★" : id === "word-scramble" ? "AZB" : "WPM";
    [...letters].forEach((ch, i) => {
      const y = i === 1 ? 5 : 15;
      tile(8 + i * 36, y, 32, 34, [purple, mint, orange][i]);
      letter(24 + i * 36, y + 23, ch, 19);
    });
  } else if (id === "reaction-test") {
    shapes = '<path fill="#ff8d28" d="M68 0L34 33H56L48 60L86 22H65Z"/>';
  } else {
    const chars = {
      "tic-tac-toe": "XO OX   X",
      sudoku: "5 3 8 47 ",
      "number-puzzle": "31825476 ",
    }[id];
    [...chars].forEach((ch, i) => {
      const x = 31 + (i % 3) * 20,
        y = Math.floor(i / 3) * 20;
      tile(x, y, 18, 18, ch === " " ? "#ffffffaa" : i % 2 ? purple : dark, 4);
      letter(x + 9, y + 14, ch, 13);
    });
  }
  return (
    '<svg aria-hidden="true" class="preview" viewBox="0 0 120 60">' +
    shapes +
    "</svg>"
  );
}
