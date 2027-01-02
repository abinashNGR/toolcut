export function register(add, games) {
  function registerHub() {
    const sf = (name, desc, init) => add("Salesforce", name, desc, init);
    const transform = (name, desc, fn) =>
      sf(name, desc, () =>
        setup(area, {
          Generate: guarded(() => {
            checkInput(input().trim(), "Enter a value first.");
            return fn(input().trim());
          }),
        }),
      );
    const api = (s) => {
      checkInput(/^[A-Za-z][\w]*$/.test(s), "Use a valid API name.");
      return s;
    };
    const column = (s) => s.split(".").map(api).join(".");
    const fields = (s) => s.split(/[,\n]/).map((t) => column(t.trim()));
    const obj = field("Object API name", "object", "Opportunity");
    const escape = (s) =>
      s.replaceAll("\\", "\\\\").replaceAll("'", "\\'").replaceAll("\n", "\\n");
    sf(
      "Visual SOQL Builder",
      "Select fields, add filters and sort results. Generates a query without connecting to an org.",
      () => {
        const presets = {
          Opportunity: ["Id", "Name", "StageName", "Amount", "CloseDate", "Account.Name", "Owner.Name"],
          Account: ["Id", "Name", "Industry", "Phone"],
          Contact: ["Id", "FirstName", "LastName", "Email", "Account.Name"],
          Case: ["Id", "CaseNumber", "Subject", "Status"],
          Lead: ["Id","Name","Company","Status","Owner.Name"],
          Task: ["Id","Subject","Status","ActivityDate","Owner.Name"],
          User: ["Id","Name","Username","IsActive","Profile.Name"],
          Custom: [],
        };
        setup(
          choice("Choose object", "preset", Object.keys(presets)) +
            obj +
            '<div id="checks"></div>' +
            field("Additional fields", "fields") +
            "<details><summary>Relationships and grouping</summary>" +
            field("Child relationship", "child") +
            field("Child fields", "childFields", "Id") +
            field("Nested child relationship","grand17")+
            field("Nested fields","grandFields17","Id")+
            field("Child limit (optional)","limit17","","number")+
            field("Group by (adds count)", "groupBy") +
            '</details><div id="conditions"></div>' +
            choice("Match filters","match12",["All","Any"]) +
            field("Order by field", "order") +
            choice("Direction", "direction", ["ASC", "DESC"]) +
            numeric("Limit", "max", 100),
          {
            "Add filter": () => {
              const n = Number($("#conditions").dataset.next || 0);
              $("#conditions").dataset.next = n + 1;
              const row = document.createElement("div");
              row.innerHTML =
                field("Field", "column" + n) +
                choice("Operation", "op" + n, ["=", "!=", "LIKE", ">", "<", ">=", "<="]) +
                field("Value", "value" + n) +
                choice("Value type", "kind" + n, [
                  "String",
                  "Number",
                  "Boolean",
                  "Date literal",
                  "Null",
                ]);
              const remove = document.createElement("button");
              remove.textContent = "Remove filter";
              remove.onclick = () => row.remove();
              row.append(remove);
              $("#conditions").append(row);
            },
            Build: guarded(() => {
              const names = Array.from(
                document.querySelectorAll("#checks input:checked"),
                (x) => x.value,
              );
              if (val("fields")) names.push(...fields(val("fields")));
              const group = val("groupBy");
              if (group) {
                checkInput(
                  !val("child"),
                  "Do not combine child queries and grouping.",
                );
                names.splice(
                  0,
                  names.length,
                  ...fields(group),
                  "COUNT(Id) totalRecords",
                );
              }
              checkInput(val("child")||(!val("grand17")&&!val("limit17")),"Enter the parent child relationship first.");
              if (val("child"))
                names.push(
                  "(SELECT " +
                    fields(val("childFields")).join(", ") +
                    (val("grand17")?", (SELECT "+fields(val("grandFields17")).join(", ")+" FROM "+api(val("grand17"))+")":"") +
                    " FROM " +
                    api(val("child")) +
                    (val("limit17")?" LIMIT "+integer("limit17",1,50000):"") +
                    ")",
                );
              checkInput(names.length, "Select a field.");
              const filters = Array.from($("#conditions").children, (row) => {
                const i = row.querySelector("input").id.slice(6);
                const value = val("value" + i),
                  type = val("kind" + i);
                const op = val("op" + i);
                checkInput(
                  op !== "LIKE" || type === "String",
                  "LIKE requires a string value.",
                );
                checkInput(
                  !["Boolean", "Null"].includes(type) ||
                    ["=", "!="].includes(op),
                  "Use = or != for Boolean and Null values.",
                );
                if (type === "Date literal")
                  checkInput(
                    /^(TODAY|YESTERDAY|TOMORROW|(?:LAST|THIS|NEXT)_(?:WEEK|MONTH|QUARTER|YEAR)|(?:LAST|NEXT)_N_(?:DAYS|WEEKS|MONTHS|QUARTERS|YEARS):[1-9]\d*)$/i.test(
                      value,
                    ),
                    "Use TODAY, LAST_MONTH or LAST_N_MONTHS:3.",
                  );
                if (type === "Number")
                  checkInput(
                    /^-?\d+(\.\d+)?$/.test(value),
                    "Use a numeric value.",
                  );
                if (type === "Boolean")
                  checkInput(
                    /^(true|false)$/i.test(value),
                    "Enter true or false.",
                  );
                return (
                  column(val("column" + i)) +
                  " " +
                  val("op" + i) +
                  " " +
                  (type === "Null"
                    ? "null"
                    : type === "String"
                      ? "'" + escape(value) + "'"
                      : value)
                );
              });
              return (
                "SELECT " +
                [...new Set(names)].join(", ") +
                "\nFROM " +
                api(val("object")) +
                (filters.length ? "\nWHERE " + filters.join(val("match12")==="Any"?"\nOR ":"\nAND ") : "") +
                (group ? "\nGROUP BY " + fields(group).join(", ") : "") +
                (val("order")
                  ? "\nORDER BY " +
                    column(val("order")) +
                    " " +
                    val("direction")
                  : "") +
                "\nLIMIT " +
                integer("max", 1, 50000)
              );
            }),
          },
        );
        $("#preset").onchange = () => {
          $("#object").value = val("preset") === "Custom" ? "" : val("preset");
          $("#checks").innerHTML = presets[val("preset")]
            .map(
              (x) =>
                '<label><input type="checkbox" value="' +
                x +
                '" checked>' +
                x +
                "</label>",
            )
            .join("");
        };
        $("#preset").onchange();
      },
    );
    sf(
      "JSON to Apex",
      "Infer fields across nested objects and arrays. Review renamed keys before deserialization.",
      () => {
        const generate=()=>{
          const type=val("wrapper9");
          checkInput(/^[A-Z][A-Za-z0-9]{0,39}$/.test(type),"Use a class name beginning with an uppercase letter (up to 40 characters).");
          return inferWrapper(JSON.parse(input()),type);
        };
        setup(field("Wrapper class", "wrapper9", "ResponseWrapper")+area,{
          Generate:guarded(generate),
          "Download Apex class":guarded(()=>{
            const code=generate();
            downloadBlob(new Blob([code]),val("wrapper9")+".cls");
            return code;
          })
        });
      },
    );
    sf(
      "Apex Test Data Generator",
      "Build sample records from JSON field values. Review required fields in your org.",
      () => {
        setup(obj + area, {
          Generate: guarded(() => {
            const name = api(val("object")),
              data = JSON.parse(input());
            return bulkData(name, data, api, escape);
          }),
          "Extract field API names":guarded(()=>{
            const data=JSON.parse(input()),rows=Array.isArray(data)?data:[data];
            const names=new Set();
            for(const row of rows){
              checkInput(row&&typeof row==="object"&&!Array.isArray(row),"Provide records as JSON objects.");
              for(const key of Object.keys(row))if(key!=="attributes")names.add(api(key));
            }
            return [...names].join(", ");
          }),
        });
        $("textarea").value =
          '{"Name":"Test loan","StageName":"Prospecting","CloseDate":"2027-01-01"}';
      },
    );
    transform(
      "Debug Log Analyzer",
      "Count Apex events and review resource summaries and failures.",
      (s) => {
        const events = new Map(),
          alerts = [], peaks=new Map(),queries=new Map(),timeline=[];
        const transactions=[];
        let current;
        for (const l of s.split("\n")) {
          const event=l.split("|")[1];
          if(event==="EXECUTION_STARTED"||!current) {
            if(event)transactions.push(current={queries:0,writes:0,errors:0});
          }
          if(event==="SOQL_EXECUTE_BEGIN")current.queries++;
          if(event==="DML_BEGIN")current.writes++;
          if(event==="EXCEPTION_THROWN"||event==="FATAL_ERROR")current.errors++;
          if(event==="EXECUTION_FINISHED")current=null;
          const metric=l.match(/^\s*([^:]+):\s*([\d,]+)\s+out of\s+([\d,]+)/i);
          if(metric){
            const used=Number(metric[2].replaceAll(",","")),limit=Number(metric[3].replaceAll(",",""));
            if(limit>0 && used/limit>=.8){
              peaks.set(metric[1],Math.max(peaks.get(metric[1])||0,used/limit));
              if(timeline.length<100)timeline.push((used>=limit?"Limit reached":"Warning")+" · "+metric[1]+" · "+used+"/"+limit);
            }
          }
          const e = l.split("|")[1];
          if(e==="SOQL_EXECUTE_BEGIN"){
            const query=l.match(/\bSELECT\s+.+/i)?.[0].trim();
            if(query)queries.set(query,(queries.get(query)||0)+1);
          }
          if(e && timeline.length<100 && /^(SOQL_EXECUTE|DML|CODE_UNIT|EXCEPTION|FATAL_ERROR)/.test(e))
            timeline.push(l.split("|",1)[0]+" · "+e);
          if (e) events.set(e, (events.get(e) || 0) + 1);
          if (
            /FATAL_ERROR|EXCEPTION_THROWN|Number of |CPU time|heap size|LIMIT_USAGE_FOR_NS/i.test(
              l,
            )
          )
            alerts.push(l.trim());
        }
        return (
          [...events]
            .sort((a, b) => b[1] - a[1])
            .map(([k, v]) => k + " × " + v)
            .join("\n") +
          (transactions.length?"\n\nTransactions · first 100\n"+transactions.slice(0,100).map((t,i)=>"#"+(i+1)+" · SOQL "+t.queries+" · DML "+t.writes+" · exceptions "+t.errors).join("\n"):"")+
          (peaks.size ? "\n\nHigh usage (peak)\n"+[...peaks].map(([name,p])=>name+" · "+(p*100).toFixed(1)+"%").join("\n") : "")+
          "\n\nLimits and exceptions\n" +
          (alerts.join("\n") || "No matching lines.")+
          (timeline.length?"\n\nTimeline · first 100 events\n"+timeline.join("\n"):"")+
          (queries.size?"\n\nRepeated queries (exact text)\n"+([...queries].filter(([,n])=>n>1).map(([q,n])=>n+" × "+q).join("\n")||"None"):"")
        );
      },
    );
    transform(
      "ID Prefix Finder",
      "Look up common standard object prefixes. Custom prefixes depend on the org.",
      (s) =>
        s
          .split(/\s+/)
          .map(
            (id) =>
              id.slice(0, 3) +
              " · " +
              ({
                "001": "Account",
                "003": "Contact",
                "005": "User",
                "006": "Opportunity",
                "00Q": "Lead",
                500: "Case",
                "00T": "Task",
                "00U": "Event",
                701: "Campaign",
                "00G": "Group",
                "01t": "Product2",
                800: "Contract",
                "069": "ContentDocument",
                "068": "ContentVersion",
                "00O": "Report",
                "01p": "ApexClass",
              }[id.slice(0, 3)] || "Unknown · check your org"),
          )
          .join("\n"),
    );
    sf(
      "Package XML Generator",
      "Enter one metadata type and member per line, separated by a colon.",
      () => {
        setup(
          field("API version", "version", "62.0") +
            choice("Metadata type", "metaKind", [
              "ApexClass",
              "ApexTrigger",
              "CustomObject",
              "CustomField",
              "LightningComponentBundle",
              "Flow",
              "PermissionSet",
            ]) +
            field("Member", "member") +
            area,
          {
            "Add member": () => {
              if (val("member"))
                $("textarea").value +=
                  ($("textarea").value ? "\n" : "") +
                  val("metaKind") +
                  ":" +
                  val("member");
            },
            "Download XML": () => {
              $("#work .action:last-child").click();
              const xml = $("output").textContent;
              if (xml.startsWith("<?xml"))
                downloadBlob(
                  new Blob([xml], { type: "application/xml" }),
                  "package.xml",
                );
            },
            Generate: guarded(() => {
              const m = new Map();
              checkInput(
                /^\d+\.0$/.test(val("version")),
                "Use a version like 62.0.",
              );
              for (const line of input().trim().split("\n")) {
                const [kind, x] = line.split(":").map((t) => t.trim());
                checkInput(kind && x, "Use ApexClass:MyClass");
                api(kind);
                if (!m.has(kind)) m.set(kind, new Set());
                m.get(kind).add(x);
              }
              return (
                '<?xml version="1.0" encoding="UTF-8"?>\n<Package xmlns="http://soap.sforce.com/2006/04/metadata">\n' +
                [...m]
                  .map(
                    ([kind, list]) =>
                      "  <types>\n" +
                      [...list]
                        .map((x) => "    <members>" + xmlSafe(x) + "</members>")
                        .join("\n") +
                      "\n    <name>" +
                      kind +
                      "</name>\n  </types>",
                  )
                  .join("\n") +
                "\n  <version>" +
                val("version") +
                "</version>\n</Package>"
              );
            }),
          },
        );
        $("textarea").value =
          "ApexClass:ApprovalUtility\nCustomField:Opportunity.Stage__c";
      },
    );
    transform(
      "Formula Formatter",
      "Indent nested function arguments while preserving quoted strings.",
      (s) => {
        let depth = 0,
          out = "";
        for (const [token] of s.matchAll(
          /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^]/g,
        )) {
          if (token === "(") {
            out += "(\n" + "  ".repeat(++depth);
          } else if (token === ")") {
            checkInput(depth > 0, "Unmatched parenthesis.");
            out += "\n" + "  ".repeat(--depth) + ")";
          } else if (token === ",") out += ",\n" + "  ".repeat(depth);
          else out += token;
        }
        checkInput(depth === 0, "Unmatched parenthesis.");
        return out;
      },
    );
    sf(
      "LWC Starter",
      "Generate JavaScript, HTML and metadata for a record-page component.",
      () => {
        setup(field("Component name","component","loanSummary")+
          field("Card title","title9","Record")+
          field("Preview record ID","record9","001000000000001")+
          '<label>Card content<textarea id="body9">Record ID · {recordId}</textarea></label>'+
          '<small>Local template mockup with a sample record ID. Salesforce services and JavaScript do not run here.</small>'+
          '<section class="sample9"><strong></strong><p></p></section>', {
          "Download ZIP": runAsync(async () => {
            $("#work .action:last-child").click();
            const text = $("output").textContent,
              name = val("component");
            checkInput(text.startsWith(name + ".js\n"), text);
            const Zip = await library("JSZip", "zip"),
              zip = new Zip();
            for (const part of text.split(
              /\n\n(?=\w+\.(?:html|js-meta.xml)\n)/,
            )) {
              const i = part.indexOf("\n");
              zip.file(name + "/" + part.slice(0, i), part.slice(i + 1));
            }
            downloadBlob(
              await zip.generateAsync({ type: "blob" }),
              name + ".zip",
            );
            return text;
          }),
          Generate: guarded(() => {
            const name = api(val("component"));
            const title=val("title9"), content=val("body9");
            checkInput(title && content && !/[{}]/.test(title+content.replaceAll("{recordId}","")), "Provide a title and body. Only {recordId} is supported in the body.");
            const encode=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
            checkInput(
              /^[a-z][a-zA-Z0-9]*$/.test(name),
              "Use lower camel case.",
            );
            return (
              name +
              '.js\nimport { LightningElement, api } from "lwc";\nexport default class ' +
              name[0].toUpperCase() +
              name.slice(1) +
              " extends LightningElement {\n    @api recordId;\n}\n\n" +
              name +
              '.html\n<template>\n    <lightning-card title="' + encode(title) + '">' + encode(content) + '</lightning-card>\n</template>\n\n' +
              name +
              '.js-meta.xml\n<?xml version="1.0" encoding="UTF-8"?>\n<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">\n    <apiVersion>62.0</apiVersion>\n    <isExposed>true</isExposed>\n    <targets><target>lightning__RecordPage</target></targets>\n</LightningComponentBundle>'
            );
          }),
        });
        const paint=()=>{
          $(".sample9 strong").textContent=val("title9");
          $(".sample9 p").textContent=val("body9").replaceAll("{recordId}",()=>val("record9"));
        };
        $("#work").addEventListener("input",paint);
        paint();
      },
    );
    sf(
      "Apex Formatter",
      "Indent Apex blocks while ignoring braces in strings and comments.",
      ()=>setup(choice("Indentation","indent17",["4 spaces","2 spaces","Tab"])+area,{
        Generate:guarded(()=>{checkInput(input().trim(),"Enter Apex code.");return formatApex(input(),["    ","  ","\t"][$("#indent17").selectedIndex])})
      }),
    );
    sf(
      "Record URL Builder",
      "Create a Lightning record link from a domain and an ID.",
      () =>
        setup(
          field("Lightning host", "host", "example.lightning.force.com") +
            obj +
            field("Record ID", "rid"),
          {
            Build: guarded(() => {
              checkInput(
                /^[a-z0-9.-]+\.lightning\.force\.com$/i.test(val("host")) &&
                  /^[a-z0-9]{15}([a-z0-9]{3})?$/i.test(val("rid")),
                "Check the host and record ID.",
              );
              return (
                "https://" +
                val("host") +
                "/lightning/r/" +
                api(val("object")) +
                "/" +
                val("rid") +
                "/view"
              );
            }),
          },
        ),
    );
    transform(
      "Bulk ID Converter",
      "Convert Salesforce 15-character IDs to 18 characters, one per line.",
      (s) =>
        s
          .split(/\s+/)
          .map((id) => {
            if (!/^[a-zA-Z0-9]{15}$/.test(id)) return id + " · invalid input";
            return (
              id +
              id
                .match(/.{5}/g)
                .map(
                  (group) =>
                    "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345"[
                      [...group].reduce(
                        (sum, c, i) => sum + (/[A-Z]/.test(c) ? 1 << i : 0),
                        0,
                      )
                    ],
                )
                .join("")
            );
          })
          .join("\n"),
    );
    sf(
      "Deployment Checklist",
      "Track pre-deployment and post-deployment checks on this device.",
      () =>
        checklist("deploy", [
          "Review dependencies",
          "Review access settings",
          "Validate deployment",
          "Run Apex tests",
          "Prepare rollback",
          "Deploy changes",
          "Check active flows",
          "Smoke test integrations",
          "Monitor failures",
        ]),
    );
  }

  registerHub();
}

