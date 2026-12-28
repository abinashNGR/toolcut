export function register(add, games) {
  const data = [
    [
      "Fraction Trail",
      "½",
      "Choose the larger fraction.",
      (d, r) => {
        const b = 2 + r(4 + d * 3),
          a = 1 + r(b - 1),
          e = b + 1,
          c = 1 + r(e - 1);
        return [
          "Which is larger?",
          a * e > c * b ? a + "/" + b : c + "/" + e,
          [a + "/" + b, c + "/" + e],
        ];
      },
    ],
    [
      "Orbit Arithmetic",
      "∑",
      "Solve equations as the numbers grow.",
      (d, r) => {
        const x = 2 + r(8 * d),
          y = 1 + r(7 * d),
          answer = d === 1 ? x + y : d === 2 ? x * y : x * y + y;
        return [
          d === 1 ? x + " + " + y : x + " × " + y + (d === 3 ? " + " + y : ""),
          answer,
          [answer, answer + 1, answer - 1, answer + 3],
        ];
      },
    ],
    [
      "Sequence Steps",
      "…",
      "Find the next number in the pattern.",
      (d, r) => {
        const a = r(14),
          n = 2 + r(6),
          seq = Array.from({ length: 5 }, (_, i) =>
            d === 1 ? a + n * i : d === 2 ? a + n * i * i : (a + 1) * 2 ** i,
          ),
          v = seq.pop();
        return [seq.join("  ·  ") + "  ·  ?", v, [v, v + n, v - 1, v + 2 * n]];
      },
    ],
    [
      "Binary Beacon",
      "01",
      "Decode a binary number to decimal.",
      (d, r) => {
        const x = 2 + r(2 ** (2 + d * 2) - 2);
        return [x.toString(2) + "₂", x, [x, x - 1, x + 2, x + 1]];
      },
    ],
    [
      "Word Workshop",
      "Aa",
      "Complete the missing letters.",
      (d, r) => {
        const list = [
          ["planet", "bridge", "orange", "garden", "silver", "window"],
          ["library", "thunder", "journey", "machine", "battery", "picture"],
          [
            "calendar",
            "necessary",
            "rhythm",
            "separate",
            "language",
            "algorithm",
          ],
        ][d - 1];
        const word = list[r(list.length)],
          i = 1 + r(word.length - 3),
          answer = word.slice(i, i + 2);
        return [
          word.slice(0, i) + "__" + word.slice(i + 2),
          answer,
          [
            answer,
            ...["er", "ou", "ea", "ai", "on", "ri", "ch"]
              .filter((x) => x !== answer)
              .slice(r(3), r(1) + 3)
              .concat(["ez", "zi", "qx"])
              .slice(0, 3),
          ],
        ];
      },
    ],
  ];
  for (const [name, symbol, desc, next] of data)
    games.push([
      name,
      desc + " Finish 12 rounds across three levels. Progress saves locally.",
      "games",
      "#bae5e1",
      () => {
        const regular="quest-"+slug([name]);
        const day=new Date().toISOString().slice(0,10);
        const daily="daily10-"+slug([name]);
        let key=regular;
        let state = read(key, null);
        const fresh = () => ({
          round: 0,
          score: 0,
          seed: Math.floor(Math.random() * 1000000),
        });
        if (
          !state ||
          !Number.isInteger(state.round) ||
          state.round < 0 ||
          state.round > 12
        )
          state = fresh();
        setup(
          '<div class="questPanel"><small></small><h2></h2><div class="questChoices"></div><progress max="12" aria-label="Round progress"></progress></div>',
          {
            "Daily challenge": () => {
              key=key===regular ? daily : regular;
              const saved=read(key,null);
              if(key===daily){
                state=saved?.day===day?saved:{...fresh(),day,seed:Date.parse(day)/86400000};
                save(key,state);
              }else state=saved || fresh();
              show("");
              draw();
            },
            "New round set": () => {
              key=regular;
              state = fresh();
              save(key, state);
              show("");
              draw();
            },
          },
        );
        save(key,state);
        function draw() {
          $("#work .action").textContent=key===daily?"Return to practice":"Daily challenge";
          const { round, score, seed } = state,
            level = 1 + Math.floor(round / 4);
          const panel = $(".questPanel"),
            choices = $(".questChoices");
          choices.replaceChildren();
          panel.querySelector("progress").value = round;
          panel.querySelector("small").textContent =
            (key===daily?"Daily · "+day+" UTC · ":"")+"Score " +
            score +
            " · " +
            (round === 12
              ? "Complete"
              : "Level " + level + " · Round " + (round + 1) + " of 12");
          if (round === 12) {
            panel.querySelector("h2").textContent =
              score +
              "/12 · " +
              (score >= 10
                ? "Gold"
                : score >= 7
                  ? "Silver"
                  : "Keep practising");
            return;
          }
          let x = seed + round * 973;
          const rand = (n) => {
            x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
            return Math.floor((x * n) / 4294967296);
          };
          const [question, answer, options] = next(level, rand);
          panel.querySelector("h2").textContent = question;
          for (let i = options.length - 1; i > 0; i--) {
            const j = rand(i + 1);
            [options[i], options[j]] = [options[j], options[i]];
          }
          options.forEach((option) => {
            const b = document.createElement("button");
            b.textContent = option;
            b.onclick = () => {
              const ok = option === answer;
              state.score += Number(ok);
              state.round++;
              save(key, state);
              if (state.round === 12) {
                const best = read("achievements", {});
                best[name] = Math.max(best[name] || 0, state.score);
                save("achievements", best);
              }
              show(ok ? "Correct!" : "Answer · " + answer);
              if (read("sound", false) && window.AudioContext) {
                const ctx = new AudioContext(),
                  osc = ctx.createOscillator(),
                  gain = ctx.createGain();
                osc.frequency.value = ok ? 700 : 210;
                gain.gain.value = (0.03 * read("volume6", 70)) / 100;
                osc.connect(gain).connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 0.13);
                osc.onended = () => ctx.close();
              }
              draw();
            };
            choices.append(b);
          });
        }
        draw();
      },
      symbol,
    ]);
}
