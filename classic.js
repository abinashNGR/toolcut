export function register(add, games) {
  games.push(
    ["Tic-Tac-Toe", "Play a friend or the computer", "grid", "#ded3ff", tic],
    ["Reaction Test", "How fast can you react?", "bolt", "#ffdfae", reaction],
    ["Memory Match", "Find all eight pairs", "games", "#b9f3e2", memory],
    ["Number Puzzle", "Slide the tiles into order", "calc", "#cbe1ff", puzzle],
  );
  function board(size, click, reset) {
    setup('<div class="board"></div>', { Restart: reset });
    $(".board").style.gridTemplateColumns = "repeat(" + size + ",1fr)";
    return Array.from({ length: size * size }, (_, i) => {
      const el = document.createElement("button");
      el.className = "cell";
      el.setAttribute("aria-label", "Tile " + (i + 1));
      el.onclick = () => click(i);
      $(".board").append(el);
      return el;
    });
  }
  function tic() {
    let turn = "X",
      done = false;
    const cells = board(
      3,
      (i) => {
        if (done || cells[i].textContent) return;
        $("#rival").disabled = true;
        cells[i].textContent = turn;
        cells[i].setAttribute("aria-label","Tile "+(i+1)+" · "+turn);
        cells[i].classList.add("placed10");
        const lines = [
          [0, 1, 2],
          [3, 4, 5],
          [6, 7, 8],
          [0, 3, 6],
          [1, 4, 7],
          [2, 5, 8],
          [0, 4, 8],
          [2, 4, 6],
        ];
        done = lines.some((line) =>
          line.every((j) => cells[j].textContent === turn),
        );
        if (done) {
          for(const i of lines.find(line=>line.every(k=>cells[k].textContent===turn)))
            cells[i].classList.add("won10");
          return show(turn + " wins!");
        }
        turn = turn === "X" ? "O" : "X";
        show(cells.every((x) => x.textContent) ? "Draw" : turn + " to play");
        if (turn === "O" && val("rival") !== "Two players") {
          const free = cells
            .map((c, j) => (c.textContent ? -1 : j))
            .filter((j) => j >= 0);
          const complete = (mark) =>
            free.find((j) =>
              lines.some(
                (line) =>
                  line.includes(j) &&
                  line.every((k) => k === j || cells[k].textContent === mark),
              ),
            );
          if (val("rival")==="Expert" && free.length) {
            const board=cells.map(c=>c.textContent);
            function score(mark,depth,alpha,beta){
              for(const [a,b,c] of lines)
                if(board[a] && board[a]===board[b] && board[b]===board[c])
                  return board[a]==="O"?10-depth:depth-10;
              const maximize=mark==="O";
              let best=maximize?-20:20, played=false;
              for(const k of free){
                if(board[k]) continue;
                played=true;
                board[k]=mark;
                const n=score(maximize?"X":"O",depth+1,alpha,beta);
                board[k]="";
                best=maximize?Math.max(n,best):Math.min(n,best);
                if(maximize) alpha=Math.max(alpha,best);
                else beta=Math.min(beta,best);
                if(beta<=alpha) break;
              }
              return played?best:0;
            }
            let selected, top=-20;
            for(const k of [4,0,2,6,8,1,3,5,7]){
              if(board[k]) continue;
              board[k]="O";
              const n=score("X",1,-20,20);
              board[k]="";
              if(n>top){selected=k;top=n}
            }
            cells[selected].click();
            return;
          }
          cells[
            complete("O") ??
              complete("X") ??
              [4, 0, 8, 2, 6, 1, 3, 5, 7].find((j) => free.includes(j))
          ]?.click();
        }
      },
      render,
    );
    $(".board").before(
      document
        .createRange()
        .createContextualFragment(
          choice("Opponent", "rival", ["Two players", "Computer", "Expert"]),
        ),
    );
    show("X to play");
  }
  function reaction() {
    let timer, start;
    cleanup = () => playClock.cancel(timer);
    setup("", {
      Start: (e) => {
        const b = e.currentTarget;
        if (timer) {
          cleanup();
          timer = null;
          show("Too soon!");
          b.textContent = "Retry";
        } else if (start) {
          show(Math.round(playClock.now() - start) + " ms");
          start = null;
          b.style.background = "";
          b.textContent = "Retry";
        } else {
          show("Click when green");
          b.textContent = "Wait…";
          timer = playClock.delay(
            () => {
              timer = null;
              b.style.background = "#108349";
              b.textContent = "Click!";
              start = playClock.now();
            },
            1200 + Math.random() * 3000,
          );
        }
      },
    });
  }
  function memory() {
    const deck = Array.from("🍉🍊🥝🍇🍒🍓🍋🍍".repeat(2));
    for (let i = 15; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    let first = null,
      timer,
      pairs = 0,
      moves = 0;
    cleanup = () => playClock.cancel(timer);
    const cells = board(
      4,
      (i) => {
        if (timer || cells[i].textContent !== "?") return;
        cells[i].textContent = deck[i];
        if (first === null) {
          first = i;
          return;
        }
        const j = first;
        first = null;
        moves++;
        if (deck[i] === deck[j]) pairs++;
        else
          timer = playClock.delay(() => {
            cells[i].textContent = cells[j].textContent = "?";
            timer = null;
          }, 700);
        show(
          (pairs === 8 ? "You won!" : pairs + " pairs") +
            " · " +
            moves +
            " moves",
        );
      },
      render,
    );
    cells.forEach((c) => (c.textContent = "?"));
  }
  function puzzle() {
    const tiles = [1, 2, 3, 4, 5, 6, 7, 8, ""];
    let blank = 8,
      moves = 0;
    const near = (i) =>
      Math.abs((i % 3) - (blank % 3)) +
        Math.abs(Math.floor(i / 3) - Math.floor(blank / 3)) ===
      1;
    function swap(i) {
      tiles[blank] = tiles[i];
      tiles[i] = "";
      blank = i;
    }
    const solved = () => tiles.join("") === "12345678" && blank === 8;
    do {
      for (let n = 0; n < 100; n++) {
        const options = tiles.map((_, i) => i).filter(near);
        swap(options[Math.floor(Math.random() * options.length)]);
      }
    } while (solved());
    const cells = board(
      3,
      (i) => {
        if (!near(i) || solved()) return;
        swap(i);
        paint();
        show((solved() ? "Solved! " : "") + ++moves + " moves");
      },
      render,
    );
    function paint() {
      cells.forEach((c, i) => (c.textContent = tiles[i]));
    }
    paint();
  }
}
