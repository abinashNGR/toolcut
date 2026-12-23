function gameArt(game) {
  const extra=game[7]; if(extra)return '<div class="preview medallion" aria-hidden="true">'+extra+'</div>';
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
