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
      "Race a friend or CPU to bring two tokens home.",
      "⚄",
      ludo,
    ],
    ["Circuit 3D", "Race against the clock on a winding circuit.", "🏁", race],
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
    let reviewing=false, ChessEngine;
    function recommend(moves){
      const weights={p:1,n:3,b:3.2,r:5,q:9};
      const value=m=>m.san.includes("#")?1000:
        (weights[m.captured]||0)+(m.promotion?weights[m.promotion]-1:0)+(m.san.includes("+")?.35:0);
      let best=-Infinity, pick;
      for(const move of moves){
        game.move(move);
        const replies=game.moves({verbose:true});
        game.undo();
        const center=/^[c-f][3-6]$/.test(move.to)?.08:0;
        const score=value(move)-Math.max(0,...replies.map(value))+center+
          (move.san.startsWith("O-O")?.25:0)-replies.length*.002;
        if(score>best){best=score;pick=move}
      }
      return pick;
    }
    function paint(position=game) {
      const replay=$("#review12");
      reviewing=position!==game;
      replay.max=game.history().length;
      if(!reviewing)replay.value=replay.max;
      const history = position.history({ verbose: true }),
        latest = history.at(-1);
      const moves = $("#moves5");
      moves.textContent =
        history
          .map((m, i) => (i % 2 ? "" : 1 + i / 2 + ". ") + m.san)
          .join(" ") || "Select a piece to see legal moves.";
      moves.scrollTop = moves.scrollHeight;
      const targets = selected
        ? position.moves({ square: selected, verbose: true }).map((x) => x.to)
        : [];
      cells.forEach((b, i) => {
        const s = sq(i),
          p = position.get(s);
        b.textContent = p ? codes[p.color + p.type] : "";
        b.setAttribute("aria-label", s + " " + b.textContent);
        b.className = ((i % 2) + Math.floor(i / 8)) % 2 ? "black" : "white";
        if (latest && (s === latest.from || s === latest.to))
          b.classList.add("moved5");
        if (selected === s || targets.includes(s)) b.classList.add("picked");
      });
      if(reviewing)return show("Review · Move "+history.length+" of "+replay.max+" · Return to live to play");
      const side = position.turn() === "w" ? "White" : "Black";
      show(
        position.in_checkmate()
          ? (side === "White" ? "Black" : "White") + " wins by checkmate"
          : position.in_draw()
            ? "Draw"
            : side + " to play" + (position.in_check() ? " · Check" : ""),
      );
    }
    const cells = tiles(
      8,
      (i) => {
        if (reviewing || !game || game.game_over() || expired) return;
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
            const moves=game.moves({verbose:true});
            game.move($("#opponent").selectedIndex===2?recommend(moves):moves[Math.floor(Math.random()*moves.length)]);
          }
          selected = null;
        } else selected = game.get(s)?.color === game.turn() ? s : null;
        paint();
      },
      {
        "Suggest move":()=>{
          if(!game || reviewing || expired || game.game_over())return;
          const move=recommend(game.moves({verbose:true}));
          selected=move.from;
          paint();
          show("Suggested · "+move.san+" ("+move.from+" → "+move.to+")");
        },
        Undo: () => {
          if(reviewing)return paint();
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
      '<p id="moves5"></p><label>Review moves (clock continues)<input type="range" id="review12" min="0" max="0" value="0"></label><button id="live12">Return to live</button><button id="pgn5">Save game (PGN)</button>',
    );
    $("#live12").onclick=()=>{if(game){paint();if(expired)show("Time expired")}};
    $("#review12").oninput=e=>{
      if(!game || expired)return;
      selected=null;
      const n=+e.target.value, moves=game.history();
      if(n===moves.length)return paint();
      const board=new ChessEngine();
      for(const move of moves.slice(0,n))board.move(move);
      paint(board);
    };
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
        ChessEngine=Chess;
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
    function cpu(){return p===1 && $("#ludo12").selectedIndex===1}
    function draw(msg = "") {
      const auto=cpu();
      const [roll,first,second]=$("#work").querySelectorAll(".action");
      roll.disabled=done || auto || !!die;
      [first,second].forEach((btn,i)=>btn.disabled=done || auto || !die || !legal(lanes[p][i]));
      if(auto && !done)playClock.delay(()=>{
        if(!die)return rollDie();
        const score=n=>{
          if(!legal(n))return -1;
          const next=n<0?0:n+die;
          if(next===24)return 100;
          if(next%12 && lanes[0].includes(position(next,1)))return 60;
          return n<0?30:next;
        };
        move(Number(score(lanes[1][1])>score(lanes[1][0])));
      },550);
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
    function rollDie(){
          $("#ludo12").disabled=true;
          if (die || done) return;
          die = 1 + Math.floor(Math.random() * 6);
          $("#dice6").textContent = String.fromCodePoint(0x267f + die);
          if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
            $("#dice6").animate([{transform:"rotate(-130deg) scale(.6)"},{transform:"rotate(10deg) scale(1.12)"},{transform:"none"}],{duration:310,easing:"ease-out"});
          if (!lanes[p].some(legal)) {
            const prev = die;
            die = 0;
            p = 1 - p;
            draw("Rolled " + prev + " · No move");
          } else draw();
        }
    setup(
      choice("Orange player","ludo12",["Local player","Computer"])+
      '<p>Roll six to enter or roll again. Stars are safe. Land exactly on step 24.</p><span id="dice6">⚄</span><div id="track"></div>',
      {
        Roll: rollDie,
        "Token 1": () => move(0),
        "Token 2": () => move(1),
        Restart: render,
      },
    );
    draw();
  }
  function disk(g, x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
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
    const atmosphere=g.createLinearGradient(0,0,0,110);
    atmosphere.addColorStop(0,"#3986da");
    atmosphere.addColorStop(1,"#ffe0be");
    function draw() {
      g.fillStyle = atmosphere;
      g.fillRect(0, 0, 640, 360);
      disk(g,460,58,47,"#fff4ab35");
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
      g.fillStyle="#12162e82";
      g.beginPath();
      g.ellipse(320,310,102,22,0,0,Math.PI*2);
      g.fill();
      box3(g, car, -0.65, 0, 3.2, 1.3, 0.45, 1.7, 350);
      box3(g, car, -0.46, 0.45, 3.5, 0.92, 0.36, 1, 204);
      for(const x of [251,353]){
        g.fillStyle="#ffc0a1";
        g.fillRect(x,291,36,8);
        g.fillStyle="#131326";
        g.fillRect(x,321,36,14);
      }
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
