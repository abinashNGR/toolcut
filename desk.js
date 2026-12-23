export function register(add) {
  const fmt = (n) => {
    checkInput(Number.isFinite(n), "Check the inputs.");
    return n.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };
  function calculator(name, labels, defaults, fn) {
    add(
      "Planning",
      name,
      labels.join(" · ") + " — estimate with your own assumptions.",
      () =>
        setup(
          labels
            .map((label, i) => numeric(label, "num" + i, defaults[i]))
            .join(""),
          {
            Calculate: guarded(() =>
              fn(
                ...labels.map((_, i) => {
                  const s = val("num" + i);
                  checkInput(
                    s && Number.isFinite(+s) && +s >= 0,
                    "Use non-negative values.",
                  );
                  return +s;
                }),
              ),
            ),
          },
        ),
    );
  }
  const months = (n) => {
    checkInput(
      Number.isInteger(n) && n > 0 && n <= 1200,
      "Use 1–1200 whole months.",
    );
    return n;
  };
  const emi = (p, r, n) => {
    months(n);
    r /= 1200;
    return r ? (p * r) / -Math.expm1(-n * Math.log1p(r)) : p / n;
  };
  calculator(
    "Loan Comparison",
    ["Principal", "Rate A %", "Months A", "Rate B %", "Months B"],
    [500000, 9, 60, 8, 72],
    (p, a, b, c, d) => {
      const x = emi(p, a, b),
        y = emi(p, c, d);
      return (
        "A · monthly " +
        fmt(x) +
        " · total " +
        fmt(x * b) +
        "\nB · monthly " +
        fmt(y) +
        " · total " +
        fmt(y * d) +
        "\nDifference in total payments · " +
        fmt(Math.abs(x * b - y * d)) +
        " (fees excluded)"
      );
    },
  );
  calculator(
    "Step Up SIP Planner",
    ["Monthly deposit", "Annual increase %", "Annual return %", "Months"],
    [5000, 10, 8, 120],
    (p, g, r, n) => {
      let total = 0,
        paid = 0;
      months(n);
      for (let i = 0; i < n; i++) {
        if (i && i % 12 === 0) p *= 1 + g / 100;
        paid += p;
        total = total * (1 + r / 1200) + p;
      }
      return (
        "Contributions · " +
        fmt(paid) +
        "\nProjected value · " +
        fmt(total) +
        "\nEnd-of-month deposits, monthly compounding."
      );
    },
  );
  calculator(
    "Salary Calculator",
    [
      "Annual gross",
      "Annual bonus included",
      "Monthly deductions",
      "Monthly tax",
    ],
    [900000, 60000, 2500, 3500],
    (p, b, d, t) => {
      checkInput(p >= b);
      return (
        "Regular monthly take-home · " +
        fmt((p - b) / 12 - d - t) +
        "\nAnnual including bonus · " +
        fmt(p - 12 * (d + t))
      );
    },
  );
  calculator(
    "Loan Schedule",
    ["Principal", "Annual rate %", "Months"],
    [100000, 10, 12],
    (p, r, n) => {
      const payment = emi(p, r, n);
      return [
        "Month | Principal | Interest | Balance",
        ...Array.from({ length: n }, (_, i) => {
          const cost = (p * r) / 1200;
          p -= payment - cost;
          return [
            i + 1,
            fmt(payment - cost),
            fmt(cost),
            fmt(Math.max(0, p)),
          ].join(" | ");
        }),
      ].join("\n");
    },
  );
  calculator(
    "Inflation Planner",
    ["Cost today", "Annual inflation %", "Years"],
    [50000, 6, 10],
    (p, i, y) => "Future cost · " + fmt(p * (1 + i / 100) ** y),
  );
  calculator(
    "Recurring Deposit",
    ["Monthly saving", "Annual interest %", "Months"],
    [1000, 6, 24],
    (p, r, n) => {
      months(n);
      let total = 0;
      for (let i = 0; i < n; i++) total = (total + p) * (1 + r / 1200);
      return (
        "Maturity · " +
        fmt(total) +
        "\nInterest · " +
        fmt(total - n * p) +
        "\nStart-of-month deposits, monthly compounding."
      );
    },
  );
  calculator(
    "Emergency Fund",
    [
      "Essential monthly costs",
      "Months of cover",
      "Current reserve",
      "Monthly savings",
    ],
    [30000, 6, 90000, 5000],
    (p, n, c, s) => {
      const gap = Math.max(0, p * n - c);
      return (
        "Remaining · " +
        fmt(gap) +
        "\nMonths to target · " +
        (gap && !s ? "No savings planned" : Math.ceil(gap / (s || 1)))
      );
    },
  );
  calculator(
    "Freelance Rate",
    [
      "Annual income target",
      "Annual expenses",
      "Billable weeks",
      "Hours per week",
    ],
    [800000, 60000, 45, 30],
    (p, e, w, h) => "Hourly rate · " + fmt((p + e) / (w * h)),
  );
  calculator(
    "Rent Split",
    ["Monthly rent", "Shared bills", "People", "Days in month", "Days present"],
    [30000, 2000, 3, 30, 20],
    (r, b, p, m, d) => {
      checkInput(m > 0 && d <= m && Number.isInteger(p) && p > 0);
      return "Prorated share · " + fmt(((r + b) * d) / (m * p));
    },
  );
  calculator(
    "Data Transfer Cost",
    ["Monthly GB", "Free GB", "Rate per GB", "Fixed cost"],
    [150, 75, 2, 500],
    (g, f, r, c) => "Monthly cost · " + fmt(c + Math.max(0, g - f) * r),
  );
  add(
    "Business",
    "Quotation Generator",
    "Prepare an itemized quotation and print or save as PDF.",
    () => {
      setup(
        field("Client", "client", "Sample client") +
          numeric("Tax %", "tax", 0) +
          "<p>One line per item · description | quantity | rate</p>" +
          area,
        {
          Preview: guarded(() => {
            let total = 0;
            const rows = input()
              .trim()
              .split("\n")
              .map((line) => {
                const [name, q, r] = line.split("|");
                checkInput(
                  name && +q > 0 && r?.trim() && +r >= 0,
                  "Check quantity and rate.",
                );
                total += q * r;
                return name + " · " + q + " × " + fmt(+r) + " = " + fmt(q * r);
              });
            return [
              "QUOTATION",
              val("client"),
              ...rows,
              "Subtotal " + fmt(total),
              "Total including tax " +
                fmt(total * (1 + Number(val("tax")) / 100)),
            ].join("\n");
          }),
          Print: () => {
            document.querySelector("#work .action").click();
            window.print();
          },
        },
      );
      $("textarea").value = "Design | 4 | 1500\nReview | 1 | 500";
    },
  );
  add(
    "Productivity",
    "Kanban Board",
    "Plan tasks, move cards between columns and save locally.",
    () => {
      setup(field("New task", "task") + '<div class="lanes"></div>', {
        Add: () => {
          if (val("task")) {
            tasks.push([val("task"), 0]);
            $("#task").value = "";
            paint();
          }
        },
      });
      const tasks = read("kanban", []);
      function move(i, n) {
        if (n < 0) tasks.splice(i, 1);
        else tasks[i][1] = n;
        paint();
      }
      function paint() {
        save("kanban", tasks);
        const lanes = $(".lanes");
        lanes.replaceChildren();
        ["To do", "Doing", "Done"].forEach((title, n) => {
          const lane = document.createElement("section");
          lane.textContent = title;
          lane.ondragover = (e) => e.preventDefault();
          lane.ondrop = (e) => {
            const i = Number(
              e.dataTransfer.getData("application/x-task") || -1,
            );
            if (tasks[i]) move(i, n);
          };
          tasks.forEach(([task, state], i) => {
            if (state !== n) return;
            const row = document.createElement("p");
            row.textContent = task;
            row.draggable = true;
            row.ondragstart = (e) =>
              e.dataTransfer.setData("application/x-task", i);
            row.append(document.createElement("br"));
            for (const [label, dest] of [
              ["Back", n - 1],
              ["Next", n + 1],
              ["Delete", -1],
            ]) {
              if (dest > 2 || (label === "Back" && !n)) continue;
              const b = document.createElement("button");
              b.textContent = label;
              b.onclick = () => move(i, dest);
              row.append(b);
            }
            lane.append(row);
          });
          lanes.append(lane);
        });
      }
      paint();
    },
  );
  const text = (name, desc, sample, fn) =>
    add("Text", name, desc, () => {
      setup(area, {
        Run: guarded(() => {
          checkInput(input().trim());
          return fn(input());
        }),
      });
      $("textarea").value = sample;
    });
  text(
    "Action Item Extractor",
    "Collect TODO lines and unchecked Markdown tasks.",
    "Notes\n- [ ] Review design\nTODO: Send quote",
    (s) =>
      s
        .split("\n")
        .filter((x) => /^\s*(?:[-*]\s*\[ \]|TODO\b)/i.test(x))
        .join("\n") || "No open tasks",
  );
  text(
    "Text Redactor",
    "Mask email addresses and long digit sequences. Review before sharing.",
    "Email demo@example.org or call 1234567890",
    (s) => s.replace(/\S+@\S+\.\S+/g, "[email]").replace(/\d{7,}/g, "[number]"),
  );
  text(
    "JSON Schema Draft",
    "Infer a starter JSON Schema from one object or array.",
    '{"name":"Sample","score":1}',
    (s) => {
      function schema(x) {
        if (Array.isArray(x))
          return { type: "array", items: x.length ? schema(x[0]) : {} };
        if (x && typeof x === "object")
          return {
            type: "object",
            properties: Object.fromEntries(
              Object.entries(x).map(([k, v]) => [k, schema(v)]),
            ),
          };
        return { type: x === null ? "null" : typeof x };
      }
      return JSON.stringify(schema(JSON.parse(s)), null, 2);
    },
  );
  text(
    "Meeting Minutes",
    "Group decisions, actions and notes by line prefix.",
    "Decision: Ship Friday\nAction: Prepare tests\nReview at noon",
    (s) =>
      ["Decision", "Action", "Notes"]
        .map(
          (k) =>
            k +
            "\n" +
            s
              .split("\n")
              .filter((x) =>
                k === "Notes"
                  ? !/^(action|decision):/i.test(x)
                  : x.toLowerCase().startsWith(k.toLowerCase() + ":"),
              )
              .map((x) => "• " + x)
              .join("\n"),
        )
        .join("\n\n"),
  );
}
