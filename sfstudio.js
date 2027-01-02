import { mountCode } from "./editors.js";
import { bulkData } from "./hub.js";
export function register(add) {
  const sf = (name, desc, fn) => add("Salesforce", name, desc, fn);
  const sample =
    "public with sharing class AccountService {\n    public static void run(List<Account> rows) {\n        List<Id> keys = new List<Id>();\n        for (Account row : rows) {\n            keys.add(row.Id);\n        }\n        AuditLog.write(keys);\n    }\n}";
  sf(
    "Apex Studio",
    "Edit Apex with local completions, highlighted preview and class download.",
    () => mountCode(sample, true),
  );
  function graph(title, desc, example, parse) {
    sf(title, desc, () => {
      setup(area + '<div class="v4"><div class="diagram"></div></div>', {
        Analyze: guarded(() => {
          const target = $(".diagram");
          target.replaceChildren();
          const rows = parse(input());
          checkInput(rows.length, "No matching elements.");
          const out = [];
          if(title==="Flow Map") {
            const names=new Set(rows.map(r=>r[0]));
            const missing=[...new Set(rows.filter(r=>r.length===3 && !names.has(r[2])).map(r=>r[2]))];
            out.push(names.size+" nodes · "+rows.filter(r=>r.length===3).length+" connections");
            if(names.has("Start")){
              const edges=new Map();
              for(const [from,,to] of rows){
                if(!edges.has(from))edges.set(from,[]);
                if(to)edges.get(from).push(to);
              }
              const reachable=new Set(["Start"]);
              for(const source of reachable)for(const to of edges.get(source)||[])reachable.add(to);
              const detached=[...names].filter(n=>!reachable.has(n));
              if(detached.length)out.push("No connector path from Start · "+detached.join(", "));
            }
            const faults=rows.filter(r=>/fault/i.test(r[1]));
            if(faults.length)out.push("Fault paths · "+faults.map(([a,,b])=>a+" → "+b).join(", "));
            if(missing.length) out.push("Targets to check · "+missing.join(", "));
          }
          if(title==="Apex Dependency Map") {
            const sources=new Set([...input().matchAll(/\b(?:class|trigger)\s+(\w+)/gi)].map(m=>m[1].toLowerCase()));
            const external=[...new Set(rows.map(r=>r[1]).filter(n=>!sources.has(n.toLowerCase())))];
            out.push("Review before deployment · references outside this paste may be platform types or installed components.");
            if(external.length) out.push("External candidates · "+external.join(", "));
            for(const [a,b] of rows) if(a<b && rows.some(r=>r[0]===b && r[1]===a)) out.push("Mutual reference · "+a+" ↔ "+b);
          }
          for (const row of rows.slice(0, 200)) {
            const line = document.createElement("div");
            line.className = "graphLine";
            row.forEach((v, i) => {
              if (i) line.append(" → ");
              const el = document.createElement("span");
              el.className = "node";
              el.textContent = v;
              line.append(el);
            });
            target.append(line);
            out.push(row.join(" → "));
          }
          return (
            out.join("\n") + (rows.length > 200 ? "\nFirst 200 shown." : "")
          );
        }),
      });
      $("textarea").value = example;
      if(title==="Flow Map"){
        const diff=document.createElement("details");
        diff.innerHTML='<summary>Compare Flow XML</summary><textarea aria-label="Other Flow XML"></textarea><button>Compare Flow versions</button>';
        const other=diff.querySelector("textarea");
        other.remove();
        diff.ontoggle=()=>{
          if(diff.open)diff.firstChild.after(other);
          else other.remove();
        };
        $("#work").append(diff);
        diff.lastChild.onclick=guarded(()=>{
          function nodes(text){
            const flow=xml(text);
            checkInput(flow.localName==="Flow","Use two Flow XML documents.");
            const map=new Map();
            for(const node of flow.children){
              const key=node.localName+" "+([...node.children].find(n=>n.localName==="name")?.textContent||"");
              const value=new XMLSerializer().serializeToString(node).replace(/>\s+</g,"><");
              map.set(key,(map.get(key)||"")+value);
            }
            return map;
          }
          const a=nodes(input()),b=nodes(other.value),out=[];
          for(const key of new Set([...a.keys(),...b.keys()]))if(a.get(key)!==b.get(key))
            out.push((!a.has(key)?"Added ":!b.has(key)?"Removed ":"Changed ")+key);
          return out.join("\n")||"No node changes";
        });
      }
    });
  }
  function xml(s) {
    const doc = new DOMParser().parseFromString(s, "application/xml");
    checkInput(!doc.querySelector("parsererror"), "Invalid XML.");
    return doc.documentElement;
  }
  graph(
    "Flow Map",
    "Read named nodes, connectors, decisions and destinations in Flow XML.",
    "<Flow><start><connector><targetReference>Review</targetReference></connector></start><decisions><name>Review</name><rules><name>Good</name><connector><targetReference>Approve</targetReference></connector></rules></decisions><assignments><name>Approve</name></assignments></Flow>",
    (s) => {
      const root = xml(s);
      checkInput(root.localName === "Flow", "Paste a Flow XML document.");
      const rows = [];
      for (const el of root.children) {
        const name =
          [...el.children].find((c) => c.localName === "name")?.textContent ||
          (el.localName === "start" ? "Start" : "");
        if (!name) continue;
        const links = el.getElementsByTagNameNS("*", "targetReference");
        for (const link of links) {
          const parent = link.parentElement.parentElement;
          const route =
            parent === el
              ? link.parentElement.localName
              : [...parent.children].find((c) => c.localName === "name")
                  ?.textContent || parent.localName;
          rows.push([name, route, link.textContent]);
        }
        if (
          !links.length &&
          !["variables", "constants", "formulas"].includes(el.localName)
        )
          rows.push([name, "End"]);
      }
      return rows;
    },
  );
  graph(
    "Apex Dependency Map",
    "Scan class declarations for likely constructor and static references. Heuristic, no org lookup.",
    sample,
    (s) => {
      const rows = [];
      for (const m of s
        .replace(/\/\*[\s\S]*?\*\/|\/\/.*|'(?:\\.|[^'])*'/g, " ")
        .matchAll(
          /\b(?:class|trigger)\s+(\w+)([\s\S]*?)(?=\b(?:class|trigger)\s+\w+|$)/g,
        )) {
        const refs = new Set();
        for (const r of m[2].matchAll(
          /\b(?:new\s+|extends\s+|implements\s+)([A-Z]\w*)|(\b[A-Z]\w*)\.\w+\s*\(/g,
        ))
          refs.add(r[1] || r[2]);
        for (const x of refs)
          if (!["Set", "List", "Map", "System", m[1]].includes(x))
            rows.push([m[1], x]);
      }
      return rows;
    },
  );
  graph(
    "SOQL Relationship Map",
    "Visualize parent paths and one level of child queries.",
    "SELECT Id, Account.Name, Account.Owner.Name, (SELECT Id FROM Tasks) FROM Contact",
    (s) => {
      const children = [];
      const flat = s.replace(
        /\(\s*SELECT\s+([^()]+?)\s+FROM\s+(\w+)[^()]*\)/gi,
        (_, fields, rel) => {
          children.push(rel);
          return "";
        },
      );
      const m = flat.match(/select\s+([\s\S]+?)\s+from\s+(\w+)/i);
      checkInput(m, "Expected a SELECT query.");
      return [
        ...m[1]
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean)
          .map((x) => [m[2], ...x.split(".")]),
        ...children.map((x) => [m[2], "Child", x]),
      ];
    },
  );
  sf(
    "Execution Waterfall",
    "Plot nested method, query and DML intervals from Apex log timestamps.",
    () => {
      setup(area + '<div class="v4" id="water"></div>', {
        Analyze: guarded(() => {
          const rows = [],
            open = {};
          for (const [, t, k, op, name] of input().matchAll(
            /\((\d+)\)\|(METHOD|SOQL_EXECUTE|DML)_(BEGIN|ENTRY|END|EXIT)\|([^\n]*)/g,
          )) {
            const stack = (open[k] ??= []);
            if (op === "ENTRY" || op === "BEGIN") {
              const row = { k, name, start: +t };
              stack.push(row);
              rows.push(row);
            } else if (stack.length) stack.pop().end = +t;
          }
          const complete = rows.filter(r=>r.end>=r.start);
          const list = complete.slice(0,300),
            target = $("#water");
          target.replaceChildren();
          checkInput(list.length, "No complete events.");
          const longest=complete.reduce((a,b)=>a.end-a.start>b.end-b.start?a:b);
          const summary=document.createElement("strong");
          summary.textContent=complete.length+" complete · "+(rows.length-complete.length)+" unmatched starts · longest "+longest.k+" "+((longest.end-longest.start)/1e6).toFixed(3)+" ms"+(complete.length>300?" · first 300 shown":"");
          target.append(summary);
          const dashboard=document.createElement("section");
          dashboard.className="metrics12";
          for(const kind of ["METHOD","SOQL_EXECUTE","DML"]){
            const times=complete.filter(r=>r.k===kind).map(r=>(r.end-r.start)/1e6).sort((a,b)=>a-b);
            if(!times.length)continue;
            const tile=document.createElement("div");
            tile.textContent=kind.replace("_EXECUTE","")+" × "+times.length+" · mean "+
              (times.reduce((sum,n)=>sum+n,0)/times.length).toFixed(3)+" ms · p95 "+
              times[Math.ceil(times.length*.95)-1].toFixed(3)+" ms";
            dashboard.append(tile);
          }
          target.append(dashboard,"Elapsed intervals include nested calls.");

          const start = list[0].start,
            span = Math.max(1, ...list.map((r) => r.end - start));
          return list
            .map((r) => {
              const label =
                r.k +
                " · " +
                ((r.end - r.start) / 1e6).toFixed(3) +
                " ms · " +
                r.name;
              const line = document.createElement("p"),
                bar = document.createElement("div");
              line.textContent = label;
              bar.style.cssText =
                "height:10px;border-radius:6px;background:var(--purple);width:" +
                (100 * (r.end - r.start)) / span +
                "%;margin-left:" +
                (100 * (r.start - start)) / span +
                "%;min-width:2px";
              target.append(line, bar);
              return label;
            })
            .join("\n");
        }),
      });
      $("textarea").value =
        "10:00 (1000)|METHOD_ENTRY|Service.run\n10:00 (101000)|SOQL_EXECUTE_BEGIN|Account\n10:00 (601000)|SOQL_EXECUTE_END|1\n10:00 (801000)|METHOD_EXIT|Service.run";
    },
  );
  sf(
    "Metadata Compare",
    "Compare two XML documents by element path, attributes and text.",
    () => {
      function flatten(s) {
        const entries = new Map();
        function visit(e, key) {
          for (const a of e.attributes)
            entries.set(key + "/@" + a.name, a.value);
          if (!e.children.length) entries.set(key, e.textContent.trim());
          const counts = new Map();
          for (const c of e.children) {
            const id = [...c.children].find(
              (x) => ["fullName","field","apexClass","object","flow","name"].includes(x.localName),
            )?.textContent;
            const name = c.localName + (id ? "[" + id + "]" : ""),
              idx = (counts.get(name) || 0) + 1;
            counts.set(name, idx);
            visit(c, key + "/" + name + "[" + idx + "]");
          }
        }
        const root = xml(s);
        visit(root, root.localName);
        return entries;
      }
      setup(
        area + '<textarea aria-label="Revised XML" id="revision"></textarea><small id="diff16" role="status"></small>',
        {
          Compare: guarded(() => {
            $("#diff16").textContent="";
            const a = flatten(input()),
              b = flatten(val("revision"));
            const counts=[0,0,0];
            for(const k of new Set([...a.keys(),...b.keys()])){
              if(a.get(k)!==b.get(k))counts[!a.has(k)?0:!b.has(k)?1:2]++;
            }
            $("#diff16").textContent=counts[0]+" added · "+counts[1]+" removed · "+counts[2]+" changed";
            return (
              [...new Set([...a.keys(), ...b.keys()])]
                .filter((k) => a.get(k) !== b.get(k))
                .map(
                  (k) =>
                    k + " · " + (a.get(k) ?? "—") + " → " + (b.get(k) ?? "—"),
                )
                .join("\n") || "No changes in extracted properties."
            );
          }),
        },
      );
      $("textarea").value =
        "<CustomField><required>false</required></CustomField>";
      $("#revision").value = $("textarea").value.replace("false", "true");
    },
  );
  sf(
    "Apex Review",
    "Flag likely database work inside loops, debug statements and empty catches. Review suggestions manually.",
    () => {
      setup(area, {
        Analyze: guarded(() => {
          let depth = 0;
          const loops = [],
            issues = [];
          input()
            .split("\n")
            .forEach((line, i) => {
              const source = line.replace(/\/\/.*|'.*?'/g, "");
              if (/\b(for|while)\s*\(/.test(source)) loops.push(depth + 1);
              if (
                loops.length &&
                /(\[\s*select\b|database\.|\b(insert|update|delete|upsert)\s+\w+)/i.test(
                  source,
                )
              )
                issues.push(
                  "Line " + (i + 1) + " · Check for query or DML in loop. Collect IDs, query once and write changes in bulk.",
                );
              if (/system\.debug/i.test(source))
                issues.push("Line " + (i + 1) + " · Review debug logging.");
              if (/catch\s*\(.*\)\s*{\s*}/.test(source))
                issues.push("Line " + (i + 1) + " · Handle the exception.");
              depth +=
                (source.match(/{/g) || []).length -
                (source.match(/}/g) || []).length;
              while (loops.length && depth < loops.at(-1)) loops.pop();
            });
          return issues.join("\n") || "No matches in these three checks.";
        }),
      });
      $("textarea").value = sample.replace("keys.add(row.Id);", "update row;");
    },
  );
  sf(
    "Record Factory",
    "Repeat a sample object with numbered values in one Apex insert. Use {i} for the row number.",
    () => {
      setup(
        field("Object", "objectName", "Account") +
          numeric("Records", "records", 5) +
          area,
        {
          Generate: guarded(() => {
            const api = (s) => {
              checkInput(/^[A-Za-z]\w*$/.test(s), "Invalid API name.");
              return s;
            };
            return bulkData(
              api(val("objectName")),
              Array.from({ length: integer("records", 1, 200) }, (_, i) =>
                JSON.parse(input().replaceAll("{i}", String(i + 1))),
              ),
              api,
              (s) =>
                s
                  .replaceAll("\\", "\\\\")
                  .replaceAll("'", "\\'")
                  .replaceAll("\n", "\\n"),
            );
          }),
        },
      );
      $("textarea").value = '{"Name":"Sample {i}"}';
    },
  );
  sf(
    "Salesforce Interview Lab",
    "Practise scenarios, reveal model answers and mark topics for review.",
    () => {
      const cards = [
        [
          "How would you process a million records?",
          "Batch Apex with a selective query, bounded scopes, partial error handling and monitoring.",
        ],
        [
          "How can two unrelated LWCs communicate?",
          "Use Lightning Message Service. Subscribe and clean up within the component lifecycle.",
        ],
        [
          "What makes integration retries safe?",
          "Use idempotency keys, persistent request state, bounded retries and reconciliation.",
        ],
        [
          "How do you avoid trigger recursion?",
          "Compare old and new values and track processed records per operation when needed.",
        ],
        [
          "How do you protect field access?",
          "Use user mode where appropriate or strip inaccessible fields. Sharing alone does not cover field access.",
        ],
        [
          "How do you keep DML out of loops?",
          "Collect records in a list, perform one DML operation and handle per-record results.",
        ],
      ];
      let i = 0;
      const marked = new Set();
      function paint() {
        show(
          i +
            1 +
            " / " +
            cards.length +
            " · " +
            cards[i][0] +
            "\nMarked for review · " +
            [...marked].join(", "),
        );
      }
      setup("", {
        Reveal: () => show(cards[i].join("\n\n")),
        Next: () => {
          i = (i + 1) % cards.length;
          paint();
        },
        "Toggle review": () => {
          if (marked.has(i + 1)) marked.delete(i + 1);
          else marked.add(i + 1);
          paint();
        },
      });
      paint();
    },
  );
}
