export function register(add, games) {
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
      [
        "Word Scramble",
        "Unscramble a hidden word",
        "text",
        "#cce8ff",
        scramble,
      ],
      [
        "Brick Breaker",
        "Bounce the ball to clear blocks",
        "bolt",
        "#f9c9dd",
        () => arcade(false),
      ],
      [
        "Connect Four",
        "Two players, four in a row",
        "grid",
        "#bddfff",
        connect,
      ],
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
      if (!start) start = playClock.now();
      let correct = 0;
      for (let i = 0; i < box.value.length; i++)
        if (box.value[i] === passage[i]) correct++;
      const finished = box.value.length >= passage.length;
      box.readOnly = finished;
      show(
        (finished ? "Finished · " : "") +
          Math.round(
            (correct * 12000) / Math.max(1000, playClock.now() - start),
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
    const grid = Array(42).fill(0), moves = [];
    const order = [3, 2, 4, 1, 5, 0, 6];
    let done = false;
    setup(choice("Players", "rival8", ["Two players", "Computer · casual", "Computer · tactical"]) +
      '<div class="board connect"></div>', {
      Restart: () => { save("round8", null); render(); },
    });
    const rival = $("#rival8");
    function landing(col) {
      let i = col + 35;
      while (i >= 0 && grid[i]) i -= 7;
      return i;
    }
    function line(i, player) {
      for (const [dx, dy] of [[1,0],[0,1],[1,1],[1,-1]]) {
        const cells = [i];
        for (const dir of [-1,1]) {
          let x = i % 7, at = i;
          while (true) {
            x += dx * dir;
            at += (dx + dy * 7) * dir;
            if (x < 0 || x > 6 || grid[at] !== player) break;
            cells.push(at);
          }
        }
        if (cells.length >= 4) return cells;
      }
    }
    function choose() {
      const legal = order.filter(col => landing(col) >= 0);
      if (rival.selectedIndex === 1) return legal[Math.floor(Math.random()*legal.length)];
      for (const player of [2,1]) {
        const win = legal.find(col => line(landing(col),player));
        if (win !== undefined) return win;
      }
      // Avoid supporting a winning reply when there is a safe alternative.
      return legal.find(col => {
        const i = landing(col);
        grid[i] = 2;
        const threat = i >= 7 && line(i-7,1);
        grid[i] = 0;
        return !threat;
      }) ?? legal[0];
    }
    function drop(col, replay = false) {
      const i = landing(col);
      if (done || i < 0) return;
      const player = 1 + moves.length % 2;
      rival.disabled = true;
      moves.push(col);
      grid[i] = player;
      const cell = cells[i];
      cell.style.background = player === 1 ? "#ee3454" : "#ffc930";
      cell.setAttribute("aria-label", (player === 1 ? "Red" : "Yellow") + " in column " + (col+1));
      if (!replay && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        cell.animate([{transform:"translateY(-65%)",opacity:0.3},{transform:"none",opacity:1}],{duration:180,easing:"ease-out"});
      const won = line(i,player);
      done = !!won || moves.length === 42;
      if (won) {
        for (const n of won) cells[n].style.boxShadow = "inset 0 0 0 4px #382080";
        show((player === 1 ? "Red" : "Yellow") + " wins!");
      } else show(done ? "Draw" : player === 1 ? "Yellow to play" : "Red to play");
      if (replay) return;
      if (!done && player === 1 && rival.selectedIndex) return drop(choose());
      save("round8", done ? null : {moves, mode:rival.selectedIndex});
    }
    const cells = grid.map((_,i) => {
      const el = document.createElement("button");
      el.setAttribute("aria-label", "Drop into column " + (i%7+1));
      el.onclick = () => drop(i%7);
      $(".board").append(el);
      return el;
    });
    show("Red to play");
    const saved = read("round8", null);
    if (Array.isArray(saved?.moves) && saved.moves.length < 42 &&
        [0,1,2].includes(saved.mode) && (!saved.mode || saved.moves.length%2 === 0) &&
        saved.moves.every(col => order.includes(col))) {
      rival.selectedIndex = saved.mode;
      saved.moves.forEach(col => drop(col,true));
    }
  }
  function sudoku() {
    const seed =
      "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
    const solution =
      "534678912672195348198342567859761423426853791713924856961537284287419635345286179";
    const saved = read("sudoku6", null);
    let misses=saved?.misses||0;
    const order =
      saved?.order || "123456789".split("").sort(() => Math.random() - 0.5);
    function reset() {
      save("sudoku6", null);
      render();
    }
    const map = (n) => order[Number(n) - 1] || "";
    setup(
      choice("Difficulty", "sudokuLevel", ["Hard", "Medium", "Easy"]) +
        '<label><input type="checkbox" id="pencil6"> Pencil notes</label><div class="board large"></div>',
      {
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
          const wrong=cells.findIndex((c,i)=>c.value && c.value!==map(solution[i]));
          let i=wrong, fewest=10;
          if(i<0)cells.forEach((c,j)=>{
            if(c.value)return;
            const peers=new Set(cells.filter((_,k)=>k%9===j%9 ||
              Math.floor(k/9)===Math.floor(j/9) ||
              (Math.floor(k/27)===Math.floor(j/27) && Math.floor(k%9/3)===Math.floor(j%9/3)))
              .map(cell=>cell.value).filter(Boolean));
            if(9-peers.size<fewest){fewest=9-peers.size;i=j}
          });
          if (i >= 0) {
            cells[i].value = map(solution[i]);
            cells[i].placeholder = "";
            cells[i].focus();
            show((wrong>=0?"Corrected entry":"Hint · "+fewest+" possible digits")+" · "+cells[i].getAttribute("aria-label"));
            persist();
          }
        },
        "New game": reset,
      },
    );
    const select = $("#sudokuLevel");
    select.selectedIndex = read("sudokuLevel", 0);
    select.onchange = () => {
      save("sudokuLevel", select.selectedIndex);
      reset();
    };
    const hints =
      saved?.hints ||
      Array.from(seed, (n, i) => (n === "0" ? i : -1))
        .filter((i) => i >= 0)
        .sort(() => Math.random() - 0.5)
        .slice(0, select.selectedIndex * 12);
    function persist() {
      save("sudoku6", {
        order,
        hints,
        misses, values: cells.map((c) => [c.value, c.placeholder]),
      });
    }
    const cells = [...seed].map((n, i) => {
      const c = document.createElement("input");
      c.inputMode = "numeric";
      c.maxLength = 1;
      c.value = map(hints.includes(i) ? solution[i] : n);
      c.disabled = !!c.value;
      if (!c.disabled && saved?.values[i])
        [c.value, c.placeholder] = saved.values[i];
      c.onkeydown = (e) => {
        if (e.key === "Backspace" && !c.value) {
          c.placeholder = "";
          persist();
        }
      };
      c.setAttribute(
        "aria-label",
        "Row " + (1 + Math.floor(i / 9)) + " column " + (1 + (i % 9)),
      );
      c.oninput = () => {
        c.value = c.value.replace(/[^1-9]/g, "");
        if ($("#pencil6").checked && c.value) {
          c.placeholder = c.placeholder.includes(c.value)
            ? c.placeholder.replace(c.value, "")
            : [...c.placeholder, c.value].sort().join("");
          c.value = "";
        } else c.placeholder = "";
        if(c.value && c.value!==map(solution[i]))misses++;
        persist();
        show("Mistakes this puzzle · "+misses);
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
      choice("Difficulty", "pace", ["Easy", "Medium", "Hard", "Adaptive"]) +
        (snake?choice("Arena","arena12",["Classic","Wrap edges","Twin gates"]):"")+
        "<p>Use arrow keys or the buttons below. " +
        (snake
          ? "Swipe on the board to turn."
          : "Drag the paddle or hold a button.") +
        '</p><canvas width="400" height="400"></canvas><div class="controls"></div>',
      { "Start / Pause": toggle, Restart: render },
    );
    $("#pace").selectedIndex = 1;
    const canvas = $("canvas"),
      ctx = canvas.getContext("2d");
    let level = 1,
      boost = 0,
      particles = [];
    const walls = new Set();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const light = read("battery17",false)||navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
    function burst(x, y) {
      if (!reduced.matches)
        for (let i = 0; i < (light ? 3 : 9); i++)
          particles.push([
            x,
            y,
            Math.cos(i * 7),
            Math.sin(i * 7),
            playClock.now(),
          ]);
    }
    const dirs = { Left: [-1, 0], Right: [1, 0], Up: [0, -1], Down: [0, 1] };
    let body = [
        [10, 10],
        [9, 10],
        [8, 10],
      ],
      fruit = [15, 10],
      dir = dirs.Right,
      turns = [];
    let paddle = 155,
      x = 200,
      y = 340,
      vx = 2.4,
      vy = -3,
      move = 0;
    let extra=null;
    const bricks = Array.from({ length: 40 }, (_, i) => [
      12 + (i % 8) * 47.5,
      30 + Math.floor(i / 8) * 23,
      true,
    ]);
    const name = snake ? "Snake" : "Brick Breaker";
    const best = document.createElement("small");
    best.textContent =
      "Personal best · " + (read("achievements", {})[name] || 0);
    const rank = value => value >= (snake ? 15 : 80) ? "Gold" :
      value >= (snake ? 8 : 40) ? "Silver" : value >= (snake ? 3 : 10) ? "Bronze" : "";
    const medal = rank(read("achievements", {})[name] || 0);
    if (medal) best.textContent += " · " + medal;
    best.className="best15";
    best.setAttribute("aria-live","polite");
    canvas.before(best);
    let startTouch,
      previous = [],
      oldX = x,
      oldY = y,
      oldPaddle = paddle;
    canvas.style.touchAction = "none";
    canvas.onpointercancel = () => { startTouch=null; };
    canvas.onpointerdown = (e) => {
      if(!e.isPrimary)return;
      canvas.setPointerCapture(e.pointerId);
      startTouch = [e.clientX, e.clientY];
      if (!snake) drag(e);
    };
    canvas.onpointermove = drag;
    function drag(e) {
      if (!startTouch || !canvas.hasPointerCapture(e.pointerId)) return;
      if (!snake) {
        const rect = canvas.getBoundingClientRect();
        paddle = oldPaddle = Math.max(
          0,
          Math.min(310, (400 * (e.clientX - rect.left)) / rect.width - 45),
        );
        if (!running) draw();
        return;
      }
      const dx = e.clientX - startTouch[0],
        dy = e.clientY - startTouch[1];
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
      steer(
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? "Right"
            : "Left"
          : dy > 0
            ? "Down"
            : "Up",
      );
      startTouch = [e.clientX, e.clientY];
    }
    function steer(key) {
      if (!keys.includes(key)) return;
      const v = dirs[key];
      if (!snake) move = v[0];
      else {
        const facing=turns.at(-1)||dir;
        if(turns.length<2 && v[0]*facing[0]+v[1]*facing[1]===0)turns.push(v);
      }
    }
    function keydown(e) {
      if(e.target.matches?.("select,input,textarea"))return;
      const mapped=directions18(e.key.toLowerCase()).slice(5);
      const key=mapped.charAt(0).toUpperCase()+mapped.slice(1);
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
      b.onlostpointercapture = b.onpointercancel = release;
      b.onclick = e=>{if(e.detail===0){steer(key);if(!snake){paddle=oldPaddle=Math.max(0,Math.min(310,paddle+move*18));release();draw()}}};
      $(".controls").append(b);
    }
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", release);
    function blur() {
      startTouch=null;
      turns.length=0;
      release();
    }
    window.addEventListener("blur", blur);
    $("#work").addEventListener("pause15",blur);
    cleanup = () => {
      playClock.cancel(frame);
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", blur);
    };
    function toggle() {
      if (done) return;
      if (
        snake &&
        !score &&
        body[0][0] === 10 &&
        $("#pace").selectedIndex === 2
      )
        for (const n of [84, 85, 86, 87, 312, 313, 314, 315]) walls.add(n);
      if(snake){
        $("#arena12").disabled=true;
        if($("#arena12").selectedIndex===2)
          for(const n of [104,105,106,113,114,115,284,285,286,293,294,295])walls.add(n);
      }
      running = !running;
      last = playClock.now();
      playClock.cancel(frame);
      if (running) frame = playClock.frame(loop);
      else show("Paused · " + score);
    }
    function end(message) {
      done = true;
      running = false;
      const scores = read("achievements", {});
      if (score > (scores[name] || 0)) {
        scores[name] = score;
        save("achievements", scores);
        best.textContent = "New best · " + score + (rank(score) ? " · "+rank(score) : "");
      }
      show(message + " · Score " + score);
      finish16();
    }
    function tick() {
      if (snake) {
        previous = body.slice();
        dir = turns.shift()||dir;
        const wrap=$("#arena12").selectedIndex===1,
          a = wrap?(body[0][0]+dir[0]+20)%20:body[0][0]+dir[0],
          b = wrap?(body[0][1]+dir[1]+20)%20:body[0][1]+dir[1],
          eat = a === fruit[0] && b === fruit[1];
        if (
          a < 0 ||
          a >= 20 ||
          walls.has(b * 20 + a) ||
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
          burst(a * 20 + 10, b * 20 + 10);
          if (score % 4 === 0) boost = 18;
          if (body.length === 400 - walls.size) return end("You won!");
          do {
            fruit = [
              Math.floor(Math.random() * 20),
              Math.floor(Math.random() * 20),
            ];
          } while (
            walls.has(fruit[1] * 20 + fruit[0]) ||
            body.some(([u, v]) => u === fruit[0] && v === fruit[1])
          );
        }
      } else {
        oldX = x;
        oldY = y;
        oldPaddle = paddle;
        paddle = Math.min(310, Math.max(0, paddle + move * 6));
        const stage=level;
        advanceBall(false);
        if(extra && !done && stage===level){
          const primary={x,y,vx,vy};
          ({x,y,vx,vy}=extra);
          advanceBall(true);
          if(stage===level){
            if(extra)extra={x,y,vx,vy};
            ({x,y,vx,vy}=primary);
          }
        }
      }
    }
    function advanceBall(secondary){
        x += vx;
        y += vy;
        // Preserve the fraction of motion after wall contact.
        if(x<6){x=12-x;vx=Math.abs(vx)}
        if(x>394){x=788-x;vx=-Math.abs(vx)}
        if(y<6){y=12-y;vy=Math.abs(vy)}
        if (
          y >= 366 &&
          y <= 372 &&
          vy > 0 &&
          x >= paddle - 5 &&
          x <= paddle + 95
        ) {
          const angle=Math.max(-1,Math.min(1,(x-paddle-45)/45))*Math.PI*.3;
          const speed=3.7+(level-1)*.38;
          y=366-Math.abs(y-366);
          vy=-speed*Math.cos(angle);
          vx=speed*Math.sin(angle);
        }
        if (y > 406) {
          if(secondary){extra=null;return}
          if(extra){
            ({x,y,vx,vy}=extra);
            extra=null;
            oldX=x;oldY=y;
            return;
          }
          if (!boost) return end("Game over");
          boost = 0;
          vy = -3;
          y = 360;
        }
        for (const brick of bricks) {
          const [a, b, alive] = brick;
          if (alive && x > a - 6 && x < a + 49 && y > b - 6 && y < b + 24) {
            if (x - vx <= a - 6 || x - vx >= a + 49) vx = -vx;
            else vy = -vy;
            brick[2] = false;
            burst(x, y);
            if (++score % 8 === 0) boost = 360;
            if(score%10===5 && !extra)extra={x,y,vx:vx===0?2:-vx,vy:-Math.abs(vy)};
            if (score % 40 === 0) {
              extra=null;
              if (level === 5) return end("You won!");
              level++;
              bricks.forEach((brick,i)=>{
                brick[2]=true;
                brick[1]=30+Math.floor(i/8)*23+(level%2?i%2*12:level*6);
              });
              x = 200;
              y = 340;
              vy = -3 - level * 0.35;
            }
            break;
          }
        }
    }
    function rect(color, ...args) {
      ctx.fillStyle = color;
      ctx.fillRect(...args);
    }
    const background = document.createElement("canvas");
    background.width = background.height = 400;
    const layer = background.getContext("2d");
    const wash = layer.createLinearGradient(0, 0, 380, 400);
    wash.addColorStop(0, "#25234b");
    wash.addColorStop(1, "#11142a");
    layer.fillStyle = wash;
    layer.fillRect(0,0,400,400);
    layer.fillStyle = "#ffffff20";
    for(let i=10;i<400;i+=20)
      for(let j=10;j<400;j+=20) layer.fillRect(i,j,2,2);
    function draw(alpha = 1) {
      const mix = (a, b) => snake && Math.abs(a-b)>1 ? b : a + (b - a) * alpha;
      ctx.drawImage(background, 0, 0);
      if (snake) {
        body.forEach(([a, b], i) =>
          rect(
            i ? "#42cead" : "#acf8be",
            mix(previous[i]?.[0] ?? a, a) * 20 + 1,
            mix(previous[i]?.[1] ?? b, b) * 20 + 1,
            18,
            18,
          ),
        );
        walls.forEach((i) =>
          rect("#827ca2", (i % 20) * 20, Math.floor(i / 20) * 20, 20, 20),
        );
        rect(
          score % 4 === 3 ? "#ffce4f" : "#ff627e",
          fruit[0] * 20 + 2,
          fruit[1] * 20 + 2,
          16,
          16,
        );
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
        if(extra){
          ctx.fillStyle="#55efd6";
          ctx.beginPath();
          ctx.arc(extra.x,extra.y,6,0,Math.PI*2);
          ctx.fill();
        }
        rect("#ae9aff", mix(oldPaddle, paddle), 372, 90, 10);
        ctx.fillStyle = "white";
        ctx.beginPath();
        ctx.arc(mix(oldX, x), mix(oldY, y), 6, 0, Math.PI * 2);
        ctx.fill();
      }
      const now = playClock.now();
      if (particles.length) particles = particles.filter(([x, y, u, v, t]) => {
        const age = (now - t) / 12;
        if (age > 24) return false;
        rect("#ffcf67", x + age * u, y + age * v, 3, 3);
        return true;
      });
      const status =
        "Score " +
        score +
        (snake ? "" : " · Level " + level) +
        (boost ? (snake ? " · Slow motion" : " · Shield") : "");
      if (!done && $("output").textContent !== status) show(status);
    }
    const pace=$("#pace");
    let lastDraw = -Infinity,adaptive=1.25;
    function loop(now) {
      const ms =
        (snake ? (boost ? 190 : 135) : 1000 / 60) *
        [1.35, 1, 0.75, adaptive][pace.selectedIndex];
      if (now - last > 300) last = now - ms;
      while (running && now - last >= ms) {
        if (boost) boost--;
        tick();
        adaptive=Math.max(0.78,1.25-score/(snake?30:95),adaptive-(snake ? .025:.004));
        last += ms;
      }
      if (!running || !light || now - lastDraw >= 32) {
        draw(running ? (now - last) / ms : 1);
        lastDraw = now;
      }
      if (running) frame = playClock.frame(loop);
    }
    draw();
  }

  registerGames();
}
