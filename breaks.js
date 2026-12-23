export function register(add, games) {
  function enter(name, symbol, desc, init) {
    games.push([
      name,
      desc,
      "games",
      "#cceae3",
      () => {
        let done = false,
          frame;
        setup(
          choice("Difficulty", "level", ["Easy", "Medium", "Hard"]) +
            '<div id="stage"></div>',
          { Restart: render },
        );
        const level = $("#level");
        level.selectedIndex = read("difficulty", 0);
        level.onchange = () => {
          save("difficulty", level.selectedIndex);
          render();
        };
        const root = $("#stage"),
          difficulty = level.selectedIndex;
        const finish = (score, label) => {
          if (done) return;
          done = true;
          const board = read("podium", []),
            date = Math.floor(Date.now() / 86400000);
          board.unshift([name, score, date, difficulty]);
          save("podium", board.slice(0, 200));
          const best = board
            .filter((r) => r[0] === name && r[3] === difficulty)
            .map((x) => x[1])
            .sort((a, b) => b - a)
            .slice(0, 5);
          const stats = read("achievements", {});
          if (score > 0) {
            stats[name] = Math.max(score, stats[name] || 0);
            save("achievements", stats);
          }
          show(
            label +
              " · Score " +
              score +
              " · Top scores " +
              best.join(" / ") +
              (score > 0 ? " · ★ Badge earned" : ""),
          );
        };
        cleanup = () => {
          done = true;
          cancelAnimationFrame(frame);
        };
        const loop = (fn) => {
          let last = performance.now();
          function tick(now) {
            if (done) return;
            fn(Math.min(0.04, (now - last) / 1000));
            last = now;
            if (!done) frame = requestAnimationFrame(tick);
          }
          frame = requestAnimationFrame(tick);
        };
        init(root, difficulty, finish, loop, () => done);
      },
      symbol,
    ]);
  }
  const day = Math.floor(Date.now() / 86400000);
  function grid(root, n) {
    root.className = "miniGrid";
    root.style.gridTemplateColumns = "repeat(" + n + ",1fr)";
    return Array.from({ length: n * n }, (_, i) => {
      const b = document.createElement("button");
      b.setAttribute("aria-label", "Square " + (i + 1));
      root.append(b);
      return b;
    });
  }
  enter(
    "Sudoku Quartet",
    "4×4",
    "Fill each row, column and 2×2 box with 1–4. Tap to cycle values.",
    (root, d, end) => {
      const cells = grid(root, 4),
        puzzle = "1234341221434321",
        blanks = [0, 3, 5, 6, 9, 10, 12, 15, 1, 8, 4, 14].slice(0, 8 + d * 2);
      let turns = 0;
      cells.forEach((b, i) => {
        b.style.background =
          (Math.floor(i / 8) + Math.floor((i % 4) / 2)) % 2
            ? "var(--hero)"
            : "var(--paper)";
        if (!blanks.includes(i)) {
          b.textContent = 1 + ((+puzzle[i] + day) % 4);
          b.disabled = true;
          return;
        }
        b.onclick = () => {
          b.textContent = (+b.textContent % 4) + 1;
          turns++;
          const groups = Array.from({ length: 12 }, () => new Set());
          cells.forEach((c, j) => {
            const x = j % 4,
              y = j >> 2;
            for (const g of [x, 4 + y, 8 + (x >> 1) + 2 * (y >> 1)])
              if (c.textContent) groups[g].add(c.textContent);
          });
          if (groups.every((g) => g.size === 4)) {
            cells.forEach((c) => (c.disabled = true));
            end(Math.max(1, 150 - turns), "Solved");
          } else show(turns + " moves");
        };
      });
    },
  );
  enter(
    "Daily Crossword",
    "Aa",
    "Solve a daily word square. Across and down share clues. Select a tile to type.",
    (root, d, end) => {
      const [words, clues] = [
        ["CAT ARE TEN", "Feline / You ___ / Five plus five"],
        [
          "BALL AREA LEAD LADY",
          "Round toy / Surface measure / Guide / Noblewoman",
        ],
        ["BAT APE TEN", "Flying mammal / Primate / Two hands of fingers"],
      ][day % 3];
      const n = words.split(" ")[0].length,
        solution = words.replaceAll(" ", "");
      const fields = grid(root, n).map((b, i) => {
        const el = document.createElement("input");
        el.maxLength = 1;
        el.autocomplete = "off";
        el.setAttribute(
          "aria-label",
          "Row " + (1 + ((i / n) | 0)) + " column " + ((i % n) + 1),
        );
        if (i < 2 - d) {
          el.value = solution[i];
          el.readOnly = true;
        }
        b.replaceWith(el);
        return el;
      });
      show(clues);
      fields.forEach((el, i) => {
        el.oninput = () => {
          el.value = el.value.toUpperCase().replace(/[^A-Z]/g, "");
          if (el.value) fields[i + 1]?.focus();
          if (fields.map((f) => f.value).join("") === solution) {
            fields.forEach((f) => (f.readOnly = true));
            end(100 * (d + 1), "Solved");
          } else show(clues);
        };
      });
    },
  );
  enter(
    "Parking Shuffle",
    "P",
    "Move the car to the flag. Tap adjacent squares to push crates off your route. Crates cannot be pulled.",
    (root, d, end, _, done) => {
      const cells = grid(root, 5);
      let pos = 0,
        moves = 0;
      const walls = [2, 6, 8, 11, 13, 21],
        boxes = [10, 17, 22].slice(0, d + 1);
      function paint() {
        cells.forEach(
          (b, i) =>
            (b.textContent =
              i === pos
                ? "🚙"
                : boxes.includes(i)
                  ? "📦"
                  : walls.includes(i)
                    ? "▪"
                    : i === 24
                      ? "🏁"
                      : "·"),
        );
      }
      const near = (x, y) =>
        y >= 0 &&
        y < 25 &&
        !walls.includes(y) &&
        Math.abs((x % 5) - (y % 5)) +
          Math.abs(((x / 5) | 0) - ((y / 5) | 0)) ===
          1;
      cells.forEach(
        (b, i) =>
          (b.onclick = () => {
            if (done() || !near(pos, i)) return;
            if (boxes.includes(i)) {
              const dest = 2 * i - pos;
              if (!near(i, dest) || boxes.includes(dest)) return;
              boxes[boxes.indexOf(i)] = dest;
            }
            pos = i;
            moves++;
            paint();
            if (i === 24) end(Math.max(1, 100 - moves), "Parked");
            else show(moves + " moves");
          }),
      );
      paint();
    },
  );
  function canvas(root) {
    root.innerHTML =
      '<canvas width="640" height="360" aria-label="Game area"></canvas>';
    const c = root.firstChild,
      g = c.getContext("2d");
    const pos = (e) => {
      const r = c.getBoundingClientRect();
      return [
        ((e.clientX - r.left) * 640) / r.width,
        ((e.clientY - r.top) * 360) / r.height,
      ];
    };
    function clear(color = "#152641") {
      g.fillStyle = color;
      g.fillRect(0, 0, 640, 360);
    }
    function dot(x, y, r, col) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
    function text(str, x = 24, y = 36) {
      g.font = "bold 21px system-ui";
      g.fillStyle = "#fff";
      g.fillText(str, x, y);
    }
    return { c, g, pos, clear, dot, text };
  }
  enter(
    "Pocket Golf",
    "⛳",
    "Tap in the direction of your shot. Further taps hit harder. Bank around the central barrier.",
    (root, d, end, loop, done) => {
      const { c, g, pos, clear, dot, text } = canvas(root);
      let x = 68,
        y = 276,
        u = 0,
        v = 0,
        shots = 0;
      c.onpointerdown = (e) => {
        if (done() || Math.hypot(u, v) > 8) return;
        const [a, b] = pos(e);
        u = (a - x) * 2.2;
        v = (b - y) * 2.2;
        shots++;
      };
      loop((dt) => {
        const top = 128 - d * 25;
        for (let k = 0; k < 5; k++) {
          const prev = x;
          x += (u * dt) / 5;
          y += (v * dt) / 5;
          if (x < 18 || x > 622) {
            x = Math.min(622, Math.max(18, x));
            u *= -0.8;
          }
          if (y < 18 || y > 342) {
            y = Math.min(342, Math.max(18, y));
            v *= -0.8;
          }
          if (x > 300 && x < 340 && y > top) {
            if (prev <= 300 || prev >= 340) {
              x = prev;
              u *= -0.8;
            } else {
              y = top;
              v *= -0.8;
            }
          }
          if (
            Math.hypot(x - 556, y - 92) < 20 - 4 * d &&
            Math.hypot(u, v) < 300
          )
            end(Math.max(1, 110 - 10 * shots), "In the cup!");
        }
        u *= Math.exp(-1.5 * dt);
        v *= Math.exp(-1.5 * dt);
        clear("#175b51");
        g.fillStyle = "#258469";
        g.fillRect(10, 10, 620, 340);
        g.fillStyle = "#edc88e";
        g.fillRect(309, top + 9, 22, 340 - top);
        dot(556, 92, 20 - d * 4, "#112d36");
        dot(x, y, 9, "white");
        text("Shots  " + shots);
      });
    },
  );
  enter(
    "Dusk Runner",
    "☄",
    "Tap to jump over the hurdles. Keep running for a high score.",
    (root, d, end, loop) => {
      const { c, g, clear, dot, text } = canvas(root);
      let y = 274,
        v = 0,
        x = 640,
        score = 0,
        started = false;
      c.onpointerdown = () => {
        started = true;
        if (y >= 274) v = -610;
      };
      loop((dt) => {
        if (started) {
          v += 1600 * dt;
          y = Math.min(274, y + v * dt);
          x -= Math.min(620, 255 + d * 70 + score * 8) * dt;
        }
        if (x < -26) {
          score++;
          x = 640;
        }
        clear("#302854");
        dot(510, 110, 56, "#ffbb83");
        for (let i = 0; i < 18; i++) {
          g.fillStyle = "#554a84";
          g.fillRect(i * 40, 190 + 45 * Math.sin(i * 23), 39, 130);
        }
        g.fillStyle = "#1c1938";
        g.fillRect(0, 290, 640, 70);
        dot(95, y, 16, "#69f3cc");
        g.fillStyle = "#fc806e";
        g.fillRect(x, 243, 26, 47);
        text(started ? "Distance  " + score : "Tap to start");
        if (x < 110 && x > 54 && y > 228) end(score, "Run complete");
      });
    },
  );
  enter(
    "Orchard Slice",
    "🍊",
    "Tap or swipe through fruit before it falls. Three misses end the round.",
    (root, d, end, loop) => {
      const { c, g, pos, clear, dot, text } = canvas(root);
      let score = 0,
        miss = 0,
        fruit = [],
        next = 0,
        start = false;
      const cut = (e) => {
        start = true;
        const [x, y] = pos(e);
        fruit = fruit.filter((f) => {
          if (Math.hypot(x - f.x, y - f.y) < 36) {
            score++;
            return false;
          }
          return true;
        });
      };
      c.onpointerdown = cut;
      c.onpointermove = (e) => {
        if (e.buttons) cut(e);
      };
      loop((dt) => {
        clear();
        text(start ? "Fruit " + score + " · Misses " + miss : "Tap to begin");
        if (!start) return;
        if ((next -= dt) <= 0) {
          next = Math.max(0.38, 1.15 - d * 0.22 - score * 0.012);
          fruit.push({
            x: 80 + Math.random() * 480,
            y: 390,
            v: -670,
            color: ["#ffb33f", "#ff6767", "#b6e669"][score % 3],
          });
        }
        fruit = fruit.filter((f) => {
          f.v += 840 * dt;
          f.y += f.v * dt;
          dot(f.x, f.y, 30, f.color);
          dot(f.x + 10, f.y - 30, 8, "#66db9d");
          if (f.y > 400) {
            miss++;
            return false;
          }
          return true;
        });
        if (miss >= 3) end(score, "Harvest finished");
      });
    },
  );
  enter(
    "Harbor Defense",
    "⚓",
    "Tap a pad to build or upgrade a turret for 10 coins. Defend against 20 boats. Three leaks end the game.",
    (root, d, end, loop) => {
      const { c, g, pos, clear, dot, text } = canvas(root);
      let coins = 20,
        kills = 0,
        lost = 0,
        next = 0,
        spawn = 0,
        boats = [];
      const pads = [100, 240, 380, 520].map((x, i) => ({
        x,
        y: i % 2 ? 265 : 95,
        power: 0,
        time: 0,
      }));
      c.onpointerdown = (e) => {
        const [x, y] = pos(e);
        const p = pads.find((p) => Math.hypot(x - p.x, y - p.y) < 38);
        if (p && coins >= 10) {
          coins -= 10;
          p.power++;
        }
      };
      loop((dt) => {
        clear("#186761");
        g.fillStyle = "#317bb2";
        g.fillRect(0, 138, 640, 84);
        if (pads.some((p) => p.power) && (next -= dt) <= 0 && spawn < 20) {
          next = 1.8 - d * 0.25;
          boats.push({ x: 0, hp: 3 + Math.floor(spawn++ / 3) + d });
        }
        for (const b of boats) b.x += dt * (55 + d * 10);
        for (const p of pads) {
          dot(p.x, p.y, 32, p.power ? "#43397c" : "#184c48");
          text(p.power || "+", p.x - 7, p.y + 7);
          const b = boats.find((b) => b.hp > 0 && Math.abs(p.x - b.x) < 115);
          if (p.power && b && (p.time -= dt) <= 0) {
            p.time = 0.55;
            b.hp -= p.power;
            g.strokeStyle = "#fff";
            g.beginPath();
            g.moveTo(p.x, p.y);
            g.lineTo(b.x, 180);
            g.stroke();
          }
        }
        boats = boats.filter((b) => {
          if (b.hp <= 0) {
            coins += 4;
            kills++;
            return false;
          }
          if (b.x > 636) {
            lost++;
            return false;
          }
          dot(b.x, 180, 19, "#ef615c");
          text(b.hp, b.x - 7, 187);
          return true;
        });
        text("Coins " + coins + "    Defeated " + kills + "    Leaks " + lost);
        if (lost >= 3 || kills + lost >= 20)
          end(kills * 10, lost >= 3 ? "Harbor lost" : "Harbor defended");
      });
    },
  );
}
