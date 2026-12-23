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
