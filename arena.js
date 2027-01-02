function playSurface(instructions, actions) {
  setup(
    "<p>" +
      instructions +
      '</p><canvas class="arena" width="640" height="360"></canvas><div class="controls"></div>',
    { ...actions, Restart: render },
  );
  return $(".arena").getContext("2d");
}
const keysGame18=read("gameKeys18","Arrows");
function directions18(key){
  return keysGame18==="IJKL"?({i:"arrowup",j:"arrowleft",k:"arrowdown",l:"arrowright"}[key]||key):key;
}
function engine(draw, step, control) {
  let raf,
    last = 0,
    playing = false,
    finished = false;
  const stop = () => {
    playing = false;
    playClock.cancel(raf);
  };
  const pause = () => {
    if (playing) {
      stop();
      show("Paused · Press start to resume");
    }
  };
  const conserve=read("battery17",false)||navigator.deviceMemory<=2 || navigator.hardwareConcurrency<=2;
  let painted=-Infinity;
  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.04);
    last = now;
    // Bound motion per collision step on slow frames, painting once.
    const steps=Math.max(1,Math.ceil(dt*60 - 0.001));
    for(let i=0;i<steps && playing;i++)step(dt/steps);
    if(!playing || !conserve || now-painted>=32){
      draw();
      painted=now;
    }
    if (playing) raf = playClock.frame(loop);
  }
  function key(e) {
    if (e.type==="keydown" && e.target.matches?.("input,select,textarea,[contenteditable=true]")) return;
    const k = directions18(e.key.toLowerCase());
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
  window.addEventListener("blur", releaseKeys);
  $("#work").addEventListener("pause15",releaseKeys);
  function releaseKeys() {
    for (const key of [
      "w",
      "s",
      "arrowleft",
      "arrowright",
      "arrowup",
      "arrowdown",
      " ",
    ])
      control(key, false);
  }
  cleanup = () => {
    stop();
    window.removeEventListener("keydown", key);
    window.removeEventListener("keyup", key);
    window.removeEventListener("blur", releaseKeys);
  };
  draw();
  return {
    toggle() {
      if (finished) return;
      if (playing) return pause();
      playing = true;
      last = playClock.now();
      show("Playing");
      raf = playClock.frame(loop);
    },
    active: () => playing,
    finish(msg) {
      stop();
      finished = true;
      show(msg);
      finish16();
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
  b.onlostpointercapture = () => {
    b.classList.remove("held15");
    fn(key, false);
  };
  b.addEventListener("gotpointercapture",()=>b.classList.add("held15"));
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

// Only game callbacks use this clock. Browser controls and navigation stay live.
let playClock;
class PlayClock {
  jobs = new Set();
  offset = 0;
  paused = null;
  now() {
    return (this.paused ?? performance.now()) - this.offset;
  }
  arm(job) {
    if (this.paused !== null) return;
    const fire = () => {
      if (this.jobs.delete(job)) job.fn(this.now());
    };
    job.id = job.frame
      ? requestAnimationFrame(fire)
      : setTimeout(fire, Math.max(0, job.at - this.now()));
  }
  delay(fn, ms = 0, frame = false) {
    const job = { fn, at: this.now() + ms, frame };
    this.jobs.add(job);
    this.arm(job);
    return job;
  }
  frame(fn) {
    return this.delay(fn, 0, true);
  }
  cancel(job) {
    if (this.jobs.delete(job)) this.stop(job);
  }
  stop(job) {
    if (job.frame) cancelAnimationFrame(job.id);
    else clearTimeout(job.id);
  }
  freeze(on) {
    if (on === (this.paused !== null)) return;
    if (on) {
      this.paused = performance.now();
      this.jobs.forEach((job) => this.stop(job));
    } else {
      this.offset += performance.now() - this.paused;
      this.paused = null;
      this.jobs.forEach((job) => this.arm(job));
    }
  }
}
function mountConsole(item) {
  const work = $("#work"),
    strip = document.createElement("div"),
    clock = playClock;
  strip.className = "deck5";
  strip.innerHTML =
    '<button id="hold5">Pause game</button><button id="reset5">Start over</button><small></small>';
  const volume = document.createElement("input");
  volume.type = "range";
  volume.value = read("volume6", 70);
  volume.setAttribute("aria-label", "Game volume");
  volume.oninput = () => save("volume6", +volume.value);
  strip.insertBefore(volume, strip.lastChild);
  const help=document.createElement("details"), summary=document.createElement("summary"), tips=document.createElement("p");
  help.className="help16";
  summary.textContent="How to play";
  tips.textContent=item[1]+" Use the pause button or Escape to pause and resume. Switching tabs pauses play. Use ⛶ to expand the game. Sound is optional.";
  const instructions={
    snake:"Swipe or use the arrows to steer. Collect fruit and avoid your tail.",
    "brick-breaker":"Drag the paddle or use the left and right arrows. Keep the ball in play.",
    chess:"Select a piece and then its destination. Use Undo to review your move.",
    "tic-tac-toe":"Place three marks in a row, column or diagonal.",
    "connect-four":"Choose a column. Connect four discs horizontally, vertically or diagonally.",
    sudoku:"Fill each row, column and 3×3 box with digits 1–9 without repeats."
  };
  if(instructions[slug(item)])tips.prepend(instructions[slug(item)]+" ");
  help.append(summary,tips);
  if(["games","arcade","play"].includes(item[6])){
    const controls=document.createElement("label");
    controls.innerHTML='Directional controls <select><option>Arrows</option><option>IJKL</option></select>';
    const map=controls.querySelector("select");map.value=keysGame18;
    map.onchange=()=>{save("gameKeys18",map.value);toast("Applied next visit in supported games")};
    const size=document.createElement("label");
    size.innerHTML='<input type="checkbox"> Larger touch controls';
    const input=size.querySelector("input");input.checked=read("largePad18",false);
    const apply=()=>work.classList.toggle("largePad18",input.checked);
    input.onchange=()=>{save("largePad18",input.checked);apply()};apply();
    help.append(controls,size);
  }
  if(["games","arcade","play"].includes(item[6])){
    const label=document.createElement("label"),box=document.createElement("input");
    box.type="checkbox";box.checked=read("battery17",false);
    box.onchange=()=>save("battery17",box.checked);
    label.append(box," Reduce frame rate in supported arcade games from the next round");
    help.append(label);
  }
  const stats=document.createElement("p"),key173="rounds173-"+slug(item);
  function gameStats(){
    const visits=read(key173,0),score=read("achievements",{})[item[0]];
    stats.textContent="Sessions played · "+visits+(typeof score==="number"?" · Best recorded score "+score:"")+
      (visits>=10?" · Regular player":visits>=3?" · Returning player":"");
  }
  if(read("historyEnabled",true)){
    help.append(stats);gameStats();
    help.ontoggle=gameStats;
  }
  work.before(strip,help);
  const hold = strip.firstChild;
  function freeze(on) {
    if(on && !work.inert)work.dispatchEvent(new Event("pause15"));
    clock.freeze(on);
    hold.setAttribute("aria-pressed",String(on));
    work.inert = on;
    work.classList.toggle("frozen5", on);
    hold.textContent = on ? "Resume game" : "Pause game";
  }
  hold.onclick = () => freeze(!work.inert);
  $("#reset5").onclick = () => {
    const paused=work.inert;
    freeze(true);
    const dialog=document.createElement("dialog");
    dialog.className="dialog13";
    dialog.setAttribute("aria-label","Restart game");
    dialog.innerHTML='<h2>Restart this game?</h2><p>Current progress will be lost.</p><button autofocus>Keep playing</button><button class="primary13">Restart round</button>';
    strip.append(dialog);
    dialog.querySelector("button").onclick=()=>dialog.close();
    dialog.lastChild.onclick=()=>dialog.close("restart");
    dialog.onclose=()=>{
      dialog.remove();
      if(!strip.isConnected)return;
      if(dialog.returnValue!=="restart"){if(!paused)freeze(false);return}
      if (slug(item) === "connect-four") save("round8", null);
      if (slug(item) === "sudoku") save("sudoku6", null);
      if (!private16 && item[6] === "quests") localStorage.removeItem("quest-" + slug(item));
      render();
    };
    dialog.showModal();
  };
  function key(e) {
    if(strip.querySelector("dialog[open]"))return;
    if (
      e.key === "Escape" &&
      !document.fullscreenElement &&
      !$("dialog[open]")
    ) {
      freeze(!work.inert);
      e.stopImmediatePropagation();
    } else if (work.inert && e.key !== "Tab") e.stopImmediatePropagation();
  }
  const hide = () => {
    if (document.hidden) freeze(true);
  };
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("keydown", key, true);
  let played = false;
  function record() {
    if (played || !read("historyEnabled", true)) return;
    played = true;
    save(key173,read(key173,0)+1);
    const today=Math.floor(Date.now()/86400000),id=slug(item);
    save("challenges18",[[today,id],...read("challenges18",[]).filter(([d,k])=>today-d<8&&(d!==today||id!==k))].slice(0,256));
    gameStats();
    const day = Math.floor(Date.now() / 86400000),
      [prev, n] = read("arcadeDays", [-1, 0]);
    const streak = day === prev ? n : day === prev + 1 ? n + 1 : 1;
    save("arcadeDays", [day, streak]);
    strip.lastChild.textContent = streak + " day streak";
  }
  work.addEventListener("pointerdown", record);
  work.addEventListener("keydown", record);
  const previous = cleanup;
  cleanup = () => {
    previous();
    clock.freeze(true);
    clock.jobs.clear();
    window.removeEventListener("keydown", key, true);
    document.removeEventListener("visibilitychange", hide);
  };
}

function finish16(){
  const output=$("output");
  if(!output || output.classList.contains("finished16"))return;
  output.classList.add("finished16");
  const again=document.createElement("button");
  again.className="action replay16";
  again.textContent="Play again";
  again.onclick=render;
  output.after(again);
}
