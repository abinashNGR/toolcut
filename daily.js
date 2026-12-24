export function register(add, games) {
  function registerDaily() {
    const number = (s) => {
      checkInput(
        String(s).trim() !== "" && Number.isFinite(Number(s)),
        "Enter valid numbers.",
      );
      return Number(s);
    };
    const fmt = (n) => {
      checkInput(Number.isFinite(n), "Check your numbers and divisors.");
      return String(Number(n.toFixed(6)));
    };
    const rows = () =>
      input()
        .trim()
        .split("\n")
        .map((l) => l.split("|").map((x) => x.trim()));
    function form(cat, name, desc, labels, fn) {
      add(cat, name, desc, () =>
        setup(
          labels.map(([label, v], i) => numeric(label, "f" + i, v)).join(""),
          {
            Calculate: guarded(() =>
              fn(...labels.map((_, i) => number(val("f" + i)))),
            ),
          },
        ),
      );
    }
    const study = (...args) => form("Study", ...args),
      business = (...args) => form("Business", ...args);
    function documentTool(cat, name, desc, defaults, fn) {
      add(cat, name, desc, () => {
        const invoice = name === "Invoice Generator";
        setup(
          area +
            choice("Template", "template5", ["Classic", "Ocean", "Forest", "Plum", "Slate"]) +
            (invoice
              ? field("Company name", "company6") +
                numeric("Discount %", "discount5", 0) +
                numeric("GST %", "gst5", 0) +
                '<label>Company logo for PDF<input type="file" id="brand9" accept="image/png,image/jpeg"></label>'
              : ""),
          {
            Preview: guarded(() => fn(rows())),
            "Download PDF": runAsync(async () => {
              const text = String(fn(rows()));
              const { PDFDocument } = await library("PDFLib", "pdf-lib.min"),
                pdf = await PDFDocument.create();
              const accent = {
                Classic: "#252338",
                Ocean: "#065887",
                Forest: "#09634f",
                Plum: "#772455",
                Slate: "#35465e",
              }[val("template5")];
              const c = document.createElement("canvas");
              c.width = 1190;
              c.height = 1684;
              const g = c.getContext("2d");
              let y;
              function page() {
                g.fillStyle = "white";
                g.fillRect(0, 0, c.width, c.height);
                g.fillStyle = accent;
                g.fillRect(0, 0, c.width, 18);
                y = 105;
              }
              async function finish() {
                const image = await pdf.embedPng(c.toDataURL());
                pdf
                  .addPage([595, 842])
                  .drawImage(image, { x: 0, y: 0, width: 595, height: 842 });
              }
              page();
              const logo=invoice && $("#brand9").files[0];
              if (logo) {
                checkInput(logo.size<=4000000,"Use a logo under 4 MB.");
                const im=await createImageBitmap(logo);
                const scale=Math.min(380/im.width,120/im.height);
                g.drawImage(im,84,52,im.width*scale,im.height*scale);
                y+=im.height*scale;
                im.close();
              }
              for (const [i, line] of text.split("\n").entries()) {
                const title = i === 0,
                  heading = line && line === line.toUpperCase();
                g.font = title
                  ? "bold 44px sans-serif"
                  : heading
                    ? "bold 28px sans-serif"
                    : "26px sans-serif";
                g.fillStyle = title || heading ? accent : "#272638";
                let part = "";
                for (const char of line) {
                  if (g.measureText(part + char).width > 1000) {
                    g.fillText(part, 84, y);
                    part = "";
                    y += 40;
                  }
                  if (y > 1590) {
                    const color = g.fillStyle;
                    await finish();
                    page();
                    g.fillStyle = color;
                  }
                  part += char;
                }
                g.fillText(part, 84, y);
                y += title ? 80 : line ? 42 : 24;
              }
              await finish();
              downloadBlob(
                new Blob([await pdf.save()], { type: "application/pdf" }),
                slug([name]) + ".pdf",
              );
              return text;
            }),
            Print: () => {
              if ($("output").textContent) window.print();
              else show("Preview the document before printing.");
            },
          },
        );
        $("textarea").value = defaults;
        if (invoice || name === "Resume Builder") {
          const update = guarded(() => fn(rows()));
          if (invoice) {
            const keys=["company6","discount5","gst5","template5"];
            const saveStyle=document.createElement("button"), loadStyle=document.createElement("button");
            saveStyle.textContent="Save invoice settings locally";
            loadStyle.textContent="Restore invoice settings";
            saveStyle.onclick=()=>{
              if(save("invoice9",keys.map(k=>val(k)))) toast("Saved company, rates and template on this device");
            };
            loadStyle.onclick=()=>{
              const data=read("invoice9",[]);
              if(!Array.isArray(data)||data.length!==keys.length) return toast("No saved settings");
              keys.forEach((k,i)=>$("#"+k).value=data[i]);
              update();
            };
            $("#work .row").append(saveStyle,loadStyle);
          }
          if (!invoice) {
            const add = document.createElement("button");
            add.textContent = "Add section";
            add.onclick = () => {
              const box = $("textarea");
              box.value += "\nNew section | Add details";
              box.focus();
              box.setSelectionRange(box.value.length - 25, box.value.length);
              update();
            };
            $("#work .row").append(add);
            $("output").classList.add("resume7");
            const sync = () =>
              ($("output").dataset.template = val("template5"));
            $("#template5").onchange = sync;
            sync();
          }
          $("#work").addEventListener("input", update);
          update();
        }
      });
    }
    documentTool(
      "Business",
      "Resume Builder",
      "Enter your name, contact line and section headings with details separated by |. Preview and print to PDF.",
      "Your name\nYour email and city\nExperience | Project role and impact\nSkills | Key skills\nEducation | Degree and year",
      (r) =>
        r
          .map(([k, ...rest]) =>
            rest.length ? k.toUpperCase() + "\n" + rest.join(" · ") : k,
          )
          .join("\n\n"),
    );
    documentTool(
      "Business",
      "Invoice Generator",
      "First line is invoice reference and customer. Then enter item | quantity | unit price.",
      "Invoice 001 · Client name\nDesign | 2 | 750\nDevelopment | 4 | 900",
      (r) => {
        const header = [val("company6"), r.shift().join(" ")]
          .filter(Boolean)
          .join("\n");
        let sum = 0;
        const items = r.map(([item, q, p]) => {
          checkInput(
            item && number(q) > 0 && number(p) >= 0,
            "Check item, quantity and price.",
          );
          const total = Math.round(number(q) * number(p) * 100) / 100;
          sum += total;
          return item + " · " + q + " × " + p + " = " + total.toFixed(2);
        });
        const discount = number(val("discount5")),
          rate = number(val("gst5"));
        checkInput(
          items.length &&
            discount >= 0 &&
            discount <= 100 &&
            rate >= 0 &&
            rate <= 100 &&
            Number.isFinite(sum),
          "Add items and use percentages from 0 to 100.",
        );
        const subtotal = Math.round(sum * 100),
          cut = Math.round((subtotal * discount) / 100),
          tax = Math.round(((subtotal - cut) * rate) / 100);
        checkInput(Number.isSafeInteger(subtotal + tax), "Amount too large.");
        return (
          header +
          "\n\n" +
          items.join("\n") +
          "\n\nSubtotal · " +
          sum.toFixed(2) +
          "\nDiscount · " +
          (cut / 100).toFixed(2) +
          "\nGST · " +
          (tax / 100).toFixed(2) +
          "\nTotal due · " +
          ((subtotal - cut + tax) / 100).toFixed(2)
        );
      },
    );
    add(
      "Business",
      "Expense Tracker",
      "Save spending by category in this browser.",
      () => ledger("expenses", "Expense", true),
    );
    business(
      "Break Even Calculator",
      "Find units needed to cover fixed costs.",
      [
        ["Fixed cost", 1000],
        ["Price per unit", 40],
        ["Unit cost", 25],
      ],
      (f, p, c) => {
        checkInput(p > c && f >= 0, "Price must exceed unit cost.");
        return Math.ceil(f / (p - c)) + " units";
      },
    );
    business(
      "Hourly Rate",
      "Estimate an hourly rate for a revenue target.",
      [
        ["Monthly target", 80000],
        ["Monthly costs", 5000],
        ["Billable hours", 120],
      ],
      (a, b, c) => fmt((a + b) / c) + " per hour",
    );
    business(
      "Sales Conversion",
      "Compare completed sales with eligible leads.",
      [
        ["Leads", 500],
        ["Sales", 30],
      ],
      (l, s) => {
        checkInput(s >= 0 && s <= l);
        return fmt((100 * s) / l) + "%";
      },
    );
    business(
      "Inventory Reorder Point",
      "Estimate a stock threshold using demand and lead time.",
      [
        ["Daily use", 24],
        ["Lead days", 7],
        ["Safety stock", 12],
      ],
      (a, b, c) => fmt(a * b + c) + " units",
    );
    business(
      "Customer Acquisition Cost",
      "Compare acquisition spend with new customers.",
      [
        ["Marketing", 12000],
        ["Sales spend", 5000],
        ["New customers", 100],
      ],
      (a, b, c) => fmt((a + b) / c) + " per customer",
    );
    business(
      "Monthly Runway",
      "Estimate how long available cash covers monthly net spending.",
      [
        ["Cash", 200000],
        ["Monthly costs", 30000],
        ["Monthly revenue", 15000],
      ],
      (a, b, c) =>
        b <= c ? "No net monthly burn" : fmt(a / (b - c)) + " months",
    );
    business(
      "Project Estimate",
      "Budget a project by hours, rates and contingency.",
      [
        ["Hours", 60],
        ["Rate", 750],
        ["Other costs", 2000],
        ["Contingency (%)", 10],
      ],
      (a, b, c, d) => fmt((a * b + c) * (1 + d / 100)),
    );
    add(
      "Study",
      "Scientific Calculator",
      "Evaluate arithmetic, powers, roots and trigonometry in radians.",
      () =>
        setup(field("Expression", "expr", "sqrt(81) + sin(pi / 2)"), {
          Calculate: guarded(() => evaluateMath(val("expr"))),
        }),
    );
    documentTool(
      "Study",
      "CGPA Calculator",
      "Enter subject | credits | grade points on a 10-point scale.",
      "Math | 4 | 9\nScience | 3 | 8",
      (r) => {
        let sum = 0,
          credits = 0;
        for (const [, a, b] of r) {
          const c = number(a),
            score = number(b);
          checkInput(c > 0 && score >= 0 && score <= 10);
          credits += c;
          sum += c * score;
        }
        return "CGPA · " + fmt(sum / credits);
      },
    );
    documentTool(
      "Study",
      "Timetable Maker",
      "Use day | start time in HH:MM | subject. Sorts sessions by weekday and time.",
      "Friday | 12:30 | Computing\nMonday | 09:00 | Maths",
      (r) => {
        const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
          day = (x) => days.indexOf(x[0].slice(0, 3).toLowerCase());
        checkInput(
          r.every(
            (x) =>
              x.length === 3 &&
              day(x) >= 0 &&
              /^([01]\d|2[0-3]):[0-5]\d$/.test(x[1]),
          ),
          "Check the day and time.",
        );
        return r
          .sort((a, b) => day(a) - day(b) || a[1].localeCompare(b[1]))
          .map((x) => x.join("  ·  "))
          .join("\n");
      },
    );
    add(
      "Study",
      "Flashcard Maker",
      "Enter question | answer, one card per line.",
      () => {
        let n = 0;
        const card = (back) => {
          const a = rows();
          checkInput(
            a.every((x) => x.length === 2),
            "Use question | answer.",
          );
          n %= a.length;
          return n + 1 + " / " + a.length + "\n" + a[n][Number(back)];
        };
        setup(area, {
          Study: guarded(() => card(false)),
          Reveal: guarded(() => card(true)),
          Next: guarded(() => {
            n++;
            return card(false);
          }),
        });
        $("textarea").value =
          "Capital of India | New Delhi\nSquare root of 144 | 12";
      },
    );
    add(
      "Study",
      "Typing Practice",
      "Practice with a custom passage and see the next mismatch.",
      () => {
        setup(
          area +
            '<textarea id="practice" aria-label="Your typing" placeholder="Type the passage here"></textarea>',
        );
        $("textarea").value = "Small steps every day build lasting skills.";
        $("#practice").oninput = () => {
          const s = $("#practice").value;
          let i = 0;
          while (i < s.length && s[i] === input()[i]) i++;
          show(
            s === input()
              ? "Complete!"
              : i < s.length
                ? "Check position " + (i + 1)
                : i + " / " + input().length + " characters",
          );
        };
      },
    );
    study(
      "Final Exam Target",
      "Find the score required to reach a course grade.",
      [
        ["Current grade (%)", 76],
        ["Target (%)", 80],
        ["Exam weight (%)", 40],
      ],
      (a, b, w) => {
        checkInput(w > 0 && w <= 100);
        const needed = (100 * b - a * (100 - w)) / w;
        return needed > 100
          ? "Above 100% required"
          : fmt(Math.max(0, needed)) + "%";
      },
    );
    study(
      "Attendance Planner",
      "Find how many consecutive classes you need to reach your goal.",
      [
        ["Attended", 50],
        ["Held", 70],
        ["Target (%)", 75],
      ],
      (a, n, t) => {
        checkInput(t > 0 && t < 100 && n >= a && a >= 0);
        return (
          Math.max(0, Math.ceil((n * t - a * 100) / (100 - t))) + " classes"
        );
      },
    );
    study(
      "Quadratic Solver",
      "Solve ax² + bx + c = 0 for real roots.",
      [
        ["a", 1],
        ["b", -3],
        ["c", 2],
      ],
      (a, b, c) => {
        checkInput(a !== 0, "a cannot be zero.");
        const d = b * b - 4 * a * c;
        return d < 0
          ? "No real roots"
          : fmt((-b + Math.sqrt(d)) / (2 * a)) +
              " and " +
              fmt((-b - Math.sqrt(d)) / (2 * a));
      },
    );
    study(
      "Distance Between Points",
      "Calculate the straight-line distance in two dimensions.",
      [
        ["X1", 0],
        ["Y1", 0],
        ["X2", 3],
        ["Y2", 4],
      ],
      (a, b, c, d) => fmt(Math.hypot(c - a, d - b)),
    );
    study(
      "Cylinder Calculator",
      "Calculate volume and total surface area.",
      [
        ["Radius", 5],
        ["Height", 10],
      ],
      (r, h) => {
        checkInput(r > 0 && h > 0);
        return (
          "Volume · " +
          fmt(Math.PI * r * r * h) +
          "\nArea · " +
          fmt(2 * Math.PI * r * (h + r))
        );
      },
    );
    study(
      "Arithmetic Sequence",
      "Find the nth term and the sum of the first n terms.",
      [
        ["First term", 2],
        ["Difference", 3],
        ["n", 10],
      ],
      (a, d, n) => {
        checkInput(Number.isInteger(n) && n > 0);
        return (
          "Term · " +
          fmt(a + (n - 1) * d) +
          "\nSum · " +
          fmt((n * (2 * a + (n - 1) * d)) / 2)
        );
      },
    );
    study(
      "Combinations Calculator",
      "Count choices of r objects from n without regard to order.",
      [
        ["n", 10],
        ["r", 3],
      ],
      (n, r) => {
        checkInput(
          [n, r].every(Number.isInteger) && r >= 0 && n >= r && n <= 10000,
          "Use 0 ≤ r ≤ n ≤ 10000.",
        );
        let x = 1n;
        for (let i = 1; i <= Math.min(r, n - r); i++)
          x = (x * BigInt(n + 1 - i)) / BigInt(i);
        return String(x);
      },
    );
    add(
      "Planning",
      "Habit Tracker",
      "Check off your habits daily. The list and daily progress stay on this device.",
      () => {
        const day = new Date().toDateString(),
          tasks = read("habits", ["Read", "Exercise", "Practice a skill"]);
        checklist("habit-" + day, tasks);
        const input = document.createElement("input");
        input.placeholder = "New habit";
        input.setAttribute("aria-label", "New habit");
        const b = document.createElement("button");
        b.textContent = "Add habit";
        b.className = "action";
        b.onclick = () => {
          if (input.value.trim()) {
            save("habits", [...tasks, input.value.trim()]);
            render();
          }
        };
        $("#work").append(input, b);
      },
    );
    documentTool(
      "Planning",
      "Decision Maker",
      "Give each option a label and numeric scores separated by |. Higher totals rank first.",
      "Option A | 5 | 3 | 2\nOption B | 4 | 4 | 5",
      (r) =>
        r
          .map(([name, ...points]) => [
            name,
            points.map(number).reduce((a, b) => a + b, 0),
          ])
          .sort((a, b) => b[1] - a[1])
          .map((x) => x.join(" · "))
          .join("\n"),
    );
    add(
      "Planning",
      "Shopping List",
      "Save shopping quantities and remove purchased items.",
      () => ledger("shopping", "Item", false),
    );
    documentTool(
      "Planning",
      "Meeting Agenda",
      "Enter a 24-hour start time, then topic | minutes.",
      "09:00\nUpdates | 10\nDiscussion | 20\nNext steps | 5",
      (r) => {
        const start = r.shift()[0];
        checkInput(/^([01]\d|2[0-3]):[0-5]\d$/.test(start));
        let m = Number(start.slice(0, 2)) * 60 + Number(start.slice(3));
        const stamp = () =>
          [Math.floor(m / 60) % 24, m % 60]
            .map((x) => String(x).padStart(2, "0"))
            .join(":");
        return r
          .map(([title, length]) => {
            const t = stamp();
            m += number(length);
            return t + " – " + stamp() + "   " + title;
          })
          .join("\n");
      },
    );
    documentTool(
      "Planning",
      "Recipe Scaler",
      "Enter original servings | desired servings, then ingredient | amount | unit.",
      "2 | 5\nRice | 150 | g\nWater | 300 | ml",
      (r) => {
        const [a, b] = r.shift().map(number);
        return r
          .map(
            ([item, n, unit]) =>
              item + " · " + fmt((number(n) * b) / a) + " " + unit,
          )
          .join("\n");
      },
    );
    form(
      "Planning",
      "Trip Budget",
      "Estimate costs per traveler including shared expenses.",
      [
        ["Travelers", 3],
        ["Nights", 4],
        ["Shared stay per night", 2400],
        ["Meals per person per day", 600],
        ["Total transport", 4500],
      ],
      (a, b, c, d, e) => fmt((b * c + e) / a + (b + 1) * d) + " per traveler",
    );
    form(
      "Planning",
      "Reading Planner",
      "Plan a daily reading goal.",
      [
        ["Total pages", 450],
        ["Pages read", 80],
        ["Days remaining", 15],
      ],
      (a, b, c) => {
        checkInput(c > 0);
        return Math.ceil(Math.max(0, a - b) / c) + " pages a day";
      },
    );
    form(
      "Planning",
      "Packing Weight",
      "Check how much baggage capacity remains.",
      [
        ["Allowance (kg)", 15],
        ["Bag (kg)", 2.5],
        ["Contents (kg)", 10],
      ],
      (a, b, c) =>
        fmt(Math.abs(a - b - c)) + " kg " + (a < b + c ? "over" : "remaining"),
    );
    for (const [name, desc, fields, css] of [
      [
        "Box Shadow Designer",
        "Preview offset, blur and spread.",
        [
          ["Horizontal", 0],
          ["Vertical", 8],
          ["Blur", 24],
          ["Spread", 0],
        ],
        ([a, b, c, d], color) =>
          "box-shadow: " +
          [a, b, Math.max(0, c), d].map((x) => x + "px").join(" ") +
          " " +
          color +
          "55",
      ],
      [
        "Border Radius Designer",
        "Set a different radius for every corner.",
        [
          ["Top left", 30],
          ["Top right", 8],
          ["Bottom right", 30],
          ["Bottom left", 8],
        ],
        (a) =>
          "border-radius: " + a.map((x) => Math.max(0, x) + "px").join(" "),
      ],
      [
        "Button Designer",
        "Style a call-to-action with padding, color and rounded corners.",
        [
          ["Vertical", 14],
          ["Horizontal", 25],
          ["Radius", 14],
        ],
        ([v, h, r], c) =>
          "padding: " +
          v +
          "px " +
          h +
          "px; background: " +
          c +
          "; color: white; border-radius: " +
          r +
          "px",
      ],
      [
        "Text Shadow Designer",
        "Preview the direction and blur of a text shadow.",
        [
          ["X", 2],
          ["Y", 3],
          ["Blur", 4],
        ],
        ([x, y, b], c) =>
          "text-shadow: " + x + "px " + y + "px " + b + "px " + c,
      ],
      [
        "Fluid Type Designer",
        "Scale a heading with the viewport between two sizes.",
        [
          ["Minimum px", 18],
          ["Viewport width %", 4],
          ["Maximum px", 54],
        ],
        ([a, b, c]) =>
          "font-size: clamp(" + a + "px, " + b + "vw, " + c + "px)",
      ],
      [
        "Stripe Pattern Maker",
        "Create a repeating diagonal CSS pattern.",
        [
          ["Angle", 45],
          ["Width", 8],
        ],
        ([a, b], c) =>
          "background: repeating-linear-gradient(" +
          a +
          "deg, " +
          c +
          "44 0 " +
          b +
          "px, white " +
          b +
          "px " +
          2 * b +
          "px)",
      ],
    ])
      add("Design", name, desc, () => {
        const usesColor = css.length > 1;
        setup(
          (usesColor ? field("Color", "paint", "#6941ed", "color") : "") +
            fields
              .map(([label, n], i) => numeric(label, "param" + i, n))
              .join("") +
            '<div class="sample"><div id="demo">ToolCut</div></div>',
          {
            Generate: guarded(() => {
              const str =
                css(
                  fields.map((_, i) => number(val("param" + i))),
                  usesColor ? val("paint") : null,
                ) + ";";
              $("#demo").style.cssText = str;
              return str;
            }),
          },
        );
        $("#work .action").click();
      });
  }
  function ledger(key, label, currency) {
    const list = read(key, []);
    function paint() {
      const ul = $("#entries");
      ul.replaceChildren();
      list.forEach(([item, n], i) => {
        const li = document.createElement("li");
        const b = document.createElement("button");
        b.textContent = "Remove";
        b.onclick = () => {
          list.splice(i, 1);
          paint();
        };
        li.append(item + " · " + n + " ", b);
        ul.append(li);
      });
      save(key, list);
      show(
        "Total · " +
          list.reduce((a, x) => a + x[1], 0).toFixed(currency ? 2 : 0),
      );
    }
    setup(
      field(label, "entry") +
        numeric(currency ? "Amount" : "Quantity", "amount", 1) +
        '<ul id="entries"></ul>',
      {
        Add: () => {
          const n = Number(val("amount"));
          if (
            !val("entry") ||
            !Number.isFinite(n) ||
            n <= 0 ||
            (!currency && !Number.isInteger(n))
          )
            return show("Enter a name and a positive value.");
          list.push([val("entry"), n]);
          paint();
          $("#entry").value = "";
        },
      },
    );
    paint();
  }
  function evaluateMath(s) {
    checkInput(s.length <= 4096, "Use an expression up to 4096 characters.");
    const tokens =
      s
        .toLowerCase()
        .match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-z]+\d*|\S/g) || [];
    let i = 0;
    function primary() {
      const t = tokens[i++];
      if (t === "-") return -power();
      if (t === "+") return power();
      if (t === "pi") return Math.PI;
      if (t === "e") return Math.E;
      if (t === "(") {
        const v = sum();
        checkInput(tokens[i++] === ")");
        return v;
      }
      if (
        ["sin", "cos", "tan", "sqrt", "log", "log10", "abs", "exp"].includes(t)
      ) {
        checkInput(tokens[i] === "(");
        return Math[t](primary());
      }
      checkInput(
        t && Number.isFinite(Number(t)),
        "Use numbers, pi, sin, cos, tan, log, sqrt and arithmetic operators.",
      );
      return Number(t);
    }
    function power() {
      let v = primary();
      if (tokens[i] === "^") {
        i++;
        v **= power();
      }
      return v;
    }
    function product() {
      let v = power();
      while (["*", "/"].includes(tokens[i]))
        v = tokens[i++] === "*" ? v * power() : v / power();
      return v;
    }
    function sum() {
      let v = product();
      while (["+", "-"].includes(tokens[i]))
        v = tokens[i++] === "+" ? v + product() : v - product();
      return v;
    }
    const n = sum();
    checkInput(
      i === tokens.length && Number.isFinite(n),
      "Invalid expression. Check operators and parentheses.",
    );
    return Number(n.toPrecision(12));
  }

  registerDaily();
}
