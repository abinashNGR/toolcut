export function register(add) {
  const fmt = (x) => {
    checkInput(Number.isFinite(x), "Check the input range.");
    return +x.toFixed(4);
  };
  function calc(cat, name, desc, labels, defaults, fn) {
    add(cat, name, desc, () =>
      setup(
        labels
          .split("|")
          .map((x, i) => numeric(x, "v" + i, defaults[i]))
          .join(""),
        {
          Calculate: guarded(() => {
            const args = defaults.map((_, i) => {
              const n = $("#v" + i).valueAsNumber;
              checkInput(
                Number.isFinite(n) && n >= 0,
                "Use non-negative numbers.",
              );
              return n;
            });
            return fn(...args);
          }),
        },
      ),
    );
  }
  const build = (...args) => calc("Construction", ...args),
    student = (...args) => calc("Study", ...args),
    money = (...args) => calc("Planning", ...args);
  const whole = (n) => {
    checkInput(Number.isSafeInteger(n) && n > 0, "Use positive whole counts.");
    return n;
  };
  build(
    "Tapered Plot Area",
    "Estimate area between parallel boundaries using perpendicular depth.",
    "Front ft|Back ft|Depth ft",
    [28.75, 31.0833, 39],
    (a, b, h) =>
      fmt(((a + b) * h) / 2) +
      " sq ft · " +
      fmt(((a + b) * h * 0.09290304) / 2) +
      " m²",
  );
  build(
    "Paint Quantity",
    "Estimate wall paint after subtracting openings.",
    "Perimeter m|Height m|Openings m²|Coats|Coverage m² per litre",
    [40, 3, 8, 2, 10],
    (p, h, a, n, c) => {
      checkInput(p * h >= a && c > 0);
      return fmt(((p * h - a) * whole(n)) / c) + " litres";
    },
  );
  build(
    "Brick Count",
    "Estimate bricks using nominal face dimensions including joints.",
    "Wall area m²|Brick length cm|Brick height cm|Waste %",
    [20, 20, 10, 5],
    (a, l, h, w) =>
      (() => {
        const n = ((a * 10000) / (l * h)) * (1 + w / 100);
        checkInput(Number.isFinite(n) && n <= Number.MAX_SAFE_INTEGER);
        return Math.ceil(n - Number.EPSILON * n) + " bricks";
      })(),
  );
  build(
    "Concrete Volume",
    "Calculate a rectangular pour plus an allowance.",
    "Length m|Width m|Thickness mm|Extra %",
    [5, 4, 120, 5],
    (l, w, h, e) => fmt(((l * w * h) / 1000) * (1 + e / 100)) + " m³",
  );
  build(
    "Stair Layout",
    "Explore equal risers for planning only. Check local building requirements.",
    "Floor height mm|Target rise mm|Tread depth mm",
    [3000, 175, 270],
    (h, r, t) => {
      const n = Math.ceil(h / r);
      whole(n);
      return (
        n +
        " risers of " +
        fmt(h / n) +
        " mm\nStraight run · " +
        fmt((n - 1) * t) +
        " mm"
      );
    },
  );
  build(
    "Tank Capacity",
    "Find volume and fill time for a rectangular tank.",
    "Length m|Width m|Water height m|Flow litres per minute",
    [2, 2, 1.5, 20],
    (l, w, h, q) =>
      fmt(l * w * h * 1000) +
      " litres · " +
      fmt((l * w * h * 1000) / q) +
      " minutes",
  );
  build(
    "Scale Drawing",
    "Convert a real dimension to a printed drawing size.",
    "Real length m|Scale denominator",
    [12, 100],
    (l, d) => fmt((l * 1000) / d) + " mm on paper",
  );
  add(
    "Construction",
    "Floor Plan Sketch",
    "Draw rooms on a rectangular plot in feet. Drag a room to move it. North is up.",
    () => {
      setup(
        numeric("Plot width", "pw", 30) +
          numeric("Plot depth", "ph", 39) +
          field("Room", "room", "Living") +
          numeric("Width", "rw", 12) +
          numeric("Depth", "rh", 14) +
          '<div class="v4"><canvas aria-label="Room plan" width="600" height="600"></canvas></div>',
        {
          "Add room": guarded(() => {
            const w = integer("rw", 1, W),
              h = integer("rh", 1, H);
            rooms.push({ x: 0, y: 0, w, h, name: val("room") });
            paint();
            return summary();
          }),
          "Remove last": () => {
            rooms.pop();
            paint();
            show(summary());
          },
          "Save PNG": () => c.toBlob((b) => downloadBlob(b, "plan.png")),
        },
      );
      const rooms = [],
        c = $("canvas"),
        g = c.getContext("2d");
      let W, H, k, grab;
      function summary() {
        const overlaps = rooms.some((a, i) =>
          rooms
            .slice(i + 1)
            .some(
              (b) =>
                a.x < b.x + b.w &&
                a.x + a.w > b.x &&
                a.y < b.y + b.h &&
                a.y + a.h > b.y,
            ),
        );
        return overlaps
          ? "Rooms overlap. Drag to reposition."
          : rooms.length +
              " rooms · " +
              (W * H - rooms.reduce((n, r) => n + r.w * r.h, 0)) +
              " sq ft remaining";
      }
      function paint() {
        g.fillStyle = "#fbfcff";
        g.fillRect(0, 0, 600, 600);
        g.fillStyle = "#172042";
        g.font = "18px sans-serif";
        g.fillText("↑ N    " + W + " × " + H + " ft", 22, 25);
        g.save();
        g.translate(20, 40);
        g.strokeStyle = "#d8dcec";
        for (let i = 0; i < W; i++)
          for (let j = 0; j < H; j++) g.strokeRect(i * k, j * k, k, k);
        g.strokeStyle = "#453690";
        g.strokeRect(0, 0, W * k, H * k);
        for (const r of rooms) {
          g.save();
          g.beginPath();
          g.rect(r.x * k, r.y * k, r.w * k, r.h * k);
          g.fillStyle = "#b9b1ffad";
          g.fill();
          g.stroke();
          g.clip();
          g.fillStyle = "#16183b";
          g.fillText(r.name, r.x * k + 4, r.y * k + 21);
          g.fillText(r.w + " × " + r.h, r.x * k + 4, r.y * k + 44);
          g.restore();
        }
        g.restore();
      }
      function plot() {
        const w = +val("pw"),
          h = +val("ph");
        if (
          ![w, h].every((x) => Number.isInteger(x) && x > 0 && x <= 150) ||
          rooms.some((r) => r.x + r.w > w || r.y + r.h > h)
        ) {
          show("Choose 1–150 feet and keep rooms inside.");
          $("#pw").value = W;
          $("#ph").value = H;
          return;
        }
        W = w;
        H = h;
        k = Math.min(555 / W, 535 / H);
        paint();
        show(summary());
      }
      $("#pw").onchange = $("#ph").onchange = plot;
      plot();
      const xy = (e) => [
        ((e.offsetX * 600) / c.clientWidth - 20) / k,
        ((e.offsetY * 600) / c.clientHeight - 40) / k,
      ];
      c.onpointerdown = (e) => {
        const [x, y] = xy(e),
          r = [...rooms]
            .reverse()
            .find(
              (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h,
            );
        if (r) {
          grab = { r, x: x - r.x, y: y - r.y };
          c.setPointerCapture(e.pointerId);
        }
      };
      c.onpointermove = (e) => {
        if (!grab) return;
        const [x, y] = xy(e),
          r = grab.r;
        r.x = Math.min(W - r.w, Math.max(0, Math.round(x - grab.x)));
        r.y = Math.min(H - r.h, Math.max(0, Math.round(y - grab.y)));
        paint();
        show(summary());
      };
      c.onlostpointercapture = () => (grab = null);
    },
  );
  student(
    "Weighted Grade",
    "Calculate a weighted score for three assessments.",
    "Score A|Weight A|Score B|Weight B|Score C|Weight C",
    [84, 30, 90, 20, 75, 50],
    (a, b, c, d, e, f) => fmt((a * b + c * d + e * f) / (b + d + f)),
  );
  student(
    "Revision Planner",
    "Distribute chapters across available revision days.",
    "Chapters|Days|Practice days",
    [22, 14, 3],
    (n, d, p) => {
      whole(n);
      whole(d);
      checkInput(Number.isInteger(p) && p < d && d <= 365);
      return Array.from(
        { length: d },
        (_, i) =>
          "Day " +
          (i + 1) +
          " · " +
          (i >= d - p
            ? "Practice"
            : Math.floor((n * (i + 1)) / (d - p)) -
              Math.floor((n * i) / (d - p)) +
              " chapters"),
      ).join("\n");
    },
  );
  student(
    "Exam Time Split",
    "Reserve review time and budget minutes per question.",
    "Duration min|Review min|Questions",
    [180, 15, 50],
    (t, r, n) => {
      checkInput(t >= r);
      return fmt(((t - r) * 60) / whole(n)) + " seconds per question";
    },
  );
  student(
    "Percentile Rank",
    "Use the midpoint method for tied scores.",
    "Scores below|Equal scores including yours|Total students",
    [74, 3, 100],
    (a, b, c) => {
      checkInput(a + b <= whole(c) && Number.isInteger(a));
      return fmt((100 * (a + whole(b) / 2)) / c) + " percentile";
    },
  );
  student(
    "Study Streak Target",
    "Work out weekly hours needed before an exam.",
    "Goal hours|Completed hours|Weeks left",
    [120, 30, 6],
    (a, b, c) => fmt(Math.max(0, a - b) / whole(c)) + " hours per week",
  );
  student(
    "Vector Components",
    "Resolve magnitude and angle measured from the positive x-axis.",
    "Magnitude|Degrees",
    [10, 30],
    (m, d) =>
      "x = " +
      fmt(m * Math.cos((d * Math.PI) / 180)) +
      "\ny = " +
      fmt(m * Math.sin((d * Math.PI) / 180)),
  );
  money(
    "Debt Payoff",
    "Estimate months for a fixed monthly payment. No fees or new spending.",
    "Balance|Annual interest %|Monthly payment",
    [100000, 10, 9000],
    (p, r, a) => {
      r /= 1200;
      checkInput(a > p * r, "Payment must exceed monthly interest.");
      return (
        Math.ceil(r ? -Math.log1p((-p * r) / a) / Math.log1p(r) : p / a) +
        " months"
      );
    },
  );
  money(
    "Budget Envelopes",
    "Split take-home pay between needs, wants and savings.",
    "Take-home|Needs %|Wants %",
    [60000, 50, 30],
    (p, a, b) => {
      checkInput(a + b <= 100);
      return (
        "Needs " +
        fmt((p * a) / 100) +
        "\nWants " +
        fmt((p * b) / 100) +
        "\nSavings " +
        fmt((p * (100 - a - b)) / 100)
      );
    },
  );
  money(
    "Down Payment Planner",
    "Estimate upfront cash and remaining loan.",
    "Property price|Down payment %|Other upfront costs",
    [5000000, 20, 100000],
    (p, d, c) => {
      checkInput(d <= 100);
      return (
        "Cash " + fmt((p * d) / 100 + c) + "\nLoan " + fmt(p * (1 - d / 100))
      );
    },
  );
  money(
    "Real Return",
    "Adjust a nominal annual return for inflation.",
    "Nominal return %|Inflation %",
    [9, 5],
    (a, b) => fmt((100 * (a - b)) / (100 + b)) + "%",
  );
  money(
    "Savings Rate",
    "Estimate disposable income and savings percentage.",
    "Monthly income|Monthly spending",
    [65000, 42000],
    (a, b) => "Surplus " + fmt(a - b) + " · " + fmt((100 * (a - b)) / a) + "%",
  );
  money(
    "Subscription Audit",
    "Annualize monthly, quarterly and yearly bills.",
    "Monthly total|Quarterly total|Yearly total",
    [1200, 1400, 4500],
    (a, b, c) =>
      fmt(a * 12 + b * 4 + c) +
      " annually · " +
      fmt(a + b / 3 + c / 12) +
      " monthly",
  );
  for (const [title, labels] of [
    [
      "Purchase Order",
      "Supplier|Order number|Products and quantities|Delivery instructions",
    ],
    ["Payment Receipt", "Paid by|Amount and currency|Reference|Payment method"],
    ["Delivery Note", "Recipient|Shipment ID|Items|Received by"],
    ["Project Brief", "Project|Goal|Deliverables|Milestones"],
    ["Expense Claim", "Employee|Date|Expense and amount|Reason"],
  ]) {
    add(
      "Business",
      title,
      "Prepare a " + title.toLowerCase() + " for printing or text export.",
      () => {
        const keys = labels.split("|"),
          preview = guarded(() =>
            [
              title.toUpperCase(),
              ...keys.map(
                (k, i) => k + " · " + (val("doc" + i) || "________________"),
              ),
            ].join("\n\n"),
          );
        setup(keys.map((k, i) => field(k, "doc" + i)).join(""), {
          Preview: preview,
          Print: () => {
            preview();
            window.print();
          },
        });
      },
    );
  }
  function dev(title, desc, example, fn) {
    add("Developer", title, desc, () => {
      setup(area, { Run: guarded(() => fn(input().trim())) });
      $("textarea").value = example;
    });
  }
  dev(
    "JSON Pointer",
    "Resolve a slash-separated pointer on line one against JSON below.",
    '/users/0/name\n{"users":[{"name":"Ada"}]}',
    (s) => {
      const [path, ...rest] = s.split("\n");
      checkInput(path.startsWith("/"), "Start with /");
      return JSON.stringify(
        path
          .slice(1)
          .split("/")
          .reduce(
            (v, k) => {
              k = k.replaceAll("~1", "/").replaceAll("~0", "~");
              checkInput(v != null && Object.hasOwn(v, k), "Path missing.");
              return v[k];
            },
            JSON.parse(rest.join("\n")),
          ),
        null,
        2,
      );
    },
  );
  dev(
    "JSON Flatten",
    "Convert nested objects and arrays to JSON Pointer paths.",
    '{"data":{"name":"Kim","ids":[42]}}',
    (s) => {
      const out = {};
      function walk(v, p) {
        if (v && typeof v === "object" && Object.keys(v).length)
          for (const [k, x] of Object.entries(v))
            walk(x, p + "/" + k.replaceAll("~", "~0").replaceAll("/", "~1"));
        else out[p] = v;
      }
      walk(JSON.parse(s), "");
      return JSON.stringify(out, null, 2);
    },
  );
  dev(
    "Environment to JSON",
    "Convert KEY=value lines into a JSON object. Use sample values only.",
    "MODE=dev\nPORT=8000",
    (s) =>
      JSON.stringify(
        Object.fromEntries(
          s
            .split("\n")
            .filter((x) => x && !x.startsWith("#"))
            .map((x) => {
              const i = x.indexOf("=");
              checkInput(i > 0, "Use KEY=value");
              return [x.slice(0, i).trim(), x.slice(i + 1)];
            }),
        ),
        null,
        2,
      ),
  );
  dev(
    "SQL List Builder",
    "Quote one value per line for a SQL IN list.",
    "Alice\nO’Neil",
    (s) =>
      "(" +
      s
        .split(/\r?\n/)
        .map((x) => "'" + x.replaceAll("'", "''") + "'")
        .join(", ") +
      ")",
  );
  dev(
    "URL Batch Inspector",
    "Extract host, path and query parameter names for each URL.",
    "https://example.org/items?id=42",
    (s) =>
      s
        .split("\n")
        .map((line) => {
          const u = new URL(line);
          return [u.host, u.pathname, ...u.searchParams.keys()].join(" · ");
        })
        .join("\n"),
  );
  add(
    "Design",
    "Social Quote Card",
    "Create a square or portrait quote graphic with attribution.",
    () => {
      fileTask(
        field("Quote", "quote", "Start small. Keep building.") +
          field("Author", "author", "ToolCut") +
          field("Background", "bg", "#45349f", "color") +
          choice("Size", "shape", ["Square", "Portrait"]),
        "Create",
        async () => {
          const c = document.createElement("canvas");
          c.width = 1080;
          c.height = val("shape") === "Square" ? 1080 : 1350;
          const g = c.getContext("2d");
          g.fillStyle = val("bg");
          g.fillRect(0, 0, c.width, c.height);
          g.fillStyle = "white";
          g.font = "bold 76px serif";
          let line = "",
            y = 260;
          for (const w of val("quote").split(/\s+/)) {
            if (g.measureText(line + w).width > 880) {
              g.fillText(line, 90, y, 900);
              y += 98;
              line = "";
            }
            line += w + " ";
          }
          checkInput(y < c.height - 160, "Shorten the quote.");
          g.fillText(line, 90, y, 900);
          g.font = "36px sans-serif";
          g.fillText("— " + val("author"), 90, c.height - 90, 900);
          return [await canvasBlob(c), "quote.png", c];
        },
      );
    },
  );
  add(
    "Design",
    "Caption Planner",
    "Prepare a caption with a hook, call to action and deduplicated hashtags.",
    () =>
      setup(
        field("Opening", "hook", "A small update") +
          area +
          field("Call to action", "cta", "Try it today") +
          field("Tags", "tags", "tools, productivity"),
        {
          Create: guarded(() =>
            [
              val("hook"),
              input(),
              val("cta"),
              [
                ...new Set(
                  val("tags")
                    .toLowerCase()
                    .split(/[ ,#]+/)
                    .filter(Boolean),
                ),
              ]
                .map((x) => "#" + x)
                .join(" "),
            ]
              .filter(Boolean)
              .join("\n\n"),
          ),
        },
      ),
  );
}
