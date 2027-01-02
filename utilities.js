export function register(add,games){
function registerUtilities() {
  const money = (n) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(n);
  function formulaHelp173(name){
    const note={
      "EMI Calculator":"Monthly payment = P × i ÷ (1 − (1 + i)⁻ⁿ). P is principal, i is the annual percentage divided by 1,200 and n is months. With zero interest, divide principal by months.",
      "SIP Calculator":"Each deposit grows at the annual percentage divided by 1,200 per month. The first earns for the full term and the last earns for one month.",
      "GST Calculator":"Tax = base amount × GST percentage ÷ 100. Add tax to the base amount.",
      "Discount Calculator":"Savings = price × discount percentage ÷ 100. Subtract savings from the original price."
    }[name];
    return note?"<details><summary>How it works</summary>"+note+"</details>":"";
  }
  function calc(name, desc, fields, formula) {
    add("Calculators", name, desc, () =>
      setup(
        fields.map(([k, v], i) => field(k, "n" + i, v, "number")).join("")+formulaHelp173(name),
        {
          Calculate: guarded(() => {
            const nums = fields.map((_, i) => $("#n" + i).valueAsNumber);
            if (nums.some((n) => !Number.isFinite(n) || n < 0))
              throw Error("Enter non-negative numbers.");
            const answer = formula(...nums);
            if (/NaN|∞|Infinity/.test(answer))
              throw Error("Check the input range.");
            return answer;
          }),
        },
      ),
    );
  }
  const rate = ["Annual rate (%)", 9],
    months = ["Months", 60];
  function term(m) {
    if (!Number.isInteger(m) || !m || m > 1200)
      throw Error("Use 1–1200 whole months.");
  }
  calc(
    "EMI Calculator",
    "Estimate fixed monthly installments",
    [["Loan amount (₹)", 500000], rate, months],
    (p, r, m) => {
      term(m);
      const i = r / 1200,
        emi = i ? (p * i) / -Math.expm1(-m * Math.log1p(i)) : p / m;
      return (
        "Monthly EMI " +
        money(emi) +
        "\nTotal interest " +
        money(emi * m - p) +
        "\nTotal payment " +
        money(emi * m)
      );
    },
  );
  calc(
    "SIP Calculator",
    "Estimate growth with monthly deposits",
    [["Monthly deposit (₹)", 5000], ["Expected annual return (%)", 12], months],
    (p, r, m) => {
      term(m);
      const i = r / 1200;
      return (
        "Invested " +
        money(p * m) +
        "\nEstimated value " +
        money(i ? ((p * Math.expm1(m * Math.log1p(i))) / i) * (1 + i) : p * m) +
        "\nAssumes beginning-of-month deposits and monthly compounding."
      );
    },
  );
  calc(
    "GST Calculator",
    "Add GST to a base price",
    [
      ["Base amount (₹)", 1000],
      ["GST (%)", 18],
    ],
    (p, r) =>
      "GST " + money((p * r) / 100) + "\nTotal " + money(p * (1 + r / 100)),
  );
  calc(
    "Discount Calculator",
    "Find savings and sale price",
    [
      ["Original price (₹)", 1500],
      ["Discount (%)", 20],
    ],
    (p, r) =>
      r > 100
        ? "Use 0–100%."
        : "You save " +
          money((p * r) / 100) +
          "\nSale price " +
          money(p * (1 - r / 100)),
  );
  calc(
    "BMI Calculator",
    "Calculate body mass index",
    [
      ["Weight (kg)", 70],
      ["Height (cm)", 175],
    ],
    (w, h) =>
      w && h
        ? (w / (h / 100) ** 2).toFixed(2) + " kg/m²"
        : "Use positive measurements.",
  );
  add("Calculators", "Age Calculator", "Find age in completed years", () =>
    setup(field("Date of birth", "birth", "", "date"), {
      Calculate: () => {
        const d = new Date(val("birth") + "T00:00:00"),
          n = new Date();
        show(
          isNaN(d) || d > n
            ? "Select a valid birth date."
            : n.getFullYear() -
                d.getFullYear() -
                Number(
                  n.getMonth() * 32 + n.getDate() <
                    d.getMonth() * 32 + d.getDate(),
                ) +
                " years",
        );
      },
    }),
  );
  add("Developer", "XML Formatter", "Validate and indent XML", () =>
    setup(area, {
      Format: guarded(() => {
        const doc = new DOMParser().parseFromString(input(), "application/xml");
        if (doc.querySelector("parsererror"))
          throw Error("Invalid XML. Check tags and attributes.");
        function indent(node, depth) {
          if (
            !node.children.length ||
            node.getAttribute("xml:space") === "preserve" ||
            Array.from(node.childNodes).some(
              (c) =>
                c.nodeType === 4 || (c.nodeType === 3 && c.textContent.trim()),
            )
          )
            return;
          for (const c of Array.from(node.childNodes)) {
            if (c.nodeType === 3) {
              c.remove();
              continue;
            }
            node.insertBefore(
              doc.createTextNode("\n" + "  ".repeat(depth + 1)),
              c,
            );
            if (c.nodeType === 1) indent(c, depth + 1);
          }
          node.append(doc.createTextNode("\n" + "  ".repeat(depth)));
        }
        indent(doc.documentElement, 0);
        return new XMLSerializer().serializeToString(doc);
      }),
    }),
  );
  add(
    "Developer",
    "JWT Decoder",
    "Read header and payload without verifying the signature",
    () =>
      setup(area, {
        Decode: guarded(() => {
          const parts = input().trim().split(".");
          if (parts.length !== 3) throw Error("Expected three JWT segments.");
          return ["Header", "Payload"]
            .map(
              (label, i) =>
                label +
                "\n" +
                JSON.stringify(
                  JSON.parse(
                    new TextDecoder().decode(
                      Uint8Array.from(
                        atob(
                          parts[i].replaceAll("-", "+").replaceAll("_", "/"),
                        ),
                        (c) => c.charCodeAt(0),
                      ),
                    ),
                  ),
                  null,
                  2,
                ),
            )
            .join("\n\n");
        }),
      }),
  );
  add("Developer", "URL Encoder", "Encode or decode a URL component", () =>
    setup(area, {
      Encode: guarded(() => encodeURIComponent(input())),
      Decode: guarded(() => decodeURIComponent(input())),
    }),
  );
  add(
    "Developer",
    "Timestamp Converter",
    "Convert Unix seconds to local time and back",
    () => {
      setup(
        field("Unix seconds", "unix", Math.floor(Date.now() / 1000), "number") +
          field("Local time", "local", "", "datetime-local"),
        {
          "To local time": guarded(() => {
            const d = new Date($("#unix").valueAsNumber * 1000);
            $("#local").value = new Date(d - d.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 23);
            return d.toString();
          }),
          "To seconds": () =>
            show(
              val("local")
                ? new Date(val("local")).getTime() / 1000
                : "Select a date",
            ),
        },
      );
    },
  );
  add(
    "Developer",
    "Regex Tester",
    "Find matches with JavaScript patterns",
    () => {
      let worker, timer, url, debounce;
      cleanup = () => {
        clearTimeout(debounce);
        worker?.terminate();
        clearTimeout(timer);
        if (url) URL.revokeObjectURL(url);
      };
      setup(
        field("Pattern", "pattern", "[0-9]+") +
          field("Flags", "flags", "gi") +
          area,
        {
          Test: () => {
            matches.replaceChildren();
            cleanup();
            url = URL.createObjectURL(
              new Blob(
                [
                  `onmessage=({data:[pattern,flags,text]})=>{
 try{const r=new RegExp(pattern,flags);let results=[],ranges=[];
 for(const m of r.global?text.matchAll(r):[r.exec(text)]){if(!m)break;ranges.push([m.index,m[0].length]);results.push(m.index+' → '+JSON.stringify(m[0].slice(0,500)));m.slice(1,21).forEach((v,i)=>results.push('Group '+(i+1)+' = '+(v?.slice(0,200)??'unmatched')));if(results.length>=500)break}
 postMessage({ranges,message:results.join('\\n')||'No matches'})}catch(e){postMessage(e.message)}}`,
                ],
                { type: "text/javascript" },
              ),
            );
            worker = new Worker(url);
            const source=input().slice(0,50000);
            worker.onmessage = (e) => {
              cleanup();
              show(e.data.message??e.data);
              let start=0;
              for(const [at,len] of e.data.ranges||[]){
                if(at>=source.length)break;
                const mark=document.createElement("mark");
                mark.textContent=source.slice(at,at+len)||"▏";
                matches.append(source.slice(start,at),mark);
                start=at+len;
              }
              if(matches.childElementCount)matches.append(source.slice(start));
            };
            timer = setTimeout(() => {
              cleanup();
              show("Pattern timed out.");
            }, 1200);
            worker.postMessage([val("pattern"), val("flags"), input()]);
          },
        },
      );
      const matches=document.createElement("pre");
      matches.className="matches172";
      matches.setAttribute("aria-label","Matches in first 50,000 characters");
      $("#work").append(matches);
      const hints=document.createElement("details");
      hints.innerHTML="<summary>Pattern guide</summary><p>^ matches the start, $ the end, [0-9] a digit and + one or more repetitions. Parentheses capture a group. Use g for all matches, i to ignore case and m for line boundaries.</p>";
      $("#work").append(hints);
      $("#work").addEventListener("input",()=>{
        cleanup();
        matches.replaceChildren();
        debounce=setTimeout(()=>$("#work .action")?.click(),300);
      });
    },
  );
  add("Productivity", "Notes", "Autosaved on this browser", () => {
    setup(area, {
      Clear: () => {
        $("textarea").value = "";
        save("note", "");
      },
    });
    $("textarea").value = read("note", "");
    $("textarea").oninput = () => save("note", input());
  });
  add("Productivity", "To-Do List", "Track tasks on this device", () => {
    const tasks = read("todos", []);
    function paint() {
      const list = $("#tasks");
      list.replaceChildren();
      tasks.forEach((task, i) => {
        const li = document.createElement("li"),
          box = document.createElement("input"),
          del = document.createElement("button");
        box.type = "checkbox";
        box.checked = task.done;
        box.setAttribute("aria-label", "Complete " + task.name);
        box.onchange = () => {
          task.done = box.checked;
          paint();
        };
        del.textContent = "Remove";
        del.onclick = () => {
          tasks.splice(i, 1);
          paint();
        };
        li.append(box, " " + task.name + " ", del);
        list.append(li);
      });
      save("todos", tasks);
    }
    function append() {
      if (val("task")) tasks.push({ name: val("task"), done: false });
      $("#task").value = "";
      paint();
    }
    setup(field("New task", "task") + '<ul id="tasks"></ul>', { Add: append });
    $("#task").onkeydown = (e) => {
      if (e.key === "Enter") append();
    };
    paint();
  });
  for (const focus of [true, false])
    add(
      "Productivity",
      focus ? "Pomodoro" : "Countdown",
      focus ? "Alternate focus and break sessions" : "Set a timer in seconds",
      () => {
        let remaining = 0,
          end,
          id,
          work = true;
        function paint() {
          const n = Math.ceil(remaining / 1000);
          show(
            (focus ? (work ? "Focus · " : "Break · ") : "") +
              Math.floor(n / 60) +
              ":" +
              String(n % 60).padStart(2, "0"),
          );
        }
        function pause() {
          if (id) {
            remaining = Math.max(0, end - Date.now());
            clearInterval(id);
            id = null;
          }
        }
        cleanup = pause;
        function start() {
          if (id) return;
          if (!remaining)
            remaining = focus
              ? (work ? 25 : 5) * 60000
              : Number(val("seconds")) * 1000;
          if (!Number.isFinite(remaining) || remaining <= 0) {
            remaining = 0;
            return show("Enter positive seconds.");
          }
          end = Date.now() + remaining;
          paint();
          id = setInterval(() => {
            remaining = Math.max(0, end - Date.now());
            paint();
            if (!remaining) {
              pause();
              if (focus) {
                work = !work;
                start();
              } else show("Time is up!");
            }
          }, 200);
        }
        setup(
          focus
            ? "<p>25 minutes of focus, followed by a 5-minute break. Keep this page open.</p>"
            : field("Seconds", "seconds", 60, "number"),
          {
            Start: start,
            Pause: pause,
            ...(focus
              ? {
                  Skip: () => {
                    pause();
                    remaining = 0;
                    work = !work;
                    start();
                  },
                }
              : {}),
          },
        );
      },
    );
  add(
    "Utilities",
    "Unit Converter",
    "Convert length, mass, time or temperature",
    () => {
      const units = {
        Length: {
          m: 1,
          km: 1000,
          cm: 0.01,
          ft: 0.3048,
          in: 0.0254,
          mi: 1609.344,
        },
        Mass: { kg: 1, g: 0.001, lb: 0.45359237 },
        Time: { seconds: 1, minutes: 60, hours: 3600, days: 86400 },
        Temperature: { C: 1, F: 1, K: 1 },
      };
      setup(
        choice("Quantity", "quantity", Object.keys(units)) +
          field("Value", "amount", 1, "number") +
          '<div id="units"></div>',
        {
          Convert: () => {
            const u = units[val("quantity")],
              a = val("from"),
              b = val("to"),
              x = $("#amount").valueAsNumber;
            const c = a === "F" ? (x - 32) / 1.8 : a === "K" ? x - 273.15 : x;
            const result =
              u === units.Temperature
                ? b === "F"
                  ? c * 1.8 + 32
                  : b === "K"
                    ? c + 273.15
                    : c
                : (x * u[a]) / u[b];
            show(
              Number.isFinite(result)
                ? Number(result.toPrecision(12)) + " " + b
                : "Enter a value",
            );
          },
        },
      );
      $("#quantity").onchange = () => {
        const names = Object.keys(units[val("quantity")]);
        $("#units").innerHTML =
          choice("From", "from", names) + choice("To", "to", names);
        $("#to").selectedIndex = 1;
        show("");
      };
      $("#quantity").onchange();
    },
  );
  add("Text", "Text Compare", "Compare two texts line by line", () => {
    setup(
      '<div class="texts9">'+area+'<textarea id="other" aria-label="Second text" placeholder="Second text"></textarea></div><div class="diff9"></div>',
      {
        Compare: () => {
          const a = input().split("\n"),
            b = $("#other").value.split("\n"),
            out = [];
          for (let i = 0; i < Math.max(a.length, b.length); i++)
            if (a[i] !== b[i])
              out.push(
                "Line " +
                  (i + 1) +
                  "\n− " +
                  (a[i] ?? "[missing]") +
                  "\n+ " +
                  (b[i] ?? "[missing]"),
              );
          const preview = $(".diff9");
          preview.replaceChildren();
          paintChanges172(preview,a,b);
          if($("#word173").checked)wordChanges173(preview,a,b);
          position=-1;
          status.textContent=preview.querySelectorAll(".different").length/2+" changed lines in preview";
          show((Math.max(a.length,b.length)>500 ? "Preview limited to 500 lines.\n" : "")+(out.join("\n") || "Identical"));
        },
      },
    );
    let position=-1;
    const nav=document.createElement("div");
    nav.className="review173";
    nav.innerHTML='<label><input type="checkbox" id="word173"> Highlight words</label><button>Previous change</button><button>Next change</button><span role="status"></span>';
    $(".diff9").before(nav);
    const status=nav.lastChild;
    $("#word173").onchange=()=>$("#work .action").click();
    nav.querySelectorAll("button").forEach((button,i)=>button.onclick=()=>{
      const rows=[...$(".diff9").querySelectorAll(".different")].filter((_,i)=>i%2===0);
      if(!rows.length)return;
      position=(position<0?(i?0:rows.length-1):(position+(i?1:-1)+rows.length)%rows.length);
      for(const row of rows)row.classList.toggle("current173",row===rows[position]);
      rows[position].scrollIntoView({block:"center"});
      status.textContent="Change "+(position+1)+" of "+rows.length;
    });
    const boxes = [...$(".texts9").querySelectorAll("textarea")];
    boxes.forEach((el,i)=>{
      el.wrap="off";
      el.onscroll=()=>{
        boxes[1-i].scrollTop=el.scrollTop;
        boxes[1-i].scrollLeft=el.scrollLeft;
      };
      el.oninput=()=>{ status.textContent="";$(".diff9").replaceChildren(); show(""); };
    });
  },
  );
  add(
    "Utilities",
    "Spin Wheel",
    "Choose from 2–20 options, one per line",
    wheel,
  );
  add(
    "Salesforce",
    "Salesforce ID Converter",
    "Convert between 15 and 18 characters",
    () =>
      setup(field("Record ID", "sf"), {
        Convert: guarded(() => {
          const id = val("sf").trim();
          if (!/^[a-zA-Z0-9]{15}([A-Z0-5]{3})?$/.test(id))
            throw Error("Enter a 15 or 18 character Salesforce ID.");
          let suffix = "";
          for (let i = 0; i < 15; i += 5) {
            let n = 0;
            for (let j = 0; j < 5; j++)
              if (/[A-Z]/.test(id[i + j])) n += 1 << j;
            suffix += "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345"[n];
          }
          return id.length === 15
            ? id + suffix
            : id.endsWith(suffix)
              ? id.slice(0, 15)
              : "Check ID casing or suffix. Expected suffix for this casing · "+suffix;
        }),
      }),
  );
  add("Salesforce", "SOQL Builder", "Compose a query using API names", () =>
    setup(
      field("Object", "object", "Opportunity") +
        field("Fields", "fields", "Id, Name") +
        '<details><summary>Relationship fields</summary><p>For a parent record, add Account.Name or Owner.Name. For a custom lookup use the relationship API name, such as Broker__r.Name. Check the relationship in your org.</p><a href="tools/visual-soql-builder/">Build a child subquery →</a></details>'+
        field("WHERE (optional)", "where") +
        field("Limit", "limit", 100, "number"),
      {
        Build: guarded(() => {
          const names = val("fields")
            .split(",")
            .map((x) => x.trim());
          if (
            !/^[a-zA-Z]\w*$/.test(val("object")) ||
            !names.every((n) => /^[a-zA-Z]\w*(?:\.[a-zA-Z]\w*)*$/.test(n)) ||
            !/^\d+$/.test(val("limit"))
          )
            throw Error("Check API names and limit.");
          return (
            "SELECT " +
            names.join(", ") +
            " FROM " +
            val("object") +
            (val("where") ? " WHERE " + val("where") : "") +
            " LIMIT " +
            val("limit")
          );
        }),
      },
    ),
  );
  add(
    "Salesforce",
    "Apex String Generator",
    "Escape text as an Apex string literal",
    () =>
      setup(area, {
        Generate: () =>
          show(
            "'" +
              input()
                .replaceAll("\\", "\\\\")
                .replaceAll("'", "\\'")
                .replaceAll("\n", "\\n")
                .replaceAll("\t", "\\t") +
              "'",
          ),
      }),
  );
}
function wheel() {
  let timer;
  setup(area + '<center>▼</center><canvas width="320" height="320"></canvas>', {
    Spin: () => {
      const list = input()
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      if (list.length < 2 || list.length > 20)
        return show("Enter 2–20 choices.");
      const c = $("canvas"),
        ctx = c.getContext("2d"),
        arc = (2 * Math.PI) / list.length,
        index = Math.floor(Math.random() * list.length);
      ctx.translate(160, 160);
      list.forEach((s, i) => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 157, 0, arc);
        ctx.fillStyle = "hsl(" + (i * 360) / list.length + " 60% 46%)";
        ctx.fill();
        ctx.rotate(arc / 2);
        ctx.fillStyle = "white";
        ctx.font = "bold 14px Arial";
        ctx.fillText(s, 48, 4, 100);
        ctx.rotate(arc / 2);
      });
      ctx.resetTransform();
      c.style.transition = "none";
      c.style.transform = "none";
      void c.offsetWidth;
      c.style.transition = "transform 2s ease-out";
      c.style.transform =
        "rotate(" + (7.5 * Math.PI - (index + 0.5) * arc) + "rad)";
      clearTimeout(timer);
      show("Spinning…");
      timer = setTimeout(() => show(list[index]), 2000);
    },
  });
  $("textarea").value = "Pizza\nPasta\nDosa\nBiryani";
  cleanup = () => clearTimeout(timer);
}