export function inferWrapper(root, className = "ResponseWrapper") {
  if (!root || typeof root !== "object")
    throw Error("Use an object or an array.");
  const declarations = [],
    usedTypes = new Set([className.toLowerCase()]);
  const reserved = new Set(
    "abstract activate and any array as asc assert autoconvert begin bigdecimal blob boolean break bulk by byte case cast catch char class collect commit const continue convert currency date datetime decimal default delete desc do double else end enum exception exit export extends false final finally float for from future get global goto group having if implements import in insert instanceof int integer interface into join limit long loop map merge new not null number object of on or order outer override package parallel private protected public retrieve return rollback select set short static string super switch testmethod then this throw time transaction transient trigger true try undelete update upsert using virtual void webservice when where while without with sharing valueof".split(
      " ",
    ),
  );
  if(reserved.has(className.toLowerCase())) throw Error("Choose a non-reserved Apex class name.");
  function unique(raw, used) {
    let base =
      raw
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 32) || "field";
    if (!/^[A-Za-z]/.test(base) || reserved.has(base.toLowerCase()))
      base = "json_" + base;
    let candidate = base,
      index = 1;
    while (used.has(candidate.toLowerCase())) candidate = base + "_" + ++index;
    used.add(candidate.toLowerCase());
    return candidate;
  }
  function infer(values, hint) {
    const present = values.filter((x) => x != null),
      kinds = new Set(
        present.map((x) => (Array.isArray(x) ? "list" : typeof x)),
      );
    if (kinds.size !== 1) return "Object";
    const kind = [...kinds][0];
    if (kind === "list") return "List<" + infer(present.flat(), hint) + ">";
    if (kind !== "object")
      return { number: "Decimal", boolean: "Boolean", string: "String" }[kind];
    const type = unique(
      hint.charAt(0).toUpperCase() + hint.slice(1) + "Item",
      usedTypes,
    );
    declarations.push(
      "    public class " +
        type +
        " {\n" +
        properties(present, "        ") +
        "\n    }",
    );
    return type;
  }
  function properties(rows, indent) {
    const fields = new Map(),
      used = new Set();
    for (const row of rows)
      for (const [key, v] of Object.entries(row)) {
        if (!fields.has(key)) fields.set(key, []);
        fields.get(key).push(v);
      }
    return Array.from(fields, ([raw, values]) => {
      const name = unique(raw, used),
        type = infer(values, name);
      return (
        indent +
        "public " +
        type +
        " " +
        name +
        ";" +
        (values.length<rows.length?" // Missing in some sample records":"")+
        (name === raw
          ? ""
          : " // Map JSON key " +
            JSON.stringify(raw).replace(/[\u2028\u2029]/g, " "))
      );
    }).join("\n");
  }
  const body = Array.isArray(root)
    ? "    // Deserialize the root list separately.\n    public " +
      infer([root], "row") +
      " rows;"
    : properties([root], "    ");
  return (
    "public class "+className+" {\n" +
    body +
    "\n" +
    declarations.join("\n") +
    "\n}"
  );
}
export function bulkData(name, data, api, escape) {
  const rows = Array.isArray(data) ? data : [data];
  if (!rows.length) throw Error("Provide at least one record.");
  const records = rows.map((row) => {
    if (!row || Array.isArray(row) || typeof row !== "object")
      throw Error("Expected flat JSON objects.");
    const fields = Object.entries(row).map(([key, value]) => {
      if (value !== null && typeof value === "object")
        throw Error("Use scalar field values.");
      const literal =
        typeof value !== "string"
          ? String(value)
          : /Date$/.test(key) && /^\d{4}-\d\d-\d\d$/.test(value)
            ? "Date.valueOf('" + value + "')"
            : "'" +
              escape(value).replaceAll("\r", "\\r").replaceAll("\t", "\\t") +
              "'";
      return "        " + api(key) + " = " + literal;
    });
    return "    new " + name + "(\n" + fields.join(",\n") + "\n    )";
  });
  return (
    "List<" +
    name +
    "> records = new List<" +
    name +
    "> {\n" +
    records.join(",\n") +
    "\n};\ninsert records;"
  );
}

export function formatApex(s,indent="    ") {
        let n = 0,
          comment = false;
        return s
          .split("\n")
          .map((line) => {
            let code = "";
            for (let i = 0; i < line.length; i++) {
              if (comment) {
                if (line.startsWith("*/", i)) {
                  comment = false;
                  i++;
                }
                continue;
              }
              if (line.startsWith("//", i)) break;
              if (line.startsWith("/*", i)) {
                comment = true;
                i++;
                continue;
              }
              if (line[i] === "'") {
                while (++i < line.length) {
                  if (line[i] === "\\") i++;
                  else if (line[i] === "'") break;
                }
                continue;
              }
              code += line[i];
            }
            const result =
              indent.repeat(
                Math.max(0, n - Number(code.trim().startsWith("}"))),
              ) + line.trim();
            n = Math.max(
              0,
              n +
                (code.match(/{/g) || []).length -
                (code.match(/}/g) || []).length,
            );
            return result;
          })
          .join("\n");
      }
