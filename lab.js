const modes = [
  "JSON",
  "API",
  "SQL",
  "Regex",
  "Code",
  "Git",
  "XML",
  "Salesforce",
  "PDF",
  "Image",
  "Signature",
];
const field6 = (label, id, value = "") => {
  const l = document.createElement("label"),
    e = document.createElement("textarea");
  e.id = id;
  e.value = value;
  l.append(label, e);
  $("#inputs6").append(l);
  return e;
};
function button(label, fn) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = async () => {
    b.disabled = true;
    try {
      const r = await fn();
      if (r !== undefined && b.isConnected) show(r);
    } catch (e) {
      if (b.isConnected) show(e.message);
    } finally {
      b.disabled = false;
    }
  };
  $("#actions6").append(b);
  return b;
}
function xml(s) {
  const d = new DOMParser().parseFromString(s, "application/xml");
  if (d.querySelector("parsererror")) throw Error("Invalid XML");
  return d.documentElement;
}
function diff(a, b) {
  return (
    Array.from(new Set([...Object.keys(a), ...Object.keys(b)]))
      .filter((k) => a[k] !== b[k])
      .map((k) => k + " · " + (a[k] ?? "∅") + " → " + (b[k] ?? "∅"))
      .join("\n") || "No differences"
  );
}
function flat(v, path = "", out = Object.create(null)) {
  if (v && typeof v === "object" && Object.keys(v).length) {
    for (const [k, val] of Object.entries(v))
      flat(
        val,
        path + "/" + k.replaceAll("~", "~0").replaceAll("/", "~1"),
        out,
      );
  } else out[path || "(root)"] = JSON.stringify(v);
  return out;
}
export function lab(key) {
  const mode = modes.includes(key) ? key : "JSON";
  document.title = mode + " Studio | ToolCut";
  main.innerHTML =
    '<section class="panel lab6"><small>TOOLCUT / STUDIOS</small><h1>' +
    mode +
    ' Studio</h1><div class="deck5">' +
    modes
      .map(
        (m) =>
          '<a class="' +
          (m === mode ? "active" : "") +
          '" href="#studio/' +
          m +
          '">' +
          m +
          "</a>",
      )
      .join("") +
    '</div><div id="inputs6"></div><div id="actions6" class="deck5"></div><div id="preview6"></div><output aria-live="polite"></output></section>';
  const fields = $("#inputs6"),
    preview = $("#preview6");
  const stop = new AbortController();
  let worker, timeout, timer;
  cleanup = () => {
    stop.abort();
    worker?.terminate();
    clearTimeout(timeout);
    clearTimeout(timer);
  };
  if (["PDF", "Image", "Signature"].includes(mode)) {
    fields.setAttribute("aria-busy", "true");
    return import("./media6.js").then(({media}) => {
      if (fields.isConnected) media(mode, fields, preview, button);
    }).catch(() => {
      if (fields.isConnected) show("Studio unavailable. Check the connection and reload.");
    }).finally(() => fields.removeAttribute("aria-busy"));
  }
  if (mode === "API") {
    fields.innerHTML =
      "<p>Requests go directly to the specified URL. Browser CORS rules apply. Use a test endpoint. Credentials are never saved.</p>" +
      choice("Method", "method6", ["GET", "POST", "PUT", "PATCH", "DELETE"]) +
      field("HTTPS endpoint", "url6", "", "url") +
      field("Bearer token (optional)", "token6", "", "password");
    const headers = field6("Headers (JSON)", "headers6", "{}"),
      body = field6("Request body", "body6");
    const env=field6("Session variables (JSON, non-sensitive values only)","env18","{}");
    const resolve=text=>text.replace(/\{\{(\w+)\}\}/g,(_,k)=>{
      const data=JSON.parse(env.value);
      checkInput(data&&Object.hasOwn(data,k)&&["string","number"].includes(typeof data[k]),"Missing variable "+k);
      return String(data[k]);
    });
    const responses=document.createElement("details");
    responses.innerHTML="<summary>Session responses · last five</summary><p>Use {{name}} in the URL or body. Responses are cleared on exit.</p>";
    fields.append(responses);
    const requests = [];
    const list = document.createElement("select");
    list.setAttribute("aria-label","Requests in this session");
    list.add(new Option("Session requests · cleared on exit",""));
    fields.append(list);
    list.onchange = () => {
      const q = requests[Number(list.value)-1];
      if (!q) return;
      $("#url6").value=q.url;
      $("#method6").value=q.method;
      $("#token6").value="";
      headers.value=q.headers;
      body.value=q.body;
      show("Request restored. Check headers before sending.");
      list.selectedIndex=0;
    };
    button("Send request", async () => {
      const url = new URL(resolve(val("url6")));
      checkInput(url.protocol === "https:"&&!url.username&&!url.password, "Use HTTPS without embedded credentials.");
      const h = new Headers(JSON.parse(headers.value));
      if (val("token6")) h.set("Authorization", "Bearer " + val("token6"));
      const method = val("method6");
      if (method !== "GET" && !confirm(method + " to " + url.origin + "?"))
        return;
      const r = await fetch(url, {
        method,
        headers: h,
        body: method === "GET" ? undefined : resolve(body.value),
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.any([stop.signal, AbortSignal.timeout(20000)]),
      });
      const reader = r.body?.getReader(),
        decoder = new TextDecoder();
      let text = "";
      if (reader) {
        while (text.length < 300000) {
          const { value, done } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
        }
        await reader.cancel();
        text += decoder.decode();
      }
      try {
        text = JSON.stringify(JSON.parse(text), null, 2);
      } catch {}
      const saved=document.createElement("button");
      saved.textContent=method+" "+url.host+" · "+r.status;
      saved.onclick=()=>show(text.slice(0,300000));
      responses.append(saved);
      if(responses.children.length>7)responses.children[2].remove();
      return (
        r.status +
        " " +
        r.statusText +
        "\n" +
        [...r.headers].map((x) => x.join(": ")).join("\n") +
        "\n\n" +
        text.slice(0, 300000)
      );
    });
    button("Keep request in memory", () => {
      const url = new URL(val("url6"));
      checkInput(url.protocol === "https:" && !url.username && !url.password,"Use HTTPS without embedded credentials.");
      checkInput(requests.length < 20,"Session collection is full.");
      const method = val("method6");
      const safe = new Headers(JSON.parse(headers.value));
      const selected = Object.fromEntries([...safe].filter(([k]) => ["accept","content-type"].includes(k)));
      requests.push({url:url.href,method,body:body.value,headers:JSON.stringify(selected)});
      list.add(new Option(requests.length+" · "+method+" "+url.host,requests.length));
      return "Kept URL, body, Accept and Content-Type in this studio until exit. Credentials must be re-entered.";
    });
    return;
  }
  if (mode === "Git") {
    let branch = "main",
      heads = new Map([["main", 0]]),
      history = ["0 · Initial commit"];
    fields.innerHTML =
      field("Branch name", "branch6", "feature") +
      choice("Current branch", "head6", ["main"]) +
      choice("Merge from", "from6", ["main"]);
    function draw() {
      preview.textContent = history.join("\n");
      return [...heads].map(([k, n]) => k + " → " + n).join(" · ");
    }
    $("#head6").onchange = (e) => (branch = e.target.value);
    button("Create branch", () => {
      const k = val("branch6");
      checkInput(k && !heads.has(k), "Choose a new branch name.");
      heads.set(k, heads.get(branch));
      for (const id of ["head6", "from6"]) $("#" + id).add(new Option(k, k));
      $("#head6").value = branch = k;
      return draw();
    });
    function commit(other) {
      let i = history.length;
      history.push(
        i +
          " · " +
          branch +
          " ← " +
          heads.get(branch) +
          (other ? " + " + heads.get(other) + " (" + other + ")" : ""),
      );
      heads.set(branch, i);
      return draw();
    }
    button("Commit", () => commit());
    button("Merge", () => {
      checkInput(val("from6") !== branch, "Select another branch.");
      return commit(val("from6"));
    });
    show(draw());
    return;
  }
  if (mode === "Salesforce") return sf(fields, preview);
  const samples = {
    JSON: '{"account":{"name":"Ada","active":true}}',
    XML: "<root><item>ToolCut</item></root>",
    Regex: "[A-Z][a-z]+",
    SQL: "CREATE TABLE tools(name TEXT);\nINSERT INTO tools VALUES ('ToolCut');\nSELECT * FROM tools;",
    Code: "<h1>Hello</h1>",
  };
  const a = field6(mode === "Code" ? "HTML" : mode, "source6", samples[mode]);
  if (mode === "Code") {
    const css = field6("CSS", "style6", "h1{color:teal}"),
      js = field6("JavaScript", "script6", "");
    const live = document.createElement("input");
    live.type = "checkbox";
    const label = document.createElement("label");
    label.append(live, " Live preview");
    fields.append(label);
    const frame = document.createElement("iframe");
    frame.title = "Sandbox preview";
    frame.sandbox = "allow-scripts";
    preview.append(frame);
    const paint = () => {
      frame.srcdoc =
        "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:\"><style>" +
        css.value +
        "</style>" +
        a.value +
        "<script>" +
        js.value +
        "</script>";
    };
    fields.oninput = () => {
      clearTimeout(timer);
      if (live.checked) timer = setTimeout(paint, 350);
    };
    button("Run preview", paint);
    button("Stop preview", () => {
      clearTimeout(timer);
      live.checked = false;
      frame.srcdoc = "";
    });
    paint();
    return;
  }
  if (mode === "Regex" || mode === "SQL") {
    const b =
      mode === "Regex"
        ? field6("Test text", "against6", "Welcome to ToolCut")
        : null;
    let table = [], history;
    if (!b) {
      history = document.createElement("select");
      history.setAttribute("aria-label","SQL history");
      history.add(new Option("Recent SQL · this session",""));
      fields.append(history);
      history.onchange = () => {
        if (history.value) a.value=history.value;
        history.selectedIndex=0;
        table=[];
      };
      a.oninput=()=>table=[];
      button("Two-table example",()=>{
        if (!confirm("Replace this script with a JOIN example?")) return;
        table=[];
        a.value="CREATE TABLE teams(id INTEGER, name TEXT);\nCREATE TABLE people(name TEXT, team INTEGER);\nINSERT INTO teams VALUES (1,'Design'),(2,'Development');\nINSERT INTO people VALUES ('Ada',2),('Sam',1);\nSELECT p.name, t.name AS team FROM people p JOIN teams t ON p.team=t.id;";
      });
      button("Export CSV",()=>{
        checkInput(table.length,"Run a query with rows first.");
        const quote=v=>{
          let s=String(v??"");
          if(typeof v==="string" && /^\s*[=+@-]/.test(s)) s="'"+s;
          return '"'+s.replaceAll('"','""')+'"';
        };
        downloadBlob(new Blob([table.map(row=>row.map(quote).join(",")).join("\r\n")],{type:"text/csv"}),"results.csv");
      });
    }
    function run() {
      const script=a.value;
      table=[];
      if(history && script && history.options[1]?.value!==script){
        history.add(new Option(script.slice(0,65),script),1);
        if(history.length>21) history.remove(21);
      }
      worker?.terminate();
      clearTimeout(timeout);
      worker = new Worker(new URL("./lab-worker.js", import.meta.url));
      const active = worker;
      show("Running…");
      function done(result) {
        if (active === worker) {
          clearTimeout(timeout);
          active.terminate();
          show(result);
        }
      }
      timeout = setTimeout(
        () => done("Stopped after time limit."),
        b ? 1500 : 20000,
      );
      active.onerror = () => done("Worker unavailable. Check your connection.");
      active.onmessage = ({data}) => {
        if(active===worker && script===a.value) table=data.table||[];
        done(data.text??data);
      };
      active.postMessage([mode, a.value, b?.value]);
    }
    if (b) {
      fields.oninput = () => {
        clearTimeout(timer);
        timer = setTimeout(run, 200);
      };
      run();
    } else
      fields.insertAdjacentHTML(
        "beforeend",
        "<p>CSV exports the last nonempty result (up to 500 rows). Fresh in-memory SQLite database for every run. First use requires a connection.</p>",
      );
    $("#actions6").prepend(button("Run", run));
    return;
  }
  const b = field6("Compare with", "against6", a.value);
  const filter=document.createElement("input");
  filter.type="search";
  filter.placeholder="Filter tree · first 500 nodes";
  filter.setAttribute("aria-label","Filter tree");
  preview.before(filter);
  function searchTree(){
    for(const el of preview.querySelectorAll("details,div"))
      el.hidden=!el.textContent.toLowerCase().includes(filter.value.toLowerCase());
  }
  filter.oninput=searchTree;
  function format() {
    preview.replaceChildren();
    if (mode === "XML") {
      const root = xml(a.value);
      let remaining=500;
      function branch(el,parent){
        if(--remaining<0) return;
        const d=document.createElement("details"), label=document.createElement("summary");
        label.textContent=el.nodeName+" "+[...el.attributes].map(a=>a.name+"="+a.value).join(" ");
        d.open=true;
        d.append(label);
        parent.append(d);
        for(const child of el.childNodes){
          if(remaining<=0) break;
          if(child.nodeType===1) branch(child,d);
          else if(child.nodeValue?.trim()) d.append(document.createTextNode(child.nodeValue));
        }
      }
      branch(root,preview);
      function pretty(el, n = 0) {
        if (
          !el.children.length ||
          [...el.childNodes].some(
            (c) => c.nodeType === 3 && c.textContent.trim(),
          )
        )
          return;
        for (const child of [...el.children]) {
          el.insertBefore(
            el.ownerDocument.createTextNode("\n" + "  ".repeat(n + 1)),
            child,
          );
          pretty(child, n + 1);
        }
        el.append("\n" + "  ".repeat(n));
      }
      searchTree();
      pretty(root);
      return new XMLSerializer().serializeToString(root);
    }
    const data = JSON.parse(a.value);
    let budget = 500;
    function tree(node, k, v, parent) {
      if (--budget < 0) return;
      if (v && typeof v === "object") {
        const d = document.createElement("details"),
          s = document.createElement("summary");
        s.textContent = k + " · " + Object.keys(v).length;
        d.open = true;
        d.append(s);
        node.append(d);
        for (const [key, val] of Object.entries(v)) {
          if (budget <= 0) break;
          tree(d, key, val, v);
        }
      } else {
        const row = document.createElement("div");
        row.textContent = k + " = " + JSON.stringify(v);
        if(parent){
          const edit=document.createElement("button");
          edit.textContent="Edit";
          edit.onclick = () => {
            const value = document.createElement("input");
            value.setAttribute("aria-label","JSON value for "+k);
            value.value = JSON.stringify(v);
            const apply = document.createElement("button");
            apply.textContent = "Apply value";
            apply.onclick = () => {
              try {
                parent[k] = JSON.parse(value.value);
                a.value = JSON.stringify(data,null,2);
                filter.value = "";
                format();
                show("Updated "+k);
              } catch(e) {
                show(e.message);
                value.focus();
              }
            };
            const cancel = document.createElement("button");
            cancel.textContent = "Cancel";
            cancel.onclick = () => {
              row.replaceChildren(k+" = "+JSON.stringify(v),edit);
              edit.focus();
            };
            value.onkeydown = e => {
              if (e.key === "Enter") apply.click();
              if (e.key === "Escape") cancel.click();
            };
            row.replaceChildren(k+" = ",value,apply,cancel);
            value.select();
          };
          row.append(edit);
        }
        node.append(row);
      }
    }
    tree(preview, "Root", data);
    searchTree();
    return JSON.stringify(data, null, 2);
  }
  button("Validate and format", () => {
    a.value = format();
    return "Valid " + mode;
  });
  button("Compare", () =>
    mode === "JSON"
      ? diff(flat(JSON.parse(a.value)), flat(JSON.parse(b.value)))
      : diff(
          [...xml(a.value).outerHTML.split(/(?=<)/)],
          [...xml(b.value).outerHTML.split(/(?=<)/)],
        ),
  );
  a.oninput = () => preview.replaceChildren();
  format();
}
function sf(fields, preview) {
  fields.innerHTML = choice("Analysis", "kind6", [
    "Apex complexity",
    "SOQL review",
    "Permission sets",
    "Release packages",
    "Dependencies",
    "Test factory",
    "Deployment checklist",
    "Formula",
  ]);
  const a = field6(
      "Source or object API name",
      "source6",
      "public void execute(){ if (ready) run(); }",
    ),
    b = field6("Second XML or field API names, one per line", "against6");
  function paint() {
    preview.replaceChildren();
    if (val("kind6") !== "Formula") return;
    for (const token of a.value.split(
      /(\b[A-Z_]+\s*(?=\()|"[^"]*"|\b\d+\b)/gi,
    )) {
      const span = document.createElement(
        /^(?:\w+|"[^"]*")\s*$/.test(token) ? "mark" : "span",
      );
      span.textContent = token;
      preview.append(span);
    }
  }
  const formatButton = button("Format SOQL",()=>{
    const source=a.value.trim();
    checkInput(/^select\s/i.test(source),"Start with SELECT.");
    // Treat quoted literals as a single token, including escaped apostrophes.
    const clauses=/'(?:\\.|[^'\\])*'|\b(?:GROUP\s+BY|ORDER\s+BY|SELECT|FROM|WHERE|HAVING|LIMIT|OFFSET|AND|OR|WITH|FOR\s+UPDATE)\b|\s+|./gi;
    let depth=0, formatted="",outer="";
    for(const token of source.match(clauses)||[]){
      if(!depth)outer+=token.startsWith("'")?"?":token;
      if(token==="(") depth++;
      if(token===")") depth--;
      checkInput(depth>=0 && token!=="'","Check parentheses and string literals.");
      if(token.startsWith("'")) formatted+=token;
      else if(/^[a-z]{2}/i.test(token)){
        const indent=depth+Number(/^(and|or)$/i.test(token));
        formatted=formatted.trimEnd()+(formatted?"\n":"")+"  ".repeat(Math.min(20,indent))+token.toUpperCase().replace(/\s+/g," ");
      } else formatted+=/^\s/.test(token)?" ":token;
    }
    checkInput(!depth,"Check parentheses.");
    checkInput(/^select\s+(?!from\b).+?\s+from\s+[A-Za-z]\w*\b/is.test(outer),"Include fields and a FROM object.");
    checkInput(!/,\s*from\b|\b(?:where|and|or|limit|offset|having|order by|group by)\s*$/i.test(outer),"Complete each clause and remove trailing commas.");
    a.value=formatted;
    return formatted;
  });
  formatButton.hidden=true;
  $("#kind6").onchange=()=>{formatButton.hidden=val("kind6")!=="SOQL review";paint()};
  fields.oninput = paint;
  const analyzeButton = button("Analyze or generate", () => {
    const s = a.value.trim(),
      kind = val("kind6");
    if (kind === "Apex complexity") {
      const src = s.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'])*'/g, "");
      return (
        "Approximate decision complexity · " +
        (1 +
          (src.match(/\b(if|while|for|catch|when)\b|&&|\|\||\?(?!\.)/g) || [])
            .length) +
        "\n" +
        (src.match(/System\.debug/gi) || []).length +
        " debug calls. Review loops and database access in Apex Review."
      );
    }
    if (kind === "SOQL review")
      return (
        [
          !/\bwhere\b/i.test(s) && "Consider a selective WHERE clause.",
          /like\s+'%/i.test(s) && "Leading wildcard may require a scan.",
          /\b(offset|not in)\b|!=/i.test(s) &&
            "Review selectivity and keyset pagination.",
          !/\blimit\b/i.test(s) && "Consider limiting interactive results.",
        ]
          .filter(Boolean)
          .join("\n") || "Check the query plan in your org."
      );
    if (kind === "Permission sets" || kind === "Release packages") {
      function parse(text) {
        const root = xml(text),
          o = Object.create(null);
        checkInput(
          root.localName ===
            (kind === "Permission sets" ? "PermissionSet" : "Package"),
          "Check XML type.",
        );
        for (const el of root.children) {
          const fields = [...el.children],
            id = fields.find((x) =>
              [
                "name",
                "field",
                "object",
                "apexClass",
                "apexPage",
                "recordType",
                "application",
                "tab",
                "flow",
              ].includes(x.localName),
            );
          const key = el.localName + "/" + (id?.textContent || "");
          const value =
            fields
              .filter((x) => x !== id)
              .map((x) => x.localName + "=" + x.textContent)
              .sort()
              .join(", ") || el.textContent;
          o[key] = o[key] ? o[key] + " | " + value : value;
        }
        return o;
      }
      return diff(parse(s), parse(b.value));
    }
    if (kind === "Dependencies")
      return (
        [
          ...new Set(
            s.match(
              /\b\w+__(?:c|r|mdt)\b|\b[A-Z]\w*(?=\.\w+\s*\()|(?<=<apexClass>)[\w.]+/g,
            ) || [],
          ),
        ]
          .map((x) => "Source → " + x)
          .join("\n") || "No recognized references."
      );
    if (kind === "Formula") {
      paint();
      let n = 0;
      for (const c of s.replace(/"[^"]*"/g, "")) {
        if (c === "(") n++;
        if (c === ")" && --n < 0) break;
      }
      return n
        ? "Unbalanced parentheses"
        : "Parentheses balanced. Verify field types in Salesforce.";
    }
    if (kind === "Test factory") {
      const names = b.value.trim().split(/\s+/).filter(Boolean);
      checkInput(
        [s, ...names].every((n) => /^[a-z]\w*$/i.test(n)),
        "Use API identifiers.",
      );
      return (
        "@IsTest\npublic class TestFactory {\n  public static " +
        s +
        " buildRecord(Map<String,Object> values) {\n    " +
        s +
        " row = new " +
        s +
        "();\n" +
        names
          .map(
            (n) =>
              "    if (values.containsKey('" +
              n +
              "')) row.put('" +
              n +
              "', values.get('" +
              n +
              "'));",
          )
          .join("\n") +
        "\n    return row;\n  }\n}"
      );
    }
    return (
      s
        .split("\n")
        .map((x) => "[ ] Verify dependencies and access for " + x)
        .join("\n") +
      "\n[ ] Validate deployment\n[ ] Run relevant tests\n[ ] Confirm rollback plan\n[ ] Smoke test"
    );
  });
  $("#actions6").prepend(analyzeButton);
  fields.insertAdjacentHTML(
    "beforeend",
    '<div class="deck5"><a href="tools/salesforce-interview-lab/">Interview lab</a><a href="tools/debug-log-analyzer/">Log dashboard</a><a href="tools/log-timeline/">Timeline</a></div>',
  );
}
