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
  const fields = (s) => s.split(/[,\n]/).map((t) => api(t.trim()));
  const obj = field("Object API name", "object", "Opportunity");
  const escape = (s) =>
    s.replaceAll("\\", "\\\\").replaceAll("'", "\\'").replaceAll("\n", "\\n");
  sf(
    "Visual SOQL Builder",
    "Select fields, add filters and sort results. Generates a query without connecting to an org.",
    () => {
      const presets = {
        Opportunity: ["Id", "Name", "StageName", "Amount", "CloseDate"],
        Account: ["Id", "Name", "Industry", "Phone"],
        Contact: ["Id", "FirstName", "LastName", "Email"],
        Case: ["Id", "CaseNumber", "Subject", "Status"],
        Custom: [],
      };
      setup(
        choice("Choose object", "preset", Object.keys(presets)) +
          obj +
          '<div id="checks"></div>' +
          field("Additional fields", "fields") +
          '<div id="conditions"></div>' +
          field("Order by field", "order") +
          choice("Direction", "direction", ["ASC", "DESC"]) +
          numeric("Limit", "max", 100),
        {
          "Add filter": () => {
            const n = $("#conditions").childElementCount;
            const row = document.createElement("div");
            row.innerHTML =
              field("Field", "column" + n) +
              choice("Operation", "op" + n, ["=", "!=", "LIKE", ">", "<"]) +
              field("Value", "value" + n) +
              choice("Value type", "kind" + n, ["String", "Number", "Boolean"]);
            $("#conditions").append(row);
          },
          Build: guarded(() => {
            const names = Array.from(
              document.querySelectorAll("#checks input:checked"),
              (x) => x.value,
            );
            if (val("fields")) names.push(...fields(val("fields")));
            checkInput(names.length, "Select a field.");
            const filters = Array.from($("#conditions").children, (_, i) => {
              const value = val("value" + i),
                type = val("kind" + i);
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
                api(val("column" + i)) +
                " " +
                val("op" + i) +
                " " +
                (type === "String" ? "'" + escape(value) + "'" : value)
              );
            });
            return (
              "SELECT " +
              [...new Set(names)].join(", ") +
              "\nFROM " +
              api(val("object")) +
              (filters.length ? "\nWHERE " + filters.join("\nAND ") : "") +
              (val("order")
                ? "\nORDER BY " + api(val("order")) + " " + val("direction")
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
  transform(
    "JSON to Apex",
    "Generate a wrapper class from an object. Arrays use the first element to infer types.",
    (s) => {
      const obj = JSON.parse(s);
      checkInput(
        obj && typeof obj === "object" && !Array.isArray(obj),
        "Enter a JSON object.",
      );
      const classes = [];
      let next = 1;
      function convert(v) {
        if (v === null) return "Object";
        if (Array.isArray(v)) return "List<" + convert(v[0] ?? null) + ">";
        if (typeof v === "object") {
          const name = "Part" + next++;
          classes.push(
            "    public class " +
              name +
              " {\n" +
              props(v, "        ") +
              "\n    }",
          );
          return name;
        }
        return { string: "String", number: "Decimal", boolean: "Boolean" }[
          typeof v
        ];
      }
      function props(o, indent) {
        return Object.entries(o)
          .map(([k, v]) => indent + "public " + convert(v) + " " + api(k) + ";")
          .join("\n");
      }
      const body = props(obj, "    ");
      return (
        "public class ResponseWrapper {\n" +
        body +
        "\n" +
        classes.join("\n") +
        "\n}"
      );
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
          return (Array.isArray(data) ? data : [data])
            .map(
              (r, i) =>
                name +
                " record" +
                i +
                " = new " +
                name +
                "(\n" +
                Object.entries(r)
                  .map(([k, v]) => {
                    checkInput(
                      v === null || typeof v !== "object",
                      "Use scalar field values.",
                    );
                    return (
                      "    " +
                      api(k) +
                      " = " +
                      (typeof v === "string" &&
                      /Date$/.test(k) &&
                      /^\d{4}-\d{2}-\d{2}$/.test(v)
                        ? "Date.valueOf('" + v + "')"
                        : typeof v === "string"
                          ? "'" + escape(v) + "'"
                          : String(v))
                    );
                  })
                  .join(",\n") +
                "\n);\ninsert record" +
                i +
                ";",
            )
            .join("\n");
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
        alerts = [];
      for (const l of s.split("\n")) {
        const e = l.split("|")[1];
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
        "\n\nLimits and exceptions\n" +
        (alerts.join("\n") || "No matching lines.")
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
      setup(field("API version", "version", "62.0") + area, {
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
      });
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
    () =>
      setup(field("Component name", "component", "loanSummary"), {
        Generate: guarded(() => {
          const name = api(val("component"));
          checkInput(/^[a-z][a-zA-Z0-9]*$/.test(name), "Use lower camel case.");
          return (
            name +
            '.js\nimport { LightningElement, api } from "lwc";\nexport default class ' +
            name[0].toUpperCase() +
            name.slice(1) +
            " extends LightningElement {\n    @api recordId;\n}\n\n" +
            name +
            '.html\n<template>\n    <lightning-card title="Record">{recordId}</lightning-card>\n</template>\n\n' +
            name +
            '.js-meta.xml\n<?xml version="1.0" encoding="UTF-8"?>\n<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">\n    <apiVersion>62.0</apiVersion>\n    <isExposed>true</isExposed>\n    <targets><target>lightning__RecordPage</target></targets>\n</LightningComponentBundle>'
          );
        }),
      }),
  );
  transform(
    "Apex Formatter",
    "Reindent multiline Apex using brace depth.",
    (s) => {
      let n = 0;
      return s
        .split("\n")
        .map((line) => {
          const stripped = line
            .replace(/'(?:\\.|[^'\\])*'|\/\/.*$/g, "")
            .trim();
          const indented =
            "    ".repeat(Math.max(0, n - Number(stripped.startsWith("}")))) +
            line.trim();
          n = Math.max(
            0,
            n +
              (stripped.match(/{/g) || []).length -
              (stripped.match(/}/g) || []).length,
          );
          return indented;
        })
        .join("\n");
    },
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
function checklist(key, tasks) {
  setup('<div id="tasks"></div>', {
    "Clear checks": () => {
      save(key, []);
      render();
    },
  });
  const checked = new Set(read(key, []));
  tasks.forEach((task, i) => {
    const label = document.createElement("label"),
      box = document.createElement("input");
    box.type = "checkbox";
    box.checked = checked.has(i);
    box.onchange = () => {
      if (box.checked) checked.add(i);
      else checked.delete(i);
      save(key, [...checked]);
      show(checked.size + " / " + tasks.length + " complete");
    };
    label.append(task, box);
    $("#tasks").append(label);
  });
}
