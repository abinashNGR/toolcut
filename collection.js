export function register(add,games){
function registerCollection() {
  const lines = (s) => s.split(/\r?\n/);
  const words = (s) => s.match(/[\p{L}\p{N}]+/gu) || [];
  function requireValue(ok, message = "Check your input.") {
    if (!ok) throw Error(message);
  }
  function transform(category, name, description, actions) {
    add(category, name, description, () => {
      setup(
        area,
        Object.fromEntries(
          Object.entries(actions).map(([label, fn]) => [
            label,
            guarded(() => {
              const s = input();
              requireValue(s.length, "Enter text first.");
              return fn(s);
            }),
          ]),
        ),
      );
    });
  }
  const text = (name, desc, actions) => transform("Text", name, desc, actions);
  const dev = (name, desc, actions) =>
    transform("Developer", name, desc, actions);
  text("Duplicate Line Remover", "Keep the first occurrence of each line", {
    Deduplicate: (s) => [...new Set(lines(s))].join("\n"),
  });
  const sorted = (s) =>
    lines(s).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  text("Line Sorter", "Order lines alphabetically and by number", {
    "A to Z": (s) => sorted(s).join("\n"),
    "Z to A": (s) => sorted(s).reverse().join("\n"),
  });
  text("Text Reverser", "Reverse characters or word order", {
    Characters: (s) =>
      [...new Intl.Segmenter().segment(s)]
        .reverse()
        .map((v) => v.segment)
        .join(""),
    Words: (s) => s.trim().split(/\s+/).reverse().join(" "),
  });
  text("Whitespace Cleaner", "Trim lines and remove extra spaces", {
    Clean: (s) =>
      lines(s)
        .map((x) => x.trim().replace(/\s+/g, " "))
        .filter(Boolean)
        .join("\n"),
  });
  text("Slug Generator", "Turn a title into a hyphenated URL slug", {
    Generate: (s) =>
      words(s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()).join("-"),
  });
  text("Reading Time", "Estimate reading and speaking time", {
    Estimate: (s) => {
      const n = words(s).length;
      return (
        "Reading at 225 wpm · " +
        Math.ceil((n * 60) / 225) +
        " seconds\nSpeaking at 140 wpm · " +
        Math.ceil((n * 60) / 140) +
        " seconds"
      );
    },
  });
  text("Word Frequency", "Rank words by how often they appear", {
    Count: (s) => {
      const m = new Map();
      for (const w of words(s.toLowerCase())) m.set(w, (m.get(w) || 0) + 1);
      return (
        [...m]
          .sort((a, b) => b[1] - a[1])
          .map((pair) => pair.join(" × "))
          .join("\n") || "No words found."
      );
    },
  });
  text("Palindrome Checker", "Ignore spaces, punctuation and case", {
    Check: (s) => {
      const a = words(s.toLowerCase()).join("");
      requireValue(a, "Enter letters or digits.");
      return a === [...a].reverse().join("")
        ? "Palindrome"
        : "Not a palindrome";
    },
  });
  text("Line Numberer", "Add sequential numbers to a list", {
    Number: (s) =>
      lines(s)
        .map((x, i) => i + 1 + ". " + x)
        .join("\n"),
  });
  text("Initials Maker", "Create initials from names, one per line", {
    Generate: (s) =>
      lines(s)
        .map((x) =>
          words(x)
            .map((w) => [...w][0])
            .join("")
            .toUpperCase(),
        )
        .join("\n"),
  });
  add(
    "Text",
    "Find and Replace",
    "Replace every literal match in your text",
    () =>
      setup(area + field("Find", "find") + field("Replace with", "replace"), {
        Replace: () =>
          show(
            $("#find").value
              ? input().split($("#find").value).join($("#replace").value)
              : "Enter a search term.",
          ),
      }),
  );
  add("Text", "List Joiner", "Combine lines with a custom separator", () =>
    setup(area + field("Separator", "separator", ", "), {
      Join: () => show(lines(input()).join($("#separator").value)),
    }),
  );
  dev("HTML Entities", "Escape markup or decode HTML entities", {
    Escape: (s) =>
      s
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;"),
    Decode: (s) => {
      const t = document.createElement("textarea");
      t.innerHTML = s.replaceAll("<", "&lt;");
      return t.value;
    },
  });
  dev("JSON String Escaper", "Quote or unquote a JSON string", {
    Escape: JSON.stringify,
    Unescape: (s) => {
      const v = JSON.parse(s);
      requireValue(typeof v === "string", "Enter a quoted JSON string.");
      return v;
    },
  });
  dev(
    "JSON Key Sorter",
    "Sort object keys recursively without rearranging arrays",
    {
      Sort: (s) =>
        JSON.stringify(
          JSON.parse(s),
          (k, v) =>
            v && typeof v === "object" && !Array.isArray(v)
              ? Object.fromEntries(
                  Object.entries(v).sort(([a], [b]) => a.localeCompare(b)),
                )
              : v,
          2,
        ),
    },
  );
  dev(
    "JSON Lines Converter",
    "Switch between a JSON array and newline-delimited JSON",
    {
      "To lines": (s) =>
        JSON.parse(s)
          .map((v) => JSON.stringify(v))
          .join("\n"),
      "To array": (s) =>
        JSON.stringify(
          lines(s)
            .filter((x) => x.trim())
            .map((x) => JSON.parse(x)),
          null,
          2,
        ),
    },
  );
  dev("Query String Parser", "Read parameters from a URL or query string", {
    Parse: (s) =>
      JSON.stringify(
        [...new URLSearchParams(s.slice(s.indexOf("?") + 1).split("#")[0])],
        null,
        2,
      ),
  });
  dev(
    "UTF8 Hex Converter",
    "Translate Unicode text to hexadecimal bytes and back",
    {
      Encode: (s) =>
        Array.from(new TextEncoder().encode(s), (x) =>
          x.toString(16).padStart(2, "0"),
        ).join(" "),
      Decode: (s) => {
        const hex = s.replace(/\s/g, "");
        requireValue(
          /^(?:[\da-f]{2})+$/i.test(hex),
          "Use complete hex byte pairs.",
        );
        return new TextDecoder("utf-8", { fatal: true }).decode(
          Uint8Array.from(hex.match(/../g), (x) => parseInt(x, 16)),
        );
      },
    },
  );
  dev("Unicode Inspector", "List characters and their Unicode code points", {
    Inspect: (s) =>
      [...s]
        .map(
          (c) =>
            c +
            "   U+" +
            c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"),
        )
        .join("\n"),
  });
  dev(
    "Number Base Converter",
    "Enter an integer in decimal, 0x hex, 0o octal or 0b binary",
    {
      Convert: (s) => {
        const n = BigInt(s.trim());
        return ["Binary", "Octal", "Decimal", "Hex"]
          .map((label, i) => label + " · " + n.toString([2, 8, 10, 16][i]))
          .join("\n");
      },
    },
  );
  dev(
    "CSV to JSON",
    "Read comma-separated rows with a header and quoted fields",
    {
      Convert: (s) => {
        const rows = [];
        let row = [],
          cell = "",
          quoted = false;
        for (let i = 0; i < s.length; i++) {
          const c = s[i];
          if (c === '"') {
            if (quoted && s[i + 1] === '"') {
              cell += c;
              i++;
            } else quoted = !quoted;
          } else if (!quoted && c === ",") {
            row.push(cell);
            cell = "";
          } else if (!quoted && /[\r\n]/.test(c)) {
            if (c === "\r" && s[i + 1] === "\n") i++;
            rows.push([...row, cell]);
            row = [];
            cell = "";
          } else cell += c;
        }
        requireValue(!quoted, "Unclosed quote.");
        if (cell || row.length) rows.push([...row, cell]);
        const keys = rows.shift();
        requireValue(
          keys && keys.every(Boolean) && new Set(keys).size === keys.length,
          "Use unique column names.",
        );
        return JSON.stringify(
          rows.map((r) => {
            requireValue(r.length === keys.length, "Column counts differ.");
            return Object.fromEntries(keys.map((k, i) => [k, r[i]]));
          }),
          null,
          2,
        );
      },
    },
  );
  dev("JSON to CSV", "Turn an array of flat JSON records into quoted rows", {
    Convert: (s) => {
      const data = JSON.parse(s);
      requireValue(
        Array.isArray(data) &&
          data.length &&
          data.every((x) => x && typeof x === "object" && !Array.isArray(x)),
        "Enter an array of records.",
      );
      const keys = [...new Set(data.flatMap(Object.keys))];
      return [
        keys,
        ...data.map((r) => keys.map((k) => (Object.hasOwn(r, k) ? r[k] : ""))),
      ]
        .map((row) =>
          row
            .map((v) => '"' + (v && typeof v === "object" ? JSON.stringify(v) : String(v ?? "")).replaceAll('"', '""') + '"')
            .join(","),
        )
        .join("\n");
    },
  });
  dev("CSS Minifier", "Compact simple CSS while preserving quoted strings", {
    Minify: (s) =>
      s
        .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\s+/g, (m) =>
          /^\s/.test(m) ? " " : m,
        )
        .trim(),
  });
  dev("Byte Counter", "Measure the UTF-8 size of pasted content", {
    Measure: (s) => {
      const b = new Blob([s]).size;
      return b + " bytes · " + (b / 1024).toFixed(3) + " KiB";
    },
  });
  const fmt = (n) => {
    requireValue(Number.isFinite(n), "Use valid inputs and nonzero divisors.");
    return Number(n.toPrecision(10)).toLocaleString("en-IN", {
      maximumFractionDigits: 8,
    });
  };
  function calc(name, desc, fields, fn) {
    add("Calculators", name, desc, () =>
      setup(
        fields
          .map(([label, n], i) => field(label, "v" + i, n, "number"))
          .join(""),
        {
          Calculate: guarded(() => {
            const nums = fields.map((_, i) => $("#v" + i).valueAsNumber);
            requireValue(
              nums.every((n) => Number.isFinite(n) && n >= 0),
              "Enter non-negative values.",
            );
            return fn(...nums);
          }),
        },
      ),
    );
  }
  const principal = ["Principal", 10000],
    rate = ["Annual rate (%)", 7],
    years = ["Years", 3];
  calc(
    "Simple Interest",
    "Calculate interest without compounding",
    [principal, rate, years],
    (p, r, t) =>
      "Interest · " +
      fmt((p * r * t) / 100) +
      "\nTotal · " +
      fmt(p * (1 + (r * t) / 100)),
  );
  calc(
    "Compound Interest",
    "Estimate growth at a fixed annual rate",
    [principal, rate, years, ["Compounds per year", 12]],
    (p, r, t, n) => {
      requireValue(
        n > 0 && Number.isInteger(n),
        "Enter a positive whole frequency.",
      );
      const total = p * (1 + r / (100 * n)) ** (t * n);
      return "Final value · " + fmt(total) + "\nInterest · " + fmt(total - p);
    },
  );
  calc(
    "CAGR Calculator",
    "Measure annualized growth between two values",
    [["Initial value", 100], ["Final value", 180], years],
    (a, b, t) => {
      requireValue(t > 0 && a > 0);
      return fmt(((b / a) ** (1 / t) - 1) * 100) + "%";
    },
  );
  calc(
    "Percentage Change",
    "Compare a new value with the original",
    [
      ["Original", 200],
      ["New", 240],
    ],
    (a, b) => fmt(((b - a) / a) * 100) + "%",
  );
  calc(
    "Profit Margin",
    "Compare gross margin and markup",
    [
      ["Cost", 75],
      ["Sale price", 100],
    ],
    (a, b) =>
      "Profit · " +
      fmt(b - a) +
      "\nMargin · " +
      fmt(((b - a) / b) * 100) +
      "%\nMarkup · " +
      fmt(((b - a) / a) * 100) +
      "%",
  );
  calc(
    "Bill Splitter",
    "Divide a bill and tip equally",
    [
      ["Bill", 1250],
      ["Tip (%)", 10],
      ["People", 4],
    ],
    (b, t, n) => {
      requireValue(
        Number.isInteger(n) && n > 0,
        "Enter a whole number of people.",
      );
      return "Per person · " + fmt((b * (1 + t / 100)) / n);
    },
  );
  calc(
    "Fuel Cost",
    "Estimate the cost of a road trip",
    [
      ["Distance (km)", 320],
      ["Mileage (km/L)", 16],
      ["Price per litre", 100],
    ],
    (d, m, p) => fmt(d / m) + " L · Cost " + fmt((d / m) * p),
  );
  calc(
    "Average Speed",
    "Find speed from distance and travel time",
    [
      ["Distance (km)", 120],
      ["Minutes", 90],
    ],
    (d, t) => fmt((d * 60) / t) + " km/h",
  );
  calc(
    "Running Pace",
    "Work out minutes and seconds per kilometre",
    [
      ["Distance (km)", 5],
      ["Minutes", 28],
    ],
    (d, t) => {
      const sec = Math.round((t * 60) / d);
      return (
        fmt(Math.floor(sec / 60)) +
        ":" +
        String(sec % 60).padStart(2, "0") +
        " min/km"
      );
    },
  );
  calc(
    "Circle Calculator",
    "Calculate area and circumference from radius",
    [["Radius", 5]],
    (r) =>
      "Area · " +
      fmt(Math.PI * r * r) +
      "\nCircumference · " +
      fmt(2 * Math.PI * r),
  );
  calc(
    "Triangle Calculator",
    "Calculate area from three side lengths",
    [
      ["A", 3],
      ["B", 4],
      ["C", 5],
    ],
    (a, b, c) => {
      const s = (a + b + c) / 2;
      requireValue(
        s > Math.max(a, b, c),
        "These sides cannot form a triangle.",
      );
      return "Area · " + fmt(Math.sqrt(s * (s - a) * (s - b) * (s - c)));
    },
  );
  calc(
    "Flooring Calculator",
    "Estimate tiles including extra for cutting",
    [
      ["Floor length (m)", 5],
      ["Floor width (m)", 4],
      ["Tile length (cm)", 60],
      ["Tile width (cm)", 60],
      ["Waste (%)", 10],
    ],
    (a, b, c, d, w) =>
      fmt(Math.ceil(((a * b * 10000) / (c * d)) * (1 + w / 100))) + " tiles",
  );
  calc(
    "Aspect Ratio",
    "Scale a picture while keeping its proportions",
    [
      ["Original width", 1920],
      ["Original height", 1080],
      ["Target width", 800],
    ],
    (w, h, n) => fmt(n) + " × " + fmt(Math.round((n * h) / w)),
  );
  calc(
    "Download Time",
    "Estimate file transfer time at a constant speed",
    [
      ["File size (MB)", 500],
      ["Speed (Mbps)", 20],
    ],
    (s, v) => fmt((s * 8) / v) + " seconds",
  );
  calc(
    "Electricity Cost",
    "Estimate energy use over a billing period",
    [
      ["Watts", 100],
      ["Hours per day", 6],
      ["Days", 30],
      ["Price per kWh", 8],
    ],
    (w, h, d, p) => {
      requireValue(h <= 24);
      const k = (w * h * d) / 1000;
      return fmt(k) + " kWh · Cost " + fmt(k * p);
    },
  );
  calc(
    "Savings Goal",
    "Plan equal monthly savings without interest",
    [
      ["Target", 100000],
      ["Already saved", 25000],
      ["Months", 12],
    ],
    (a, b, m) => {
      requireValue(Number.isInteger(m) && m > 0);
      return fmt(Math.max(0, a - b) / m) + " per month";
    },
  );
  for (const [name, desc, fn] of [
    [
      "Statistics Calculator",
      "Find mean, median and range",
      (a) => {
        a.sort((x, y) => x - y);
        const n = a.length;
        return (
          "Mean · " +
          fmt(a.reduce((s, x) => s + x, 0) / n) +
          "\nMedian · " +
          fmt((a[Math.floor(n / 2)] + a[Math.floor((n - 1) / 2)]) / 2) +
          "\nRange · " +
          fmt(a[n - 1] - a[0])
        );
      },
    ],
    [
      "GCD and LCM",
      "Find common factors and multiples of positive integers",
      (a) => {
        requireValue(a.every((n) => Number.isSafeInteger(n) && n > 0));
        function gcd(x, y) {
          return y ? gcd(y, x % y) : x;
        }
        const lcm = a.reduce((x, y) => (x / gcd(x, y)) * y);
        requireValue(Number.isSafeInteger(lcm), "Result exceeds exact range.");
        return "GCD · " + a.reduce(gcd) + "\nLCM · " + lcm;
      },
    ],
  ])
    transform("Calculators", name, desc + " using a comma-separated list", {
      Calculate: (s) => {
        const a = s
          .trim()
          .split(/[\s,]+/)
          .map(Number);
        requireValue(a.every(Number.isFinite));
        return fn(a);
      },
    });
  add(
    "Productivity",
    "Date Difference",
    "Count elapsed days between two dates",
    () =>
      setup(
        field("Start", "start", "", "date") + field("End", "end", "", "date"),
        {
          Calculate: guarded(
            () =>
              fmt(
                ($("#end").valueAsNumber - $("#start").valueAsNumber) /
                  86400000,
              ) + " days",
          ),
        },
      ),
  );
  add("Productivity", "Date Offset", "Add or subtract calendar days", () =>
    setup(
      field("Date", "start", "", "date") + field("Days", "days", 30, "number"),
      {
        Calculate: guarded(() => {
          const n = $("#days").valueAsNumber;
          requireValue(Number.isInteger(n));
          return new Date($("#start").valueAsNumber + n * 86400000)
            .toISOString()
            .slice(0, 10);
        }),
      },
    ),
  );
  add(
    "Productivity",
    "World Clock",
    "See the current time across major cities",
    () => {
      setup(choice("Time display","clock9",["24-hour","12-hour"]));
      const zones = ["Asia/Kolkata","Asia/Tokyo","Asia/Dubai","Europe/London",
        "America/New_York","America/Los_Angeles","Australia/Sydney"];
      const clock = $("#clock9");
      const out = $("output");
      // Avoid announcing all seven times to assistive technology every second.
      out.setAttribute("aria-live","off");
      let clocks;
      function paint() {
        if(document.hidden) return;
        const now = new Date();
        show(clocks.map(([city,fmt])=>city+" · "+fmt.format(now)).join("\n"));
      }
      clock.onchange = () => {
        clocks = zones.map(zone=>[
          zone.split("/")[1].replaceAll("_"," "),
          new Intl.DateTimeFormat("en-GB",{
            timeZone:zone,dateStyle:"short",timeStyle:"medium",hour12:clock.selectedIndex===1
          })
        ]);
        paint();
      };
      clock.onchange();
      const timer = setInterval(paint, 1000);
      cleanup = () => clearInterval(timer);
    },
  );
  add(
    "Productivity",
    "Work Hours",
    "Calculate shift length after an unpaid break",
    () =>
      setup(
        field("Start", "start", "09:00", "time") +
          field("End", "end", "17:30", "time") +
          field("Break (minutes)", "pause", 30, "number"),
        {
          Calculate: guarded(() => {
            const m =
                (($("#end").valueAsNumber - $("#start").valueAsNumber) / 60000 +
                  1440) %
                1440,
              b = $("#pause").valueAsNumber;
            requireValue(b >= 0 && m >= b, "Check shift times and break.");
            return fmt((m - b) / 60) + " hours";
          }),
        },
      ),
  );
  add("Utilities", "Dice Roller", "Roll up to 100 dice with custom sides", () =>
    setup(
      field("Dice", "dice", 2, "number") + field("Sides", "sides", 6, "number"),
      {
        Roll: guarded(() => {
          const n = Number(val("dice")),
            s = Number(val("sides"));
          requireValue(
            Number.isInteger(n) &&
              n >= 1 &&
              n <= 100 &&
              Number.isInteger(s) &&
              s >= 2 &&
              s <= 10000,
            "Use 1–100 dice with 2–10,000 sides.",
          );
          const rolls = Array.from(
            { length: n },
            () => 1 + Math.floor(s * Math.random()),
          );
          return rolls.join(" + ") + " = " + rolls.reduce((x, y) => x + y);
        }),
      },
    ),
  );
  add("Utilities", "Coin Toss", "Flip a coin and track outcomes", () => {
    let h = 0,
      t = 0;
    setup("", {
      Flip: () => {
        const heads = Math.random() < 0.5;
        heads ? h++ : t++;
        show(
          (heads ? "Heads" : "Tails") + " · " + h + " heads, " + t + " tails",
        );
      },
    });
  });
  add(
    "Utilities",
    "Team Generator",
    "Shuffle names into balanced groups, one name per line",
    () =>
      setup(area + field("Teams", "teams", 2, "number"), {
        Shuffle: guarded(() => {
          const a = lines(input()).filter((s) => s.trim()),
            n = Number(val("teams"));
          requireValue(
            Number.isInteger(n) && n >= 2 && n <= a.length,
            "Enter at least one person per team.",
          );
          for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
          }
          const teams = Array.from({ length: n }, () => []);
          a.forEach((x, i) => teams[i % n].push(x));
          return teams
            .map((v, i) => "Team " + (i + 1) + " · " + v.join(", "))
            .join("\n");
        }),
      }),
  );
  add(
    "Utilities",
    "Random Number Generator",
    "Choose an integer between inclusive limits",
    () =>
      setup(
        field("Minimum", "low", 1, "number") +
          field("Maximum", "high", 100, "number"),
        {
          Generate: guarded(() => {
            const a = $("#low").valueAsNumber,
              b = $("#high").valueAsNumber;
            requireValue(
              Number.isSafeInteger(a) && Number.isSafeInteger(b) && a <= b,
            );
            return a + Math.floor(Math.random() * (b - a + 1));
          }),
        },
      ),
  );
  const rgb = (s) =>
    s
      .slice(1)
      .match(/../g)
      .map((x) => parseInt(x, 16));
  const hex = (a) =>
    "#" + a.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
  const color = field("Color", "color", "#6842eb", "color");
  add("Utilities", "Color Picker", "Read HEX and RGB values from a color", () =>
    setup(color, {
      Inspect: () =>
        show(val("color") + " · rgb(" + rgb(val("color")).join(", ") + ")"),
    }),
  );
  add(
    "Utilities",
    "Contrast Checker",
    "Measure the luminance ratio of two colors",
    () =>
      setup(color + field("Background", "bg", "#ffffff", "color"), {
        Check: () => {
          const lum = (s) =>
            rgb(s)
              .map((x) => x / 255)
              .map((x) =>
                x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4,
              )
              .reduce(
                (sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i],
                0.05,
              );
          const r = lum(val("color")) / lum(val("bg"));
          show(Math.max(r, 1 / r).toFixed(2) + " : 1");
        },
      }),
  );
  add(
    "Utilities",
    "Palette Generator",
    "Create five shades and tints of a color",
    () =>
      setup(color + '<div id="swatches"></div>', {
        Generate: () => {
          const list = [-0.55, -0.25, 0, 0.3, 0.65].map((v) =>
            hex(
              rgb(val("color")).map(
                (n) => n * (1 - Math.abs(v)) + 255 * Math.max(0, v),
              ),
            ),
          );
          $("#swatches").style.background =
            "linear-gradient(90deg," + list.join(",") + ")";
          show(list.join("\n"));
        },
      }),
  );
  add(
    "Developer",
    "Gradient Generator",
    "Preview and copy a CSS linear gradient",
    () =>
      setup(
        color +
          field("Second color", "other", "#20d4ba", "color") +
          field("Angle", "angle", 120, "number") +
          '<div id="swatches"></div>',
        {
          Generate: () => {
            const css =
              "linear-gradient(" +
              (Number(val("angle")) || 0) +
              "deg, " +
              val("color") +
              ", " +
              val("other") +
              ")";
            $("#swatches").style.background = css;
            show("background: " + css + ";");
          },
        },
      ),
  );
}

registerCollection();
}
