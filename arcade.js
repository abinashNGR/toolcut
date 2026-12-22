function registerArcade() {
  for (const [name, desc, tone, run] of [
    [
      "Skyway 3D",
      "Steer through neon gates and dodge crates.",
      "#d5d0ff",
      skyway,
    ],
    [
      "Tower Flip 3D",
      "Time each drop to stack floating blocks.",
      "#b8eedf",
      tower,
    ],
    [
      "Paddle Duel",
      "Two players · Defend your side. First to five wins.",
      "#c8e2ff",
      duel,
    ],
    [
      "Flash Faceoff",
      "Two players · Tap first on green. A false start costs a point.",
      "#ffe2a9",
      faceoff,
    ],
    [
      "Last Lantern",
      "Two players · Take 1–3 lanterns. Win by taking the last one.",
      "#eed4ff",
      lantern,
    ],
    [
      "Risky Roll",
      "Two players · Bank points to reach 50. A one loses your turn score.",
      "#ffdbce",
      risk,
    ],
  ])
    games.push([name, desc, "games", tone, run]);
}
function lantern() {
  let left = 21,
    p = 1;
  function paint() {
    $("#lights").textContent = "◆ ".repeat(left);
    show(
      left
        ? "Player " + p + " · " + left + " remaining"
        : "Player " + p + " wins!",
    );
    document.querySelectorAll("#work .action").forEach((b, i) => {
      if (i < 3) b.disabled = i >= left;
    });
  }
  function take(n) {
    if (n > left) return;
    left -= n;
    if (left) p = 3 - p;
    paint();
  }
  setup('<div id="lights"></div>', {
    "Take 1": () => take(1),
    "Take 2": () => take(2),
    "Take 3": () => take(3),
    Restart: render,
  });
  paint();
}
function risk() {
  let p = 0,
    total = [0, 0],
    pending = 0,
    over = false;
  function paint(msg) {
    $("#score").textContent = "P1  " + total[0] + "   •   " + total[1] + "  P2";
    show(
      msg +
        " · Player " +
        (p + 1) +
        (over ? " wins!" : " · Unbanked " + pending),
    );
  }
  setup('<div id="score"></div>', {
    Roll: () => {
      if (over) return;
      const n = 1 + Math.floor(Math.random() * 6);
      if (n === 1) {
        p = 1 - p;
        pending = 0;
      } else pending += n;
      paint("Rolled " + n);
    },
    Bank: () => {
      if (over || !pending) return;
      total[p] += pending;
      pending = 0;
      over = total[p] >= 50;
      if (!over) p = 1 - p;
      paint("Banked");
    },
    Restart: render,
  });
  paint("Roll to start");
}
function playSurface(instructions, actions) {
  setup(
    "<p>" +
      instructions +
      '</p><canvas class="arena" width="640" height="360"></canvas><div class="controls"></div>',
    { ...actions, Restart: render },
  );
  return $(".arena").getContext("2d");
}
function engine(draw, step, control) {
  let raf,
    last = 0,
    playing = false,
    finished = false;
  const stop = () => {
    playing = false;
    cancelAnimationFrame(raf);
  };
  const pause = () => {
    if (playing) {
      stop();
      show("Paused · Press start to resume");
    }
  };
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.04);
    last = now;
    step(dt);
    draw();
    if (playing) raf = requestAnimationFrame(loop);
  }
  function key(e) {
    if (e.target.tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    if (
      ![
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        "w",
        "s",
        " ",
      ].includes(k)
    )
      return;
    e.preventDefault();
    if (!e.repeat) control(k, e.type === "keydown");
  }
  window.addEventListener("keydown", key);
  window.addEventListener("keyup", key);
  window.addEventListener("blur", pause);
  cleanup = () => {
    stop();
    window.removeEventListener("keydown", key);
    window.removeEventListener("keyup", key);
    window.removeEventListener("blur", pause);
  };
  draw();
  return {
    toggle() {
      if (finished) return;
      if (playing) return pause();
      playing = true;
      last = performance.now();
      show("Playing");
      raf = requestAnimationFrame(loop);
    },
    active: () => playing,
    finish(msg) {
      stop();
      finished = true;
      show(msg);
    },
  };
}
function pad(label, key, fn) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onpointerdown = (e) => {
    b.setPointerCapture(e.pointerId);
    fn(key, true);
  };
  b.onlostpointercapture = () => fn(key, false);
  b.onclick = (e) => {
    if (e.detail === 0) {
      fn(key, true);
      fn(key, false);
    }
  };
  $(".controls").append(b);
}
function faceoff() {
  let scores = [0, 0],
    timer,
    ready = false,
    waiting = false;
  function arm() {
    if (waiting || Math.max(...scores) >= 3) return;
    waiting = true;
    ready = false;
    $("#signal").textContent = "Wait…";
    $("#signal").style.background = "#332955";
    timer = setTimeout(
      () => {
        ready = true;
        $("#signal").style.background = "#067751";
        $("#signal").textContent = "GO!";
      },
      1200 + Math.random() * 2600,
    );
  }
  function hit(k, on) {
    if (!on || !waiting) return;
    clearTimeout(timer);
    waiting = false;
    let p = k === "a" ? 0 : 1;
    if (!ready) p = 1 - p;
    scores[p]++;
    $("#signal").textContent = scores.join("  :  ");
    $("#signal").style.background = "#332955";
    show(
      (ready ? "Quickest! " : "False start. ") +
        "Player " +
        (p + 1) +
        (scores[p] >= 3 ? " wins!" : " scores. Start another round."),
    );
  }
  setup(
    '<p>First to 3. Use A and L or tap your side.</p><div id="signal">Ready?</div><div class="controls"></div>',
    { "Start round": arm, Restart: render },
  );
  pad("P1 · A", "a", hit);
  pad("P2 · L", "l", hit);
  function key(e) {
    if (!e.repeat && ["a", "l"].includes(e.key.toLowerCase()))
      hit(e.key.toLowerCase(), true);
  }
  window.addEventListener("keydown", key);
  cleanup = () => {
    clearTimeout(timer);
    window.removeEventListener("keydown", key);
  };
}
function duel() {
  const g = playSurface(
    "P1 uses W / S. P2 uses ↑ / ↓. On touchscreens, hold your side’s arrows.",
    { "Start / Pause": () => game.toggle() },
  );
  let y = [140, 140],
    points = [0, 0],
    x = 320,
    b = 180,
    v = 265,
    vy = 122;
  const held = new Set();
  function control(k, on) {
    if (on) held.add(k);
    else held.delete(k);
  }
  for (const [label, key] of [
    ["P1 ↑", "w"],
    ["P1 ↓", "s"],
    ["P2 ↑", "arrowup"],
    ["P2 ↓", "arrowdown"],
  ])
    pad(label, key, control);
  function step(dt) {
    for (const i of [0, 1])
      y[i] = Math.min(
        280,
        Math.max(
          0,
          y[i] +
            dt *
              325 *
              (held.has(i ? "arrowdown" : "s") - held.has(i ? "arrowup" : "w")),
        ),
      );
    const prev = x;
    x += v * dt;
    b += vy * dt;
    if (b <= 8 || b >= 352) {
      vy = -vy;
      b = Math.max(8, Math.min(352, b));
    }
    const i = v > 0 ? 1 : 0;
    if (
      (i ? prev < 600 && x >= 600 : prev > 40 && x <= 40) &&
      b >= y[i] - 8 &&
      b <= y[i] + 88
    ) {
      v = -Math.sign(v) * Math.min(500, Math.abs(v) * 1.06);
      vy = 5 * (b - y[i] - 40);
    }
    if (x < 0 || x > 640) {
      const scorer = x < 0 ? 1 : 0;
      if (++points[scorer] === 5)
        game.finish("Player " + (scorer + 1) + " wins!");
      x = 320;
      b = 180;
      v = scorer ? 265 : -265;
      vy = 122;
    }
  }
  function draw() {
    g.fillStyle = "#17152d";
    g.fillRect(0, 0, 640, 360);
    g.fillStyle = "#534979";
    for (let i = 0; i < 360; i += 20) g.fillRect(319, i, 2, 10);
    g.fillStyle = "#58f4cb";
    g.fillRect(20, y[0], 12, 80);
    g.fillStyle = "#ffa96a";
    g.fillRect(608, y[1], 12, 80);
    g.fillStyle = "white";
    g.beginPath();
    g.arc(x, b, 8, 0, 2 * Math.PI);
    g.fill();
    g.textAlign = "center";
    g.font = "bold 32px sans-serif";
    g.fillText(points.join("     "), 320, 44);
  }
  const game = engine(draw, step, control);
}
function polygon(g, pts, color) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fillStyle = color;
  g.fill();
}
// Project three visible faces of a cuboid using the scene camera.
function box3(g, project, x, y, z, w, h, d, hue) {
  const a = project(x, y, z),
    b = project(x + w, y, z),
    c = project(x + w, y + h, z),
    e = project(x, y + h, z);
  const side = x + w / 2 < 0 ? x + w : x;
  polygon(
    g,
    [
      project(side, y, z),
      project(side, y + h, z),
      project(side, y + h, z + d),
      project(side, y, z + d),
    ],
    "hsl(" + hue + " 65% 43%)",
  );
  polygon(
    g,
    [e, c, project(x + w, y + h, z + d), project(x, y + h, z + d)],
    "hsl(" + hue + " 90% 77%)",
  );
  polygon(g, [a, b, c, e], "hsl(" + hue + " 78% 60%)");
}
function skyway() {
  const g = playSurface(
    "Use ← and → to change lanes. Pass the coral blocks to score.",
    { "Start / Pause": () => game.toggle() },
  );
  const project = (x, y, z) => [
    320 + (x * 400) / z,
    104 + ((2.7 - y) * 400) / z,
  ];
  let lane = 0,
    score = 0,
    blocks = [
      { lane: -1, z: 11 },
      { lane: 1, z: 20 },
      { lane: 0, z: 29 },
    ],
    distance = 0;
  function control(k, on) {
    if (on && game.active())
      lane = Math.max(
        -1,
        Math.min(1, lane + (k === "arrowright") - (k === "arrowleft")),
      );
  }
  pad("←", "arrowleft", control);
  pad("→", "arrowright", control);
  function step(dt) {
    const advance = dt * Math.min(19, 5 + score * 0.38);
    distance += advance;
    for (const obj of blocks) {
      obj.z -= advance;
      if (obj.z < 5.9 && obj.z + 1.1 > 4.6 && obj.lane === lane)
        return game.finish("Collision · " + score + " passed");
      if (obj.z < 3.5) {
        obj.z += 27;
        obj.lane = Math.floor(Math.random() * 3) - 1;
        score++;
      }
    }
  }
  function draw() {
    const sky = g.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, "#181039");
    sky.addColorStop(0.39, "#865ce7");
    sky.addColorStop(1, "#140f2b");
    g.fillStyle = sky;
    g.fillRect(0, 0, 640, 360);
    g.fillStyle = "#ffbf78";
    g.beginPath();
    g.arc(320, 92, 51, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 32; i++) {
      const h = 15 + 45 * Math.sin(i * 7) ** 2;
      g.fillStyle = "#322756";
      g.fillRect(i * 20, 142 - h, 19, h + 8);
    }
    polygon(
      g,
      [
        project(-3, 0, 3),
        project(3, 0, 3),
        project(3, 0, 32),
        project(-3, 0, 32),
      ],
      "#272145",
    );
    for (const x of [-3, -1, 1, 3])
      polygon(
        g,
        [
          project(x, 0, 3),
          project(x + 0.045, 0, 3),
          project(x + 0.045, 0, 32),
          project(x, 0, 32),
        ],
        "#bd9aff",
      );
    for (let z = 32 - (distance % 2); z > 3; z -= 2)
      polygon(
        g,
        [
          project(-3, 0, z),
          project(3, 0, z),
          project(3, 0, z + 0.04),
          project(-3, 0, z + 0.04),
        ],
        "#685697",
      );
    const player = { lane, z: 4.6 };
    for (const o of [...blocks, player].sort((a, b) => b.z - a.z)) {
      if (o === player) {
        box3(g, project, 2 * lane - 0.62, 0, 4.6, 1.24, 0.42, 1.3, 166);
        box3(g, project, 2 * lane - 0.43, 0.42, 4.9, 0.86, 0.33, 0.7, 188);
      } else box3(g, project, o.lane * 2 - 0.72, 0, o.z, 1.44, 1.22, 1.1, 352);
    }
    g.fillStyle = "white";
    g.font = "bold 22px sans-serif";
    g.fillText("Gates  " + score, 22, 34);
  }
  const game = engine(draw, step, control);
}
function tower() {
  const g = playSurface(
    "Press Space or Drop to place the next layer. Overhangs fall away. Alternate between two axes.",
    { "Start / Pause": () => game.toggle(), Drop: () => drop() },
  );
  const stack = [{ x: -2, z: -2, w: 4, d: 4 }];
  let time = 0;
  function moving() {
    const layer = { ...stack.at(-1) },
      axis = stack.length % 2 ? "x" : "z";
    layer[axis] += Math.sin(time) * 4.6;
    return layer;
  }
  function drop() {
    if (!game.active()) return;
    const a = stack.at(-1),
      b = moving();
    const x = Math.max(a.x, b.x),
      z = Math.max(a.z, b.z),
      w = Math.min(a.x + a.w, b.x + b.w) - x,
      d = Math.min(a.z + a.d, b.z + b.d) - z;
    if (Math.min(w, d) <= 0)
      return game.finish("Tower missed · " + (stack.length - 1) + " layers");
    stack.push({ x, z, w, d });
    time = Math.PI / 2;
  }
  function draw() {
    const sky = g.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, "#151337");
    sky.addColorStop(1, "#554aaa");
    g.fillStyle = sky;
    g.fillRect(0, 0, 640, 360);
    const project = (x, y, z) => [
      320 + (x + z) * 29,
      200 + (x - z) * 13 - y * 34,
    ];
    const all = [...stack, moving()];
    for (let i = Math.max(0, all.length - 11); i < all.length; i++) {
      const { x, z, w, d } = all[i],
        y = (i - stack.length) * 0.48;
      // Camera sees the front and the left face.
      const a = project(x, y, z),
        b = project(x + w, y, z),
        c = project(x + w, y + 0.48, z),
        e = project(x, y + 0.48, z),
        f = project(x, y + 0.48, z + d),
        hue = (i * 18 + 168) % 360;
      polygon(g, [a, e, f, project(x, y, z + d)], "hsl(" + hue + " 65% 40%)");
      polygon(g, [a, b, c, e], "hsl(" + hue + " 70% 55%)");
      polygon(
        g,
        [e, c, project(x + w, y + 0.48, z + d), f],
        "hsl(" + hue + " 90% 75%)",
      );
    }
    g.fillStyle = "white";
    g.font = "bold 22px sans-serif";
    g.fillText("Layers  " + (stack.length - 1), 20, 36);
  }
  const game = engine(
    draw,
    (dt) => (time += dt * Math.min(3, 0.95 + stack.length * 0.07)),
    (k, on) => {
      if (k === " " && on) drop();
    },
  );
}