registerUtilities();
}

// Bound per-line alignment work. Large lines retain the character preview.
function wordChanges173(preview,a,b){
  let budget=350000;
  for(let i=0;i<Math.min(500,a.length,b.length);i++){
    if(a[i]===b[i]||a[i].length+b[i].length>3000)continue;
    const words=s=>s.match(/\s+|[\p{L}\p{N}_]+|./gu)||[];
    const x=words(a[i]),y=words(b[i]),m=x.length,n=y.length;
    if(m+n>400||m*n>budget)continue;
    budget-=m*n;
    const d=Array.from({length:m+1},()=>new Uint16Array(n+1));
    for(let j=m-1;j>=0;j--)for(let k=n-1;k>=0;k--)
      d[j][k]=x[j]===y[k]?1+d[j+1][k+1]:Math.max(d[j+1][k],d[j][k+1]);
    const pair=[preview.children[2*i],preview.children[2*i+1]];
    for(const cell of pair)cell.replaceChildren((i+1)+"  ");
    let j=0,k=0;
    while(j<m||k<n){
      if(j<m&&k<n&&x[j]===y[k]){pair[0].append(x[j++]);pair[1].append(y[k++]);continue}
      const side=k===n||(j<m&&d[j+1][k]>=d[j][k+1])?0:1;
      const mark=document.createElement("mark");
      mark.textContent=side?y[k++]:x[j++];
      pair[side].append(mark);
    }
  }
}
